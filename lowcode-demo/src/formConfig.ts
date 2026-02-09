export interface FormFieldConfig {
  id: string;
  type: 'text' | 'number' | 'select';
  name: string;
  label: string;
  placeholder?: string;
  logic?: any; // JsonLogic 规则
  asyncLogic?: (values: any) => Promise<any>; // 异步逻辑函数
}

export interface FormConfig {
  version: string;
  fields: FormFieldConfig[];
}

export const lowCodeFormConfig: FormConfig = {
  version: "1.0.0",
  fields: [
    {
      id: "f1",
      type: "text",
      name: "user.firstName",
      label: "姓 (FirstName)",
      placeholder: "请输入姓氏，例如：张"
    },
    {
      id: "f2",
      type: "text",
      name: "user.lastName",
      label: "名 (LastName)",
      placeholder: "请输入名字"
    },
    {
      id: "f3",
      type: "text",
      name: "user.age",
      label: "年龄 (Age)",
      placeholder: "只有姓‘张’才会显示",
      // 联动逻辑：只有姓为“张”时才显示
      logic: { "==": [{ var: "user.firstName" }, "张"] }
    },
    {
      id: "f4",
      type: "text",
      name: "user.vipStatus",
      label: "VIP 级别 (异步查询)",
      placeholder: "正在查询云端等级...",
      // 标记为异步逻辑
      asyncLogic: async (values: any) => {
        const age = values.user.age;
        if (!age || age < 18) return "未成年";
        
        // 模拟网络延时
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        if (age > 50) return "至尊 VIP";
        if (age > 30) return "黄金 VIP";
        return "普通会员";
      }
    },
    {
      id: "f5",
      type: "text",
      name: "user.discount",
      label: "专享折扣",
      placeholder: "VIP 状态为 true 时显示",
      // 三级联动：A -> B -> C -> D
      logic: { "==": [{ var: "user.vipStatus" }, true] }
    }
  ]
};
