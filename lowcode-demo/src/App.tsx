import { useMemo, useSyncExternalStore } from 'react';
import { Formik, Form } from 'formik';
import { PathStore } from './PathStore';
import { StoreContext } from './StoreContext';
import FastField from './components/FastField';
import TraditionalField from './components/TraditionalField';
import { motion } from 'framer-motion';
import { Rocket, ShieldAlert, Cpu, Layers, MousePointer2, Info, Code2 } from 'lucide-react';
import { lowCodeFormConfig } from './formConfig';
import './App.css';

const initialValues = {
  user: {
    firstName: '李',
    lastName: '三',
    age: '25',
    vipStatus: false,
    discount: '无'
  },
  traditional: {
    field1: '测试1',
    field2: '测试2'
  }
};

import { ShadowContainer } from './components/ShadowContainer';

function App() {
  const store = useMemo(() => new PathStore(initialValues), []);

  // 监听整个 store 变化以更新调试面板 (仅用于 Demo 演示)
  useSyncExternalStore(
    (onStoreChange: () => void) => store.subscribe(() => onStoreChange()),
    () => store.getSnapshot()
  );

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-900 font-sans selection:bg-blue-100 selection:text-blue-900">
      <div className="h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500" />

      <header className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-4"
        >
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-blue-600 text-xs font-bold tracking-wider uppercase mb-2">
            <Rocket size={14} />
            <span>Config-Driven Architecture</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight">
            配置驱动的<span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">低代码引擎</span>
          </h1>
          <p className="max-w-2xl mx-auto text-lg text-slate-500 font-medium">
            完全由 JSON 配置生成的动态表单，配合 <span className="text-blue-600 font-bold">DAG 引擎</span> 实现极致性能。
          </p>
        </motion.div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">

          {/* 左侧：高性能配置驱动方案 */}
          <section className="space-y-8">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-200">
                  <Code2 size={24} />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-800">JSON 配置化渲染</h2>
                  <p className="text-sm text-slate-500 font-medium">数据驱动 · DAG 自动依赖 · 局部更新</p>
                </div>
              </div>
            </div>

            <div className="glass-card rounded-[2rem] p-8 shadow-xl shadow-blue-100/50 border border-white relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                <Rocket size={120} />
              </div>

              <StoreContext.Provider value={store}>
                <div className="space-y-4">
                  <div className="flex items-center space-x-4 p-4 bg-blue-50/50 rounded-2xl border border-blue-100">
                    <div className="flex items-center space-x-2 text-blue-700 font-medium">
                      <MousePointer2 className="w-4 h-4" />
                      <span className="text-sm">交互测试：</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => store.setFieldValue('user.firstName', '张')}
                        className="px-4 py-1.5 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 active:scale-95 transition-all shadow-sm"
                      >
                        填入“张” (触发显示)
                      </button>
                      <button
                        onClick={() => store.setFieldValue('user.firstName', '李')}
                        className="px-4 py-1.5 bg-slate-200 text-slate-700 text-sm font-semibold rounded-xl hover:bg-slate-300 active:scale-95 transition-all"
                      >
                        填入“李” (触发隐藏)
                      </button>
                      <button
                        onClick={() => {
                          // 模拟计算风暴：同步连续修改多个字段
                          for (let i = 0; i < 50; i++) {
                            store.setFieldValue('user.firstName', i % 2 === 0 ? '张' : '李');
                          }
                        }}
                        className="px-4 py-1.5 bg-purple-600 text-white text-sm font-semibold rounded-xl hover:bg-purple-700 active:scale-95 transition-all shadow-sm flex items-center space-x-2"
                      >
                        <Cpu size={14} />
                        <span>模拟计算风暴</span>
                      </button>
                    </div>
                  </div>
                  {/* 动态渲染：完全基于 JSON 配置生成 */}
                  {lowCodeFormConfig.fields.map(field => (
                    <FastField
                      key={field.id}
                      name={field.name}
                      label={field.label}
                      logic={field.logic}
                      asyncLogic={field.asyncLogic}
                    />
                  ))}
                </div>

                <ShadowContainer title="Isolation Experiment">
                  <div className="box">
                    <h3>我是 Shadow DOM 内部</h3>
                    <p className="text-xs mt-2 opacity-80">
                      我的样式定义在内部 style 标签中，且使用了 !important。
                      你可以检查元素，看看我是否影响了外部的标题颜色。
                    </p>
                    <button 
                      onClick={() => {
                        alert(`JS 隔离测试：\n1. 访问全局变量: ${window.location.href.substring(0, 20)}...\n2. 访问外部 DOM: ${document.querySelector('h1')?.innerText}`);
                      }}
                      className="mt-4 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-xs border border-white/30 transition-all"
                    >
                      运行 JS 穿透测试
                    </button>
                  </div>
                </ShadowContainer>

                {/* 动态依赖图展示 */}
                <div className="mt-8 p-6 bg-slate-900 rounded-3xl border border-slate-800 shadow-2xl">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-2 text-blue-400 font-bold uppercase tracking-widest text-xs">
                      <Layers size={14} />
                      <span>Dynamic DAG Dependency Graph</span>
                    </div>
                    <div className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 text-[10px] border border-blue-500/20">
                      Real-time Tracking
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                     {Array.from(store.depEngine.getGraph().entries()).length === 0 ? (
                       <div className="py-4 text-center text-slate-500 text-sm font-medium italic">
                         No dependencies collected yet. Try changing values to trigger tracking.
                       </div>
                     ) : (
                       Array.from(store.depEngine.getGraph().entries()).map(([dep, targets]) => (
                        <div key={dep} className="flex items-center space-x-3 group">
                          <div className="flex-shrink-0 w-24 text-right">
                            <code className="text-[11px] px-2 py-1 bg-blue-500/10 text-blue-300 rounded border border-blue-500/20 font-mono">
                              {dep}
                            </code>
                          </div>
                          <div className="text-slate-600">
                            <Rocket size={12} className="rotate-90" />
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {Array.from(targets as Set<string>).map(target => (
                              <code key={target} className="text-[11px] px-2 py-1 bg-purple-500/10 text-purple-300 rounded border border-purple-500/20 font-mono">
                                {target}
                              </code>
                            ))}
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                      <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Store Status: Healthy</span>
                    </div>
                    <div className="text-[10px] text-slate-500 font-medium">
                      Optimization: Dynamic Tracking + Scheduler + Proxy
                    </div>
                  </div>
                </div>

                {/* 实时数据预览 */}
                <div className="mt-6 p-6 bg-white rounded-3xl border border-slate-100 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Store Live Snapshot</span>
                    </div>
                    <div className="px-2 py-1 bg-slate-800 rounded text-[10px] font-mono text-slate-500">Read Only</div>
                  </div>
                  <pre className="text-[11px] text-blue-400 font-mono leading-relaxed overflow-auto max-h-48 custom-scrollbar">
                    {JSON.stringify(store.getSnapshot(), null, 2)}
                  </pre>
                </div>

                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="mt-8 p-5 bg-blue-50/80 rounded-2xl border border-blue-100/50 flex items-start space-x-4"
                >
                  <div className="p-2 bg-blue-100 rounded-xl text-blue-600">
                    <Info size={18} />
                  </div>
                  <div className="text-sm text-blue-800 leading-relaxed">
                    <span className="font-bold block mb-1 underline decoration-blue-300 decoration-2">面试重点:</span>
                    “我们实现了配置与逻辑的分离。UI 渲染不再硬编码，而是通过解析 <strong>JSON Schema</strong> 动态生成，同时配合 <strong>DAG 引擎</strong> 自动处理配置中的 JsonLogic 依赖。”
                  </div>
                </motion.div>
              </StoreContext.Provider>
            </div>
          </section>

          {/* 右侧：传统方案 */}
          <section className="space-y-8 lg:mt-0">
            <div className="flex items-center space-x-4 mb-2">
              <div className="w-12 h-12 rounded-2xl bg-red-500 flex items-center justify-center text-white shadow-lg shadow-red-200">
                <ShieldAlert size={24} />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-800">传统 Formik 方案</h2>
                <p className="text-sm text-slate-500 font-medium">全量更新 · 性能瓶颈 · 难以配置化</p>
              </div>
            </div>

            <div className="glass-card rounded-[2rem] p-8 shadow-xl shadow-red-100/50 border border-white relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none text-red-600">
                <Layers size={120} />
              </div>

              <Formik
                initialValues={initialValues}
                onSubmit={(values) => console.log(values)}
              >
                <Form className="space-y-2">
                  <TraditionalField name="traditional.field1" label="传统字段 1" />
                  <TraditionalField name="traditional.field2" label="传统字段 2" />

                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="mt-8 p-5 bg-red-50/80 rounded-2xl border border-red-100/50 flex items-start space-x-4"
                  >
                    <div className="p-2 bg-red-100 rounded-xl text-red-600">
                      <ShieldAlert size={18} />
                    </div>
                    <div className="text-sm text-red-800 leading-relaxed">
                      <span className="font-bold block mb-1 underline decoration-red-300 decoration-2">架构局限:</span>
                      传统方案很难处理这种深度级联联动（A → B → C → D），且配置化后会导致更严重的渲染性能灾难。
                    </div>
                  </motion.div>
                </Form>
              </Formik>
            </div>
          </section>
        </div>

        {/* 核心特性展示 */}
        <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              Icon: Code2,
              title: "配置化协议",
              desc: "定义了标准 Form Schema，支持跨平台复用表单结构与逻辑。",
              color: "text-blue-500"
            },
            {
              Icon: MousePointer2,
              title: "自动 DAG 依赖",
              desc: "引擎自动解析 JSON 中的 logic 依赖关系，无需手动维护依赖链。",
              color: "text-indigo-500"
            },
            {
              Icon: Cpu,
              title: "极致响应速度",
              desc: "即便是 1000+ 字段的超大型 JSON，也能保证 O(1) 的局部刷新性能。",
              color: "text-purple-500"
            }
          ].map((feature, i) => (
            <motion.div
              key={i}
              whileHover={{ y: -5 }}
              className="p-8 bg-white rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all"
            >
              <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center mb-6">
                <feature.Icon className={feature.color} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
              <p className="text-slate-500 text-sm leading-relaxed">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </main>

      <footer className="py-12 border-t border-slate-200 bg-white/50 text-center">
        <p className="text-slate-400 text-sm font-medium italic">
          High Performance Low-Code Architecture Demo • 2026
        </p>
      </footer>
    </div>
  );
}

export default App;
