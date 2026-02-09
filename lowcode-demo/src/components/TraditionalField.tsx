import React, { useRef } from 'react';
import { Field } from 'formik';
import type { FieldProps } from 'formik';
import { motion } from 'framer-motion';
import { AlertCircle, RefreshCcw } from 'lucide-react';

interface TraditionalFieldProps {
  name: string;
  label: string;
}

const TraditionalField: React.FC<TraditionalFieldProps> = ({ name, label }) => {
  const renderCount = useRef(0);
  renderCount.current++;

  return (
    <Field name={name}>
      {({ field }: FieldProps) => (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="relative mb-6 p-5 rounded-2xl bg-white border border-slate-200 shadow-sm hover:border-red-200 transition-all duration-300"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 bg-red-500 rounded-lg text-white">
                <AlertCircle size={14} />
              </div>
              <label className="text-sm font-semibold text-slate-700 tracking-tight">
                {label}
              </label>
            </div>
            
            <motion.span 
              key={renderCount.current}
              initial={{ backgroundColor: '#fee2e2' }}
              animate={{ backgroundColor: '#fef2f2' }}
              className="render-count render-count-red"
            >
              <RefreshCcw size={10} className="mr-1 animate-spin-slow" />
              Renders: {renderCount.current}
            </motion.span>
          </div>

          <input
            {...field}
            type="text"
            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all"
            placeholder={`Enter ${label}...`}
          />
          
          <div className="mt-3 flex items-center space-x-2 text-[11px] text-red-400 font-medium italic">
            <span>⚠️ Context-wide re-render detected</span>
          </div>
        </motion.div>
      )}
    </Field>
  );
};

export default TraditionalField;
