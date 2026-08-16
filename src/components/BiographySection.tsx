import React from 'react';
import { motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { Award, GraduationCap, Heart, Users, Compass } from 'lucide-react';

export const BiographySection: React.FC = () => {
  const { t } = useApp();

  const cards = [
    {
      icon: Compass,
      title: t.biography.card1Title,
      desc: t.biography.card1Desc,
    },
    {
      icon: GraduationCap,
      title: t.biography.card2Title,
      desc: t.biography.card2Desc,
    },
    {
      icon: Users,
      title: t.biography.card3Title,
      desc: t.biography.card3Desc,
    },
    {
      icon: Award,
      title: t.biography.card4Title,
      desc: t.biography.card4Desc,
    }
  ];

  return (
    <section className="py-12 sm:py-16 border-b editorial-border bg-[#FAF7EE]/60 dark:bg-[#151312]/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
        
        {/* Header */}
        <div className="text-center space-y-3 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#C5A021]/15 border border-[#C5A021]/30 text-[#C5A021] text-xs font-bold uppercase tracking-wider rounded-full shadow-2xs">
            <Heart className="w-3.5 h-3.5 fill-[#C5A021]" />
            <span>{t.biography.badge}</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#221F1D] dark:text-[#FAF7EE] font-serif-editorial italic">
            {t.biography.title}
          </h2>
          <p className="text-xs sm:text-sm text-[#221F1D]/70 dark:text-[#FAF7EE]/70 font-sans leading-relaxed">
            {t.biography.subtitle}
          </p>
        </div>

        {/* Biography Content Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          {cards.map((card, index) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="p-6 sm:p-7 bg-white/80 dark:bg-[#1c1918]/80 border editorial-border hover:border-[#C5A021] rounded-2xl space-y-3.5 shadow-xs hover:shadow-md hover:-translate-y-1 transition-all duration-300 backdrop-blur-xs"
              >
                <div className="w-11 h-11 rounded-xl bg-[#C5A021]/15 text-[#C5A021] flex items-center justify-center font-bold">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold font-serif-editorial text-[#221F1D] dark:text-[#FAF7EE] text-start">
                  {card.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#221F1D]/80 dark:text-[#FAF7EE]/80 leading-relaxed font-sans text-start">
                  {card.desc}
                </p>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
};

