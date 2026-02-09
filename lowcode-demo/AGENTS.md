# AGENTS.md

本文件包含在此代码库中工作的智能编码代理的指南和命令。

## 构建命令

### 开发
- `npm run dev` - 启动 Vite 开发服务器
- `npm run build` - 生产构建（运行 TypeScript 检查 + Vite 构建）
- `npm run preview` - 本地预览生产构建

### 代码质量
- `npm run lint` - 对所有 TypeScript/TSX 文件运行 ESLint
- `tsc -b` - 运行 TypeScript 编译器检查（在构建脚本中使用）
- `tsc --noEmit` - 类型检查而不生成文件

### 测试
此项目当前没有配置测试框架。添加测试命令时在此处实现。

## 项目架构

这是一个 React 19 + TypeScript 低代码表单引擎演示，展示：
- 使用 JSON Schema 的配置驱动表单渲染
- DAG（有向无环图）依赖引擎用于字段关系
- 高性能字段更新与选择性重渲染
- 传统 Formik 与优化自定义实现的比较

### 关键技术
- **React 19** 使用 hooks 和并发特性
- **TypeScript** 启用严格模式
- **Vite** (rolldown-vite) 作为构建工具
- **Formik** 用于传统表单比较
- **Framer Motion** 用于动画
- **Tailwind CSS v4** 用于样式
- **JsonLogic** 用于基于规则的字段可见性
- **Lucide React** 用于图标

## 代码风格指南

### TypeScript 配置
- 启用严格模式和全面的 linting 规则
- ES2022 目标与现代模块解析
- 启用 React JSX 转换
- 不允许未使用的局部变量/参数
- 不允许未检查的副作用导入

### 导入组织
```typescript
// 1. React 导入优先
import React, { memo, useRef } from 'react';

// 2. 第三方库
import { motion, AnimatePresence } from 'framer-motion';
import { Formik, Form } from 'formik';

// 3. 内部导入（使用相对路径）
import { useFastField } from '../hooks/useFastField';
import { StoreContext } from '../StoreContext';
```

### 组件模式
- 使用函数组件与 React hooks
- 用 `memo()` 包装组件以进行性能优化
- 使用 TypeScript 接口定义 props 并清晰命名
- 遵循 FastField 模式用于高性能表单字段

### 命名约定
- **组件**: PascalCase（例如 `FastField`、`ShadowContainer`）
- **Hooks**: 带 `use` 前缀的 camelCase（例如 `useFastField`）
- **变量/函数**: camelCase
- **常量**: 配置对象使用 UPPER_SNAKE_CASE
- **文件**: 组件使用 PascalCase，工具使用 camelCase

### 文件结构
```
src/
├── components/          # React 组件
├── hooks/              # 自定义 React hooks
├── utils/              # 工具函数
├── types/              # TypeScript 类型定义
├── config/             # 配置对象
└── examples/           # 演示和示例文件
```

### 错误处理
- 使用 TypeScript 严格模式在编译时捕获错误
- 为 React 组件实现适当的错误边界
- 对异步操作使用 try-catch 块
- 在面向用户的表单中提供有意义的错误消息

### 性能指南
- 使用 `memo()` 防止组件不必要的重渲染
- 为昂贵计算实现 `useMemo()` 和 `useCallback()`
- 利用 DAG 引擎进行依赖跟踪而不是手动检查
- 使用 Framer Motion 的 `AnimatePresence` 实现平滑进入/退出动画

### 样式约定
- 使用 Tailwind CSS 类与一致的间距比例
- 使用 `clsx` 工具应用条件样式
- 遵循组件现有的设计模式（玻璃卡片、渐变）
- 使用 Tailwind 调色板的语义颜色变量

### 代码文档
- 为复杂函数和类添加 JSDoc 注释
- 使用 TypeScript 接口作为数据结构的文档
- 为性能关键部分包含内联注释
- 用清晰解释记录 JsonLogic 规则

## 开发工作流

1. **进行更改前**: 运行 `npm run lint` 确保代码质量
2. **开发期间**: 使用 `npm run dev` 进行热重载
3. **提交前**: 运行 `npm run build` 验证生产构建
4. **类型检查**: 始终确保 TypeScript 编译成功

## 特殊考虑

### DAG 依赖引擎
- `DependencyEngine` 类自动管理字段关系
- 使用 `startTracking()` 和 `stopTracking()` 进行依赖收集
- 引擎检测循环依赖并记录错误
- 字段可见性由配置中的 JsonLogic 规则确定

### 表单配置
- 表单在 `formConfig.ts` 中使用 JSON Schema 定义
- 支持同步（`logic`）和异步（`asyncLogic`）规则
- 使用 JsonLogic 格式实现跨平台兼容性
- 配置版本控制用于模式演进

### 性能优化
- 自定义实现使用选择性重渲染
- 与传统 Formik 方法比较性能指标
- 使用渲染计数器跟踪组件更新
- 在 useEffect hooks 中实现适当的清理

## 测试策略

添加测试时：
- 使用 React Testing Library 进行组件测试
- 使用模拟数据测试 DAG 依赖跟踪
- 验证表单配置解析和验证
- 大型表单配置的性能测试
- 测试异步逻辑解析和加载状态