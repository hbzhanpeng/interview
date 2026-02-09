/**
 * 有向无环图 (DAG) 依赖追踪引擎
 * 负责解析逻辑规则并建立字段间的依赖拓扑关系
 */
export class DependencyEngine {
  // 存储依赖关系：dependencyPath -> Set<affectedPath>
  private adhocGraph: Map<string, Set<string>> = new Map();
  // 反向查找：affectedPath -> Set<dependencyPath> (用于动态清理)
  private reverseGraph: Map<string, Set<string>> = new Map();

  public getGraph() {
    return this.adhocGraph;
  }
  
  // 当前正在进行依赖收集的字段路径
  private activeTracker: string | null = null;

  /**
   * 开启依赖追踪上下文
   */
  startTracking(fieldPath: string) {
    this.activeTracker = fieldPath;
    // 清理该字段之前的依赖关系，准备重新收集（实现动态性）
    this.clearDependencies(fieldPath);
  }

  /**
   * 结束依赖追踪上下文
   */
  stopTracking() {
    this.activeTracker = null;
  }

  /**
   * 记录依赖关系（在 getFieldValue 时被触发）
   */
  recordAccess(dependencyPath: string) {
    if (this.activeTracker && this.activeTracker !== dependencyPath) {
      this.addDependency(dependencyPath, this.activeTracker);
    }
  }

  private addDependency(dep: string, target: string) {
    // 正向：A 变了 -> 通知 B
    if (!this.adhocGraph.has(dep)) this.adhocGraph.set(dep, new Set());
    this.adhocGraph.get(dep)!.add(target);

    // 反向：B 依赖了 -> [A, C]
    if (!this.reverseGraph.has(target)) this.reverseGraph.set(target, new Set());
    this.reverseGraph.get(target)!.add(dep);
  }

  private clearDependencies(fieldPath: string) {
    const deps = this.reverseGraph.get(fieldPath);
    if (deps) {
      deps.forEach(dep => {
        this.adhocGraph.get(dep)?.delete(fieldPath);
      });
      this.reverseGraph.delete(fieldPath);
    }
  }

  /**
   * 获取受给定路径影响的所有下游节点 (包含深度追踪与循环依赖检测)
   */
  getAffectedPaths(changedPath: string): string[] {
    const affected = new Set<string>();
    const visited = new Set<string>();
    const pathStack: string[] = []; // 用于追踪路径，方便报错

    const dfs = (current: string) => {
      if (pathStack.includes(current)) {
        console.error(`[DependencyEngine] 发现循环依赖: ${pathStack.join(' -> ')} -> ${current}`);
        return; // 发现循环，停止该路径的深入
      }

      if (visited.has(current)) return;
      visited.add(current);
      pathStack.push(current);

      const nextNodes = this.adhocGraph.get(current);
      if (nextNodes) {
        nextNodes.forEach(node => {
          affected.add(node);
          dfs(node);
        });
      }

      pathStack.pop();
    };

    dfs(changedPath);
    return Array.from(affected);
  }

  /**
   * 注销字段
   */
  unregister(fieldPath: string) {
    this.clearDependencies(fieldPath);
    this.adhocGraph.forEach((nodes) => nodes.delete(fieldPath));
  }
}
