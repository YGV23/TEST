import React from 'react';
import { motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { Sparkles, Heart, GraduationCap, Building, Award, Compass } from 'lucide-react';
import swissAlpsImg from '../assets/images/swiss_alps_peak_1786709512505.jpg';

export const AboutPage: React.FC = () => {
  const { t } = useApp();

  const sections = [
    {
      icon: Compass,
      title: t.about.sec1Title,
      desc: t.about.sec1Desc,
    },
    {
      icon: GraduationCap,
      title: t.about.sec2Title,
      desc: t.about.sec2Desc,
    },
    {
      icon: Building,
      title: t.about.sec3Title,
      desc: t.about.sec3Desc,
    },
    {
      icon: Award,
      title: t.about.sec4Title,
      desc: t.about.sec4Desc,
    }
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-12 sm:space-y-16 font-sans">
      
      {/* Title Header */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center space-y-4 border-b editorial-border pb-8 sm:pb-10"
      >
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 border border-[#C5A021]/30 bg-[#C5A021]/15 text-[#C5A021] text-xs font-bold uppercase tracking-wider rounded-full shadow-2xs">
          <Sparkles className="w-3.5 h-3.5 text-[#C5A021]" />
          <span>{t.siteTitle}</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-extrabold italic text-[#221F1D] dark:text-[#FAF7EE] font-serif-editorial leading-tight">
          {t.about.heroTitle}
        </h1>

        <p className="text-sm sm:text-base text-[#221F1D]/80 dark:text-[#FAF7EE]/80 leading-relaxed max-w-3xl mx-auto font-sans">
          {t.about.heroSubtitle}
        </p>
      </motion.div>

      {/* Hero Memorial Photo Banner */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center bg-white/85 dark:bg-[#1c1918]/85 border-2 border-[#C5A021]/40 rounded-3xl p-6 sm:p-10 shadow-sm backdrop-blur-xs relative overflow-hidden"
      >
        <div className="absolute top-0 end-0 w-80 h-80 bg-radial from-[#C5A021]/10 to-transparent rounded-bl-full pointer-events-none" />

        <div className="md:col-span-5 relative z-10">
          <div className="rounded-2xl overflow-hidden border border-stone-200 dark:border-stone-800 shadow-md">
            <img
              src={swissAlpsImg}
              alt={t.about.memorialTitle}
              className="w-full h-80 object-cover hover:scale-105 transition-transform duration-500"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>

        <div className="md:col-span-7 space-y-4 text-start relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#C5A021]/15 border border-[#C5A021]/30 text-[#C5A021] text-xs font-bold rounded-xl shadow-2xs">
            <Heart className="w-3.5 h-3.5 fill-[#C5A021]" />
            <span>{t.about.memorialBadge}</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold font-serif-editorial italic text-[#221F1D] dark:text-[#FAF7EE]">
            {t.about.memorialTitle}
          </h2>

          <p className="text-xs sm:text-sm text-[#221F1D]/80 dark:text-[#FAF7EE]/80 leading-relaxed font-sans">
            {t.about.memorialBio1}
          </p>

          <p className="text-xs sm:text-sm text-[#221F1D]/70 dark:text-[#FAF7EE]/70 leading-relaxed font-sans">
            {t.about.memorialBio2}
          </p>
        </div>
      </motion.div>

      {/* Detailed Biography Grid */}
      <div className="space-y-8">
        <h2 className="text-2xl sm:text-3xl font-extrabold italic font-serif-editorial text-[#221F1D] dark:text-[#FAF7EE] text-center border-b editorial-border pb-4">
          {t.about.sectionsHeading}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {sections.map((sec, idx) => {
            const Icon = sec.icon;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
                className="p-6 sm:p-7 bg-white/80 dark:bg-[#1c1918]/80 border editorial-border rounded-2xl space-y-3.5 hover:border-[#C5A021] transition-all duration-300 shadow-xs hover:shadow-md hover:-translate-y-1 backdrop-blur-xs"
              >
                <div className="w-11 h-11 rounded-xl bg-[#C5A021]/15 text-[#C5A021] flex items-center justify-center font-bold">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold italic text-[#221F1D] dark:text-[#FAF7EE] font-serif-editorial">
                  {sec.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#221F1D]/70 dark:text-[#FAF7EE]/70 leading-relaxed font-sans">
                  {sec.desc}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>

    </div>
  );
};

