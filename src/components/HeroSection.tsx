import React from 'react';
import { motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import {
  Search,
  Sparkles,
  ArrowDownCircle,
  Heart,
  Quote,
  Building,
  GraduationCap,
  X
} from 'lucide-react';
import { ResourceCategory } from '../types';

import swissAlpsImg from '../assets/images/swiss_alps_peak_1786709512505.jpg';

export const HeroSection: React.FC = () => {
  const {
    t,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    activeTab,
    setActiveTab
  } = useApp();

  const categoryKeys: (ResourceCategory | 'all')[] = [
    'all',
    'islamic',
    'scientific',
    'empowerment',
    'dua_memorial',
    'general'
  ];

  const handleExploreClick = () => {
    setActiveTab('all');
  };

  const handleCategoryClick = (catKey: ResourceCategory | 'all') => {
    setSelectedCategory(catKey);
    setActiveTab('all');
  };

  return (
    <section className="relative overflow-hidden pt-8 sm:pt-12 pb-14 sm:pb-16 border-b editorial-border bg-[#FAF7EE] dark:bg-[#151312] islamic-pattern-bg">
      
      {/* Soft background watermark accent */}
      <div className="absolute top-1/2 start-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-7xl h-full opacity-[0.03] dark:opacity-[0.05] pointer-events-none flex items-center justify-center font-serif-editorial text-[140px] sm:text-[220px] font-bold select-none text-[#C5A021]">
        وقف
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-10 sm:space-y-12">
        
        {/* TOP BANNER & HADITH HEADER */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-4xl mx-auto text-center space-y-5 sm:space-y-6"
        >
          
          {/* Badge */}
          <div className="inline-block">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#C5A021]/15 border border-[#C5A021]/40 text-[#C5A021] text-xs font-bold tracking-widest uppercase rounded-full shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-[#C5A021] shrink-0 animate-pulse" />
              <span>{t.hero.badge}</span>
            </span>
          </div>

          {/* Main Title */}
          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-[#221F1D] dark:text-[#FAF7EE] leading-tight font-serif-editorial">
            {t.hero.titlePrefix}{' '}
            <span className="text-[#C5A021] font-black inline-block underline decoration-[#C5A021]/30 decoration-wavy underline-offset-8">
              {t.hero.titleHighlight}
            </span>
          </h1>

          {/* Hadith Box with Golden Accent & Corner Marks */}
          <div className="relative p-6 sm:p-7 bg-white/80 dark:bg-[#1f1c1b]/80 border-2 border-[#C5A021] text-center space-y-3 shadow-md max-w-3xl mx-auto rounded-xl backdrop-blur-xs">
            <Quote className="w-8 h-8 text-[#C5A021]/30 absolute -top-4 start-4 fill-[#C5A021]/20" />
            <p className="text-base sm:text-lg lg:text-xl font-serif-editorial font-bold text-[#221F1D] dark:text-[#FAF7EE] leading-relaxed italic">
              {t.hero.hadithText}
            </p>
            <div className="flex items-center justify-center gap-2 pt-1">
              <div className="h-px w-8 bg-[#C5A021]/40" />
              <p className="text-xs text-[#C5A021] font-bold uppercase tracking-wider">
                {t.hero.hadithSource}
              </p>
              <div className="h-px w-8 bg-[#C5A021]/40" />
            </div>
          </div>
        </motion.div>

        {/* HERO IMAGE & OVERVIEW SECTION */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-center max-w-6xl mx-auto bg-white/70 dark:bg-[#1c1918]/70 p-6 sm:p-8 border editorial-border rounded-2xl shadow-sm backdrop-blur-sm"
        >
          
          {/* Image Container (Swiss Alps Memory) */}
          <div className="md:col-span-5 space-y-3">
            <div className="relative group overflow-hidden border-2 border-[#C5A021] rounded-xl shadow-md">
              <img
                src={swissAlpsImg}
                alt={t.hero.memoryCaption}
                className="w-full h-72 sm:h-80 md:h-88 lg:h-92 object-cover transition-transform duration-700 group-hover:scale-105"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent flex flex-col justify-end p-4 text-white">
                <span className="text-[11px] font-bold text-[#C5A021] uppercase tracking-wider flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 fill-[#C5A021]" />
                  <span>{t.hero.memoryBadge}</span>
                </span>
                <p className="text-xs text-stone-200 mt-1 font-sans leading-relaxed">
                  {t.hero.memoryCaption}
                </p>
              </div>
            </div>
          </div>

          {/* About Platform & Purpose Text Box */}
          <div className="md:col-span-7 space-y-4 sm:space-y-5">
            <div className="space-y-2 border-b editorial-border pb-3">
              <h2 className="text-xl sm:text-2xl font-bold font-serif-editorial italic text-[#221F1D] dark:text-[#FAF7EE] flex items-center gap-2">
                <span className="text-xl">🏛️</span>
                <span>{t.hero.aboutTitle}</span>
              </h2>
              <div className="w-12 h-1 bg-[#C5A021] rounded-full" />
            </div>

            <p className="text-sm sm:text-base text-[#221F1D]/90 dark:text-[#FAF7EE]/90 leading-relaxed font-sans font-medium">
              {t.hero.aboutText1}
            </p>

            <p className="text-xs sm:text-sm text-[#221F1D]/80 dark:text-[#FAF7EE]/80 leading-relaxed font-sans">
              {t.hero.aboutText2}
            </p>

            {/* Quick Badges */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="p-3.5 bg-stone-100/70 dark:bg-stone-800/60 border editorial-border rounded-xl flex items-start gap-3 hover:border-[#C5A021] transition-colors">
                <div className="p-2 bg-[#C5A021]/15 rounded-lg text-[#C5A021] shrink-0">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#221F1D] dark:text-[#FAF7EE]">{t.hero.neurosurgery}</h4>
                  <p className="text-[11px] text-[#221F1D]/60 dark:text-[#FAF7EE]/60 font-medium">Neurochirurgie</p>
                </div>
              </div>

              <div className="p-3.5 bg-stone-100/70 dark:bg-stone-800/60 border editorial-border rounded-xl flex items-start gap-3 hover:border-[#C5A021] transition-colors">
                <div className="p-2 bg-[#C5A021]/15 rounded-lg text-[#C5A021] shrink-0">
                  <Building className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#221F1D] dark:text-[#FAF7EE]">{t.hero.mhgAssociation}</h4>
                  <p className="text-[11px] text-[#221F1D]/60 dark:text-[#FAF7EE]/60 font-medium">{t.hero.magdeburgUni}</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* SEARCH BAR & CATEGORY NAVIGATION */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25 }}
          className="max-w-3xl mx-auto space-y-4 pt-2"
        >
          <div className="relative flex flex-col sm:flex-row items-stretch sm:items-center bg-white/90 dark:bg-[#201d1c]/90 border-2 border-[#221F1D] dark:border-[#FAF7EE] p-2 gap-2 rounded-2xl shadow-md focus-within:border-[#C5A021] transition-colors">
            <div className="flex items-center flex-1 px-3 py-1.5">
              <Search className="w-5 h-5 text-[#C5A021] shrink-0 me-2.5" />
              <input
                id="main-hero-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleExploreClick();
                  }
                }}
                placeholder={t.hero.searchPlaceholder}
                className="w-full text-xs sm:text-sm py-1 bg-transparent focus:outline-none text-[#221F1D] dark:text-[#FAF7EE] placeholder-[#221F1D]/50 dark:placeholder-[#FAF7EE]/50 font-sans font-medium"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 p-1 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <button
              onClick={handleExploreClick}
              className="shrink-0 px-6 py-2.5 bg-[#C5A021] hover:bg-[#b08e1b] text-slate-950 font-bold text-xs uppercase tracking-wider cursor-pointer transition-all flex items-center justify-center gap-2 rounded-xl shadow-xs"
            >
              <span>{t.hero.exploreButton}</span>
              <ArrowDownCircle className="w-4 h-4 animate-bounce" />
            </button>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 font-sans pt-2">
            {categoryKeys.map((catKey) => {
              const isSelected = selectedCategory === catKey;
              return (
                <button
                  key={catKey}
                  onClick={() => handleCategoryClick(catKey)}
                  className={`px-4 py-2 text-xs font-bold transition-all cursor-pointer rounded-full ${
                    isSelected
                      ? 'bg-[#C5A021] text-slate-950 font-extrabold shadow-sm scale-105'
                      : 'border editorial-border text-[#221F1D]/80 dark:text-[#FAF7EE]/80 hover:border-[#C5A021] hover:text-[#C5A021] bg-white/70 dark:bg-[#201d1c]/70 hover:bg-white dark:hover:bg-stone-800'
                  }`}
                >
                  {t.categories[catKey]}
                </button>
              );
            })}
          </div>
        </motion.div>

      </div>
    </section>
  );
};

