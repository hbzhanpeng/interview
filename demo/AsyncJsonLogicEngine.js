/**
 * 演示：同步 JsonLogic 引擎如何支持异步校验
 * 核心思路：
 * 1. 拦截器：自定义运算符，发现异步任务时抛出特定 Promise 或返回 Pending 占位符。
 * 2. 调度器：捕获异步状态，缓存结果，并触发引擎“重跑 (Re-run)”。
 */

class AsyncJsonLogicEngine {
  constructor() {
    this.cache = new Map(); // 缓存异步结果：key -> result
    this.pendingTasks = new Set(); // 正在进行的任务
  }

  // 模拟自定义的异步校验算子：verify_remote
  // 语法：{"verify_remote": ["userId", "check_duplicate"]}
  addAsyncOperators(jsonLogic) {
    jsonLogic.add_operation("verify_remote", (value, type) => {
      const cacheKey = `${type}:${value}`;
      
      // 1. 如果缓存有结果，直接同步返回
      if (this.cache.has(cacheKey)) {
        return this.cache.get(cacheKey);
      }

      // 2. 如果已经在请求中，返回 PENDING 占位符
      if (this.pendingTasks.has(cacheKey)) {
        return "__PENDING__";
      }

      // 3. 核心逻辑：发起异步任务，但不等待其完成（因为 apply 是同步的）
      this.pendingTasks.add(cacheKey);
      this.mockApiCall(value, type).then(result => {
        this.cache.set(cacheKey, result);
        this.pendingTasks.delete(cacheKey);
        
        // 4. 任务完成后，通知外部重新执行引擎
        if (this.onTaskComplete) {
          this.onTaskComplete(cacheKey, result);
        }
      });

      return "__PENDING__";
    });
  }

  // 模拟接口调用
  mockApiCall(value, type) {
    console.log(`[Network] 正在异步校验 ${type}: ${value}...`);
    return new Promise(resolve => {
      setTimeout(() => {
        const isDuplicate = value === "12345"; // 模拟 12345 已存在
        resolve(!isDuplicate); 
      }, 1000);
    });
  }

  // 包装执行器
  run(logic, data, jsonLogic) {
    const result = jsonLogic.apply(logic, data);
    return {
      result,
      isPending: result === "__PENDING__" || Array.isArray(result) && result.includes("__PENDING__")
    };
  }
}

// --- 使用示例 ---
const jsonLogic = require('json-logic-js');
const engine = new AsyncJsonLogicEngine();
engine.addAsyncOperators(jsonLogic);

const logic = {
  "if": [
    { "verify_remote": [{ "var": "id" }, "user_check"] },
    "校验通过",
    "该 ID 已被占用"
  ]
};

const data = { id: "12345" };

function execute() {
  const { result, isPending } = engine.run(logic, data, jsonLogic);
  console.log(`[Engine Output]: ${result} ${isPending ? '(等待中...)' : '(最终结果)'}`);
}

// 订阅重跑机制
engine.onTaskComplete = (key, res) => {
  console.log(`[Scheduler]: 任务 ${key} 完成，结果为 ${res}，准备重跑引擎...`);
  execute();
};

// 第一次执行
console.log("--- 第一次执行 ---");
execute();
