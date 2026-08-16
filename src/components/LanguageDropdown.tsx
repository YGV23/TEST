import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Globe, Check, ChevronDown } from 'lucide-react';
import { Language } from '../types';

interface LanguageDropdownProps {
  variant?: 'header' | 'sidebar' | 'mobile';
  className?: string;
}

export const LanguageDropdown: React.FC<LanguageDropdownProps> = ({ variant = 'header', className = '' }) => {
  const { lang, setLang } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const selectLanguage = (newLang: Language) => {
    setLang(newLang);
    setIsOpen(false);
  };

  const languages = [
    {
      code: 'ar' as Language,
      name: 'العربية',
      nativeName: 'اللغة العربية (الافتراضية)',
      dir: 'RTL',
    },
    {
      code: 'en' as Language,
      name: 'English',
      nativeName: 'English Translation',
      dir: 'LTR',
    },
    {
      code: 'de' as Language,
      name: 'Deutsch',
      nativeName: 'Deutsche Übersetzung',
      dir: 'LTR',
    },
  ];

  const currentLangObj = languages.find((l) => l.code === lang) || languages[0];

  return (
    <div ref={dropdownRef} className={`relative inline-block text-start ${className}`}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="true"
        className={`flex items-center gap-2 font-bold transition-all cursor-pointer select-none ${
          variant === 'sidebar'
            ? 'w-full justify-between px-3.5 py-2.5 rounded-xl border editorial-border bg-white/70 dark:bg-stone-800/70 hover:border-[#C5A021] text-xs text-[#221F1D] dark:text-[#FAF7EE] shadow-2xs'
            : variant === 'mobile'
            ? 'w-full justify-between px-3.5 py-2.5 rounded-xl border editorial-border bg-white/50 dark:bg-stone-800/50 text-xs text-[#221F1D] dark:text-[#FAF7EE]'
            : 'px-3 py-1.5 rounded-full border editorial-border text-[11px] sm:text-xs text-[#221F1D] dark:text-[#FAF7EE] bg-white/50 dark:bg-stone-800/50 hover:border-[#C5A021] hover:text-[#C5A021] shadow-2xs'
        }`}
        title="تغيير اللغة / Change Language"
      >
        <div className="flex items-center gap-1.5 sm:gap-2 truncate">
          <Globe className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#C5A021] shrink-0" />
          <span className="font-extrabold tracking-wide hidden sm:inline">{currentLangObj.name}</span>
          <span className="text-[9px] sm:text-[9px] px-1 py-0.2 rounded font-mono bg-stone-200/80 dark:bg-stone-700/80 text-[#221F1D]/70 dark:text-[#FAF7EE]/70 uppercase font-bold">
            {currentLangObj.code}
          </span>
        </div>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[#221F1D]/50 dark:text-[#FAF7EE]/50 shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-[#C5A021]' : ''
          }`}
        />
      </button>

      {/* Floating Dropdown Menu */}
      {isOpen && (
        <div
          className={`absolute z-60 mt-1.5 w-52 rounded-2xl bg-[#FAF7EE] dark:bg-[#1c1918] border-2 border-[#C5A021]/30 shadow-2xl p-1.5 backdrop-blur-xl animate-in fade-in zoom-in-95 duration-150 ${
            variant === 'sidebar'
              ? 'bottom-full mb-2 start-0'
              : 'top-full end-0'
          }`}
        >
          <div className="px-2.5 py-1.5 mb-1 border-b editorial-border flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold tracking-wider text-[#221F1D]/60 dark:text-[#FAF7EE]/60">
              {lang === 'ar' ? 'اختر لغة الموقع' : 'Select Language'}
            </span>
            <Globe className="w-3 h-3 text-[#C5A021]" />
          </div>

          <div className="space-y-1">
            {languages.map((item) => {
              const isSelected = item.code === lang;
              return (
                <button
                  key={item.code}
                  onClick={() => selectLanguage(item.code)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-start text-xs cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-[#C5A021] text-slate-950 font-bold shadow-xs'
                      : 'hover:bg-stone-200/60 dark:hover:bg-stone-800/60 text-[#221F1D] dark:text-[#FAF7EE]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="min-w-0">
                      <div className="font-bold flex items-center gap-1.5 truncate">
                        <span>{item.name}</span>
                        <span
                          className={`text-[9px] px-1.5 py-0.2 rounded font-mono ${
                            isSelected
                              ? 'bg-slate-950/20 text-slate-950 font-bold'
                              : 'bg-stone-200 dark:bg-stone-800 text-[#221F1D]/70 dark:text-[#FAF7EE]/70'
                          }`}
                        >
                          {item.dir}
                        </span>
                      </div>
                      <p
                        className={`text-[10px] truncate ${
                          isSelected
                            ? 'text-slate-900 font-medium'
                            : 'text-[#221F1D]/60 dark:text-[#FAF7EE]/60'
                        }`}
                      >
                        {item.nativeName}
                      </p>
                    </div>
                  </div>

                  {isSelected && (
                    <Check className="w-4 h-4 text-slate-950 stroke-[3] shrink-0 ms-2" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
