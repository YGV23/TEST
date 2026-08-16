import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, ArrowRight, ArrowLeft } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const WaqfDepartments: React.FC = () => {
  const { lang, t, setSelectedCategory, setActiveTab } = useApp();

  const deptKeys = ['islamic', 'scientific', 'empowerment', 'dua_memorial'] as const;

  const handleSelectDept = (catId: string) => {
    setSelectedCategory(catId as any);
    setActiveTab('all');
  };

  return (
    <section className="py-12 sm:py-16 border-b editorial-border bg-[#FAF7EE] dark:bg-[#151312]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
        
        {/* Header */}
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#C5A021]/15 border border-[#C5A021]/30 text-[#C5A021] text-xs font-bold uppercase tracking-wider rounded-full shadow-2xs">
            <Sparkles className="w-3.5 h-3.5 text-[#C5A021]" />
            <span>{t.waqfDepartments.badge}</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#221F1D] dark:text-[#FAF7EE] font-serif-editorial italic">
            {t.waqfDepartments.title}
          </h2>
          <p className="text-xs sm:text-sm text-[#221F1D]/70 dark:text-[#FAF7EE]/70 font-sans leading-relaxed">
            {t.waqfDepartments.subtitle}
          </p>
        </div>

        {/* Grid of 4 Departments */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {deptKeys.map((key, index) => {
            const item = t.waqfDepartments.items[key];
            const icon = key === 'islamic' ? '📖' : key === 'scientific' ? '🔬' : key === 'empowerment' ? '🤝' : '🤍';
            return (
              <motion.div
                key={key}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                onClick={() => handleSelectDept(key)}
                className="group p-6 bg-white/85 dark:bg-[#1c1918]/85 border editorial-border hover:border-[#C5A021] rounded-2xl transition-all duration-300 cursor-pointer flex flex-col justify-between space-y-5 shadow-xs hover:shadow-md hover:-translate-y-1.5 backdrop-blur-xs relative overflow-hidden"
              >
                <div className="absolute top-0 end-0 w-24 h-24 bg-radial from-[#C5A021]/10 to-transparent rounded-bl-full pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity" />

                <div className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-3xl p-2.5 bg-stone-100/70 dark:bg-stone-800/70 rounded-xl group-hover:scale-110 transition-transform">
                      {icon}
                    </span>
                    <span className="text-[10px] font-bold px-2.5 py-1 bg-[#C5A021]/15 text-[#C5A021] border border-[#C5A021]/30 rounded-lg">
                      {item.badge}
                    </span>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold font-serif-editorial text-[#221F1D] dark:text-[#FAF7EE] group-hover:text-[#C5A021] transition-colors">
                    {item.title}
                  </h3>

                  <p className="text-xs text-[#221F1D]/70 dark:text-[#FAF7EE]/70 leading-relaxed font-sans">
                    {item.description}
                  </p>
                </div>

                <div className="pt-3 border-t editorial-border flex items-center justify-between text-xs font-bold text-[#C5A021]">
                  <span>{t.waqfDepartments.browse}</span>
                  {lang === 'ar' ? (
                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1.5 transition-transform" />
                  ) : (
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
};

