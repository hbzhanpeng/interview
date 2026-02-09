/**
 * 极简版 React Reconciliation (Diff 算法) 实现演示
 */

interface VNode {
  type: string | Function;
  props: {
    [key: string]: any;
    children?: VNode[];
  };
  key?: string | number;
}

interface Fiber {
  type: string | Function;
  props: any;
  dom?: HTMLElement | Text;
  alternate?: Fiber | null; // 指向旧 Fiber (workInProgress -> current)
  child?: Fiber;
  sibling?: Fiber;
  parent?: Fiber;
  effectTag?: 'PLACEMENT' | 'UPDATE' | 'DELETION';
}

/**
 * 核心 Reconciliation 函数：对比旧 Fiber 和新 VNode，生成新 Fiber
 */
function reconcileChildren(wipFiber: Fiber, elements: VNode[]) {
  let index = 0;
  let oldFiber = wipFiber.alternate && wipFiber.alternate.child;
  let prevSibling: Fiber | undefined = undefined;

  while (index < elements.length || oldFiber != null) {
    const element = elements[index];
    let newFiber: Fiber | undefined = undefined;

    // 1. 比较类型是否相同
    const sameType = oldFiber && element && element.type === oldFiber.type;

    if (sameType) {
      // 复用节点：更新 props
      newFiber = {
        type: oldFiber!.type,
        props: element.props,
        dom: oldFiber!.dom,
        parent: wipFiber,
        alternate: oldFiber,
        effectTag: "UPDATE",
      };
    } else if (element && !sameType) {
      // 新增节点
      newFiber = {
        type: element.type,
        props: element.props,
        dom: undefined,
        parent: wipFiber,
        alternate: null,
        effectTag: "PLACEMENT",
      };
    } else if (oldFiber && !sameType) {
      // 删除节点
      oldFiber.effectTag = "DELETION";
      // 实际 React 中会有一个 deletions 数组记录需要卸载的节点
      console.log('Mark for deletion:', oldFiber.type);
    }

    if (oldFiber) {
      oldFiber = oldFiber.sibling;
    }

    if (index === 0) {
      wipFiber.child = newFiber;
    } else if (element) {
      prevSibling!.sibling = newFiber;
    }

    prevSibling = newFiber;
    index++;
  }
}

/**
 * 模拟 Commit 阶段：将 Effect 应用到真实 DOM
 */
function commitWork(fiber?: Fiber) {
  if (!fiber) return;

  const domParent = fiber.parent?.dom as HTMLElement;

  if (fiber.effectTag === "PLACEMENT" && fiber.dom != null) {
    domParent.appendChild(fiber.dom);
  } else if (fiber.effectTag === "UPDATE" && fiber.dom != null) {
    // 模拟属性更新
    updateDom(fiber.dom, fiber.alternate?.props, fiber.props);
  } else if (fiber.effectTag === "DELETION") {
    domParent.removeChild(fiber.dom!);
  }

  commitWork(fiber.child);
  commitWork(fiber.sibling);
}

function updateDom(_dom: HTMLElement | Text, _prevProps: any, _nextProps: any) {
  // 简化的 DOM 属性更新逻辑
  // 1. 移除旧属性/监听器
  // 2. 添加新属性/监听器
  console.log('Updating DOM props...');
}

export { reconcileChildren, commitWork };
