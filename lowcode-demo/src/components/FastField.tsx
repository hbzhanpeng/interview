import React, { memo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Activity } from 'lucide-react';
import { useFastField } from '../hooks/useFastField';

interface FastFieldProps {
  name: string;
  label: string;
  logic?: any;
  asyncLogic?: (values: any) => Promise<any>;
}

const FastField: React.FC<FastFieldProps> = memo(({ name, label, logic, asyncLogic }) => {
  const renderCount = useRef(0);
  const lastValueRef = useRef<any>(null);
  renderCount.current++;

  const { value, isVisible, error, isTouched, isLoading, setValue, setTouched } = useFastField({ name, logic, asyncLogic });

  const hasChanged = value !== lastValueRef.current;
  lastValueRef.current = value;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className={`group relative mb-6 p-5 rounded-2xl bg-white border transition-all duration-300 overflow-hidden ${error && isTouched ? 'border-red-300 shadow-red-50' : 'border-slate-200 shadow-sm hover:shadow-md hover:border-blue-300'
            }`}
        >
          <div className={`absolute top-0 right-0 w-24 h-24 rounded-bl-full -mr-10 -mt-10 opacity-50 transition-colors ${error && isTouched ? 'bg-red-50' : 'bg-blue-50 group-hover:bg-blue-100'
            }`} />

          <div className="relative z-10">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <div className={`p-1.5 rounded-lg text-white ${error && isTouched ? 'bg-red-500' : 'bg-blue-500'}`}>
                  <Zap size={14} />
                </div>
                <label className="text-sm font-semibold text-slate-700 tracking-tight">
                  {label}
                </label>
              </div>

              <div className="flex items-center space-x-2">
                <motion.span
                  key={renderCount.current}
                  initial={{ scale: 1.2, color: error && isTouched ? '#ef4444' : '#3b82f6' }}
                  animate={{ scale: 1, color: error && isTouched ? '#991b1b' : '#1e40af' }}
                  className={`render-count ${error && isTouched ? 'render-count-red' : 'render-count-blue'}`}
                >
                  <Activity size={10} className="mr-1" />
                  Renders: {renderCount.current}
                </motion.span>
              </div>
            </div>

            <div className="relative">
              <input
                type="text"
                disabled={isLoading}
                value={value || ''}
                onChange={(e) => setValue(e.target.value)}
                onBlur={() => setTouched(true)}
                className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 transition-all ${error && isTouched
                    ? 'border-red-300 focus:ring-red-500/20 focus:border-red-500'
                    : 'border-slate-200 focus:ring-blue-500/20 focus:border-blue-500'
                  } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                placeholder={isLoading ? 'Loading...' : `Enter ${label}...`}
              />
              {isLoading && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                </div>
              )}
              {hasChanged && (
                <motion.div
                  initial={{ opacity: 0.5, scaleX: 0 }}
                  animate={{ opacity: 0, scaleX: 1 }}
                  transition={{ duration: 0.5 }}
                  className={`absolute bottom-0 left-0 right-0 h-0.5 origin-left ${error && isTouched ? 'bg-red-500' : 'bg-blue-500'}`}
                />
              )}
            </div>

            {error && isTouched && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mt-2 text-xs font-medium text-red-600 flex items-center"
              >
                <span className="w-1 h-1 bg-red-600 rounded-full mr-1.5" />
                {error}
              </motion.div>
            )}

            {logic && (
              <div className="mt-3 flex items-start space-x-2 p-2 bg-slate-50/50 rounded-lg border border-slate-100">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">DAG Logic</div>
                <code className="text-[11px] text-slate-500 font-mono break-all">
                  {JSON.stringify(logic)}
                </code>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
});

export default FastField;
