import React from 'react';
import { useApp } from '../context/AppContext';
import { Sparkles, Globe, Shield, ArrowUp } from 'lucide-react';

export const Footer: React.FC = () => {
  const { lang, t, setActiveTab } = useApp();

  const handleQuickNav = (tabId: string) => {
    setActiveTab(tabId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#FAF7EE] dark:bg-[#12100F] border-t editorial-border pt-12 pb-24 sm:pb-10 transition-colors duration-200 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 sm:gap-10">
          
          {/* Col 1: Brand Info */}
          <div className="sm:col-span-2 space-y-4">
            <button
              onClick={() => handleQuickNav('home')}
              className="flex items-center gap-3 text-start cursor-pointer hover:opacity-90 transition-opacity"
            >
              <div className="text-xl font-black tracking-tighter border-2 border-[#221F1D] dark:border-[#FAF7EE] px-2.5 py-1 font-serif-editorial text-[#221F1D] dark:text-[#FAF7EE] rounded-lg">
                مكتبة
              </div>
              <span className="font-bold text-lg text-[#221F1D] dark:text-[#FAF7EE] font-serif-editorial flex items-center gap-1.5">
                {t.siteTitle}
                <Sparkles className="w-4 h-4 text-[#C5A021] fill-[#C5A021] inline" />
              </span>
            </button>

            <p className="text-xs sm:text-sm text-[#221F1D]/70 dark:text-[#FAF7EE]/70 leading-relaxed max-w-md">
              {t.about.missionText}
            </p>

            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#C5A021]/15 text-[#C5A021] text-[11px] font-bold uppercase tracking-wider border border-[#C5A021]/30 rounded-lg">
              <Shield className="w-3.5 h-3.5 text-[#C5A021]" />
              <span>{t.hero.badge}</span>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#221F1D] dark:text-[#FAF7EE]">
              {t.footer.quickLinks}
            </h4>
            <ul className="space-y-2 text-xs uppercase tracking-wider font-semibold text-[#221F1D]/70 dark:text-[#FAF7EE]/70">
              <li>
                <button
                  onClick={() => handleQuickNav('home')}
                  className="hover:text-[#C5A021] cursor-pointer text-start transition-colors"
                >
                  {t.nav.home}
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleQuickNav('videos')}
                  className="hover:text-[#C5A021] cursor-pointer text-start transition-colors"
                >
                  {t.nav.videos}
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleQuickNav('books')}
                  className="hover:text-[#C5A021] cursor-pointer text-start transition-colors"
                >
                  {t.nav.books}
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleQuickNav('gallery')}
                  className="hover:text-[#C5A021] cursor-pointer text-start transition-colors"
                >
                  {t.nav.gallery}
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleQuickNav('about')}
                  className="hover:text-[#C5A021] cursor-pointer text-start transition-colors"
                >
                  {t.nav.about}
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Language & Quick Navigation */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#221F1D] dark:text-[#FAF7EE]">
              {t.footer.language}
            </h4>
            <div className="flex items-center gap-2 text-xs text-[#221F1D]/70 dark:text-[#FAF7EE]/70 font-medium">
              <Globe className="w-4 h-4 text-[#C5A021]" />
              <span>{lang === 'ar' ? 'العربية (RTL)' : lang === 'de' ? 'Deutsch (LTR)' : 'English (LTR)'}</span>
            </div>
            
            {/* Scroll to Top Action */}
            <div className="pt-2">
              <button
                onClick={scrollToTop}
                className="px-3 py-2 bg-stone-200/80 dark:bg-stone-800 hover:bg-[#C5A021] hover:text-slate-950 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 text-[#221F1D] dark:text-[#FAF7EE]"
              >
                <ArrowUp className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? 'العودة لأعلى الصفحة' : lang === 'de' ? 'Nach oben scrollen' : 'Back to top'}</span>
              </button>
            </div>
          </div>

        </div>

        {/* Bottom copyright editorial status line */}
        <div className="pt-6 border-t editorial-border text-[11px] uppercase tracking-wider text-[#221F1D]/60 dark:text-[#FAF7EE]/60 flex flex-col sm:flex-row items-center justify-between gap-3 font-sans">
          <span>{t.footer.rights}</span>
          <span>{lang === 'ar' ? 'جميع المواد متاحة للتحميل المجاني والعلني' : lang === 'de' ? 'Alle Materialien stehen zum kostenlosen Download bereit' : 'All resources available for free download'}</span>
          <span className="font-bold text-[#C5A021]">{lang === 'ar' ? 'مكتبة رقمية وقفية' : lang === 'de' ? 'Digitale Waqf-Bibliothek' : 'Endowment Digital Library'}</span>
        </div>

      </div>
    </footer>
  );
};

