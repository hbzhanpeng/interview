/**
 * 演示：如何通过扩展算子实践“开闭原则” (OCP)
 * 场景：金融业务表单校验引擎
 */

const jsonLogic = require('json-logic-js');

class ValidationEngine {
  constructor() {
    this.engine = jsonLogic;
    // 默认内置一些基础算子
    this.installBaseOperators();
  }

  installBaseOperators() {
    // 基础算子：判断是否为空
    this.engine.add_operation("is_empty", (val) => {
      return val === undefined || val === null || val === "";
    });
  }

  /**
   * 【核心：对扩展开放】
   * 业务方可以通过此接口注入自定义算子，而无需修改 ValidationEngine 源码
   */
  registerOperator(name, handler) {
    console.log(`[System]: 注册新算子 -> ${name}`);
    this.engine.add_operation(name, handler);
  }

  validate(logic, data) {
    return this.engine.apply(logic, data);
  }
}

// --- 场景模拟 ---

const myEngine = new ValidationEngine();

// 1. 业务 A 需求：需要校验“身份证号”格式
myEngine.registerOperator("is_id_card", (val) => {
  return /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/.test(val);
});

// 2. 业务 B 需求：需要校验“金融金额”是否超过限制（涉及业务逻辑）
myEngine.registerOperator("over_limit", (amount, limit) => {
  return amount > limit;
});

// --- 执行校验 ---

const businessLogic = {
  "and": [
    { "is_id_card": { "var": "idCard" } },
    { "!": { "over_limit": [{ "var": "loanAmount" }, 50000] } }
  ]
};

const userData = {
  idCard: "110101199003074477",
  loanAmount: 45000
};

const isValid = myEngine.validate(businessLogic, userData);
console.log(`[Result]: 校验结果 -> ${isValid ? "通过" : "拒绝"}`);

/**
 * 架构点评：
 * 1. 【对修改关闭】：ValidationEngine 的核心 validate 方法和 installBaseOperators 永远不需要改动。
 * 2. 【对扩展开放】：无论是身份证校验还是金额风控，都通过 registerOperator 动态注入。
 * 3. 【解耦】：引擎不关心具体的业务规则，它只负责执行规则。
 */
