import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  BookOpen,
  Video,
  Image as ImageIcon,
  Home,
  Info,
  Layers,
  Search,
  Lock,
  Unlock,
  Sun,
  Moon,
  Sparkles,
  Menu,
  X,
  Plus
} from 'lucide-react';
import { LanguageDropdown } from './LanguageDropdown';

export const Header: React.FC = () => {
  const {
    lang,
    theme,
    setTheme,
    t,
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    adminAuth,
    setIsAdminModalOpen,
    setIsCreateModalOpen
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0);
  const lastScrollYRef = React.useRef(0);

  // Reset visibility and progress when tab changes
  useEffect(() => {
    setIsVisible(true);
    lastScrollYRef.current = window.scrollY;
    const currentScrollY = window.scrollY || document.documentElement.scrollTop;
    const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (totalHeight > 0) {
      setScrollProgress(Math.min(100, Math.max(0, (currentScrollY / totalHeight) * 100)));
    } else {
      setScrollProgress(0);
    }
  }, [activeTab]);

  useEffect(() => {
    let lastScrollY = window.scrollY || document.documentElement.scrollTop;

    const handleScroll = () => {
      const currentScrollY = window.scrollY || document.documentElement.scrollTop;
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        setScrollProgress(Math.min(100, Math.max(0, (currentScrollY / totalHeight) * 100)));
      }

      // Always show near top of page (first 30px)
      if (currentScrollY <= 30) {
        setIsVisible(true);
        lastScrollY = currentScrollY;
        return;
      }

      // Keep visible if mobile menu is open
      if (mobileMenuOpen) {
        setIsVisible(true);
        lastScrollY = currentScrollY;
        return;
      }

      // Show immediately if scrolling UP (even 1px)
      if (currentScrollY < lastScrollY) {
        setIsVisible(true);
      } 
      // Hide if scrolling DOWN (by more than 4px)
      else if (currentScrollY > lastScrollY + 4) {
        setIsVisible(false);
      }

      lastScrollY = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [mobileMenuOpen]);

  const navItems = [
    { id: 'home', label: t.nav.home, icon: Home },
    { id: 'all', label: t.nav.all, icon: Layers },
    { id: 'books', label: t.nav.books, icon: BookOpen },
    { id: 'videos', label: t.nav.videos, icon: Video },
    { id: 'gallery', label: t.nav.gallery, icon: ImageIcon },
    { id: 'about', label: t.nav.about, icon: Info },
  ];

  return (
    <>
      {/* Permanent Top Scroll Progress Bar - Always visible across full width */}
      <div
        id="global-scroll-progress-bar"
        className="fixed top-0 start-0 end-0 h-[3px] z-50 pointer-events-none bg-transparent"
        aria-hidden="true"
      >
        <div
          className="h-full bg-gradient-to-r from-[#C5A021] via-[#E5C158] to-[#C5A021] transition-all duration-100 ease-out shadow-[0_1px_6px_rgba(197,160,33,0.6)]"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* Fixed Top Header (responsive on mobile & tablet, adjusted for sidebar on desktop lg+) */}
      <header
        className={`fixed top-0 start-0 end-0 lg:start-64 xl:start-72 z-30 backdrop-blur-xl bg-[#FAF7EE]/95 dark:bg-[#151312]/95 border-b editorial-border transition-all duration-300 ease-in-out shadow-xs ${
          isVisible ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 pointer-events-none'
        }`}
      >
        <div className="w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20 gap-2 sm:gap-4 w-full">
            
            {/* Brand Logo (Visible on mobile & tablet, hidden on desktop lg+ where persistent sidebar is active) */}
            <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 flex-1 lg:hidden">
              <button
                onClick={() => setActiveTab('home')}
                className="flex items-center gap-2 group text-start cursor-pointer min-w-0 max-w-full"
              >
                <div className="text-xs sm:text-sm font-black tracking-wider border-2 border-[#C5A021] px-2 py-0.5 font-serif-editorial text-[#C5A021] bg-[#C5A021]/15 rounded-md shadow-2xs shrink-0 group-hover:bg-[#C5A021] group-hover:text-slate-950 transition-all duration-300">
                  وقف
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-xs sm:text-base tracking-tight text-[#221F1D] dark:text-[#FAF7EE] font-serif-editorial flex items-center gap-1 leading-snug">
                    <span className="truncate">{t.siteTitle}</span>
                    <Sparkles className="w-3 h-3 text-[#C5A021] fill-[#C5A021] shrink-0 inline animate-pulse" />
                  </div>
                  <p className="text-[10px] tracking-wider text-[#221F1D]/60 dark:text-[#FAF7EE]/60 font-sans font-semibold truncate hidden sm:block">
                    {t.siteSubtitle}
                  </p>
                </div>
              </button>
            </div>

            {/* Tablet Navigation Tabs (Visible on Tablet screens 768px - 1023px) */}
            <div className="hidden md:flex lg:hidden items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-[#C5A021] text-slate-950 shadow-xs font-black'
                        : 'text-[#221F1D]/75 dark:text-[#FAF7EE]/75 hover:bg-stone-200/60 dark:hover:bg-stone-800/60 hover:text-[#221F1D] dark:hover:text-[#FAF7EE]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Desktop Top Title / Breadcrumb (Shown on lg+ where sidebar is active) */}
            <div className="hidden lg:flex items-center gap-3 min-w-0">
              <div className="flex items-center gap-2 text-xs font-bold text-[#221F1D]/70 dark:text-[#FAF7EE]/70 font-sans">
                <span className="text-[#C5A021] font-serif-editorial font-bold text-sm">
                  {activeTab === 'home'
                    ? t.nav.home
                    : activeTab === 'books'
                    ? t.nav.books
                    : activeTab === 'videos'
                    ? t.nav.videos
                    : activeTab === 'gallery'
                    ? t.nav.gallery
                    : t.nav.about}
                </span>
                <span className="text-stone-400">/</span>
                <span className="text-[11px] font-medium text-[#221F1D]/50 dark:text-[#FAF7EE]/50 truncate max-w-xs">
                  {t.siteSubtitle}
                </span>
              </div>
            </div>

            {/* Desktop Search Bar (lg+) */}
            <div className="relative hidden lg:block flex-1 max-w-md xl:max-w-lg mx-3">
              <Search className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3.5 text-[#221F1D]/40 dark:text-[#FAF7EE]/40" />
              <input
                id="desktop-header-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.hero.searchPlaceholder}
                className="w-full text-xs ps-9 pe-9 py-2 bg-white/70 dark:bg-[#201d1c]/70 border editorial-border rounded-full focus:outline-none focus:border-[#C5A021] focus:ring-1 focus:ring-[#C5A021]/30 text-[#221F1D] dark:text-[#FAF7EE] placeholder-[#221F1D]/40 dark:placeholder-[#FAF7EE]/40 transition-all shadow-2xs"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute top-1/2 -translate-y-1/2 end-3 text-[#221F1D]/40 hover:text-[#221F1D] dark:text-[#FAF7EE]/40 dark:hover:text-[#FAF7EE] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Quick Controls Right Side */}
            <div className="flex items-center gap-1.5 sm:gap-2.5 font-sans shrink-0">
              
              {/* Quick Search Trigger (Visible on mobile & tablet) */}
              <button
                onClick={() => {
                  setMobileMenuOpen(true);
                  setTimeout(() => {
                    document.getElementById('mobile-header-search')?.focus();
                  }, 50);
                }}
                className="lg:hidden p-2 rounded-full border editorial-border text-[#221F1D] dark:text-[#FAF7EE] shrink-0 cursor-pointer hover:border-[#C5A021] hover:bg-[#C5A021]/10 transition-colors shadow-2xs"
                title={lang === 'ar' ? 'بحث' : 'Search'}
              >
                <Search className="w-4 h-4 text-[#C5A021]" />
              </button>

              {/* Admin Add Button if authenticated */}
              {adminAuth.isAuthenticated && (
                <button
                  onClick={() => setIsCreateModalOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-[#C5A021] text-slate-950 rounded-full text-xs font-bold hover:bg-[#b08e1b] shadow-sm transition-all cursor-pointer"
                  title={t.admin.addNewItem}
                >
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span className="hidden sm:inline">{t.admin.addNewItem}</span>
                </button>
              )}

              {/* Admin Portal Toggle Button */}
              <button
                onClick={() => setIsAdminModalOpen(true)}
                className={`hidden sm:flex px-3 py-1.5 rounded-full border text-xs font-bold items-center gap-1.5 transition-all cursor-pointer ${
                  adminAuth.isAuthenticated
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500 shadow-2xs'
                    : 'border-stone-300 dark:border-stone-700 text-[#221F1D] dark:text-[#FAF7EE] hover:border-[#C5A021] hover:text-[#C5A021] bg-white/40 dark:bg-stone-800/40 shadow-2xs'
                }`}
                title={adminAuth.isAuthenticated ? t.nav.adminConnected : t.nav.admin}
              >
                {adminAuth.isAuthenticated ? (
                  <Unlock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Lock className="w-3.5 h-3.5 text-[#C5A021]" />
                )}
                <span className="hidden md:inline">
                  {adminAuth.isAuthenticated ? t.nav.adminConnected : t.nav.admin}
                </span>
              </button>

              {/* Language Switcher Dropdown Popover */}
              <LanguageDropdown variant="header" />

              {/* Theme Toggle Switch */}
              <button
                onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                className="w-9 h-9 rounded-full border editorial-border flex items-center justify-center cursor-pointer hover:border-[#C5A021] bg-white/40 dark:bg-stone-800/40 hover:bg-[#C5A021]/10 transition-all shrink-0 shadow-2xs"
                title={theme === 'light' ? 'الوضع الداكن' : 'الوضع الفاتح'}
              >
                {theme === 'light' ? (
                  <Moon className="w-4 h-4 text-[#221F1D]" />
                ) : (
                  <Sun className="w-4 h-4 text-[#C5A021]" />
                )}
              </button>

              {/* Mobile & Tablet Drawer Menu Button - visible on screens < lg */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 rounded-full border editorial-border text-[#221F1D] dark:text-[#FAF7EE] shrink-0 cursor-pointer hover:border-[#C5A021] bg-white/40 dark:bg-stone-800/40 transition-colors shadow-2xs"
                aria-label="القائمة"
              >
                {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Mobile & Tablet Menu Drawer (lg:hidden) */}
          {mobileMenuOpen && (
            <div className="lg:hidden border-t editorial-border py-4 space-y-4 font-sans max-w-full animate-in fade-in slide-in-from-top-2 duration-200">
              {/* Search Field in Drawer */}
              <div className="relative w-full">
                <Search className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3 text-[#221F1D]/40 dark:text-[#FAF7EE]/40" />
                <input
                  id="mobile-header-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.hero.searchPlaceholder}
                  className="w-full text-xs ps-9 pe-3 py-2.5 bg-white/90 dark:bg-[#201d1c]/90 border editorial-border rounded-xl text-[#221F1D] dark:text-[#FAF7EE] placeholder-[#221F1D]/40 dark:placeholder-[#FAF7EE]/40 focus:outline-none focus:border-[#C5A021]"
                />
              </div>

              {/* Nav Items Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`flex items-center gap-2.5 px-3.5 py-3 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                        isActive
                          ? 'bg-[#C5A021] text-slate-950 shadow-sm'
                          : 'border editorial-border bg-white/40 dark:bg-stone-800/40 text-[#221F1D] dark:text-[#FAF7EE] hover:border-[#C5A021]'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Extra Controls Row on Drawer Menu */}
              <div className="pt-2 border-t editorial-border flex flex-col sm:flex-row items-center gap-2">
                {/* Admin Button */}
                <button
                  onClick={() => {
                    setIsAdminModalOpen(true);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between text-xs font-bold border px-4 py-3 rounded-xl cursor-pointer ${
                    adminAuth.isAuthenticated
                      ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500'
                      : 'border-stone-300 dark:border-stone-700 text-[#221F1D] dark:text-[#FAF7EE] bg-white/40 dark:bg-stone-800/40'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {adminAuth.isAuthenticated ? (
                      <Unlock className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Lock className="w-4 h-4 text-[#C5A021]" />
                    )}
                    <span>{adminAuth.isAuthenticated ? t.nav.adminConnected : t.nav.admin}</span>
                  </div>
                </button>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Spacer so layout flow is preserved when Header is fixed */}
      <div className="h-16 sm:h-20 w-full shrink-0 lg:hidden" aria-hidden="true" />
      <div className="hidden lg:block h-16 sm:h-20 w-full shrink-0" aria-hidden="true" />

      {/* Mobile Bottom Quick Navigation Bar (Touch Ergonomic - only on small screens < md) */}
      <div className="md:hidden fixed bottom-0 start-0 end-0 z-40 bg-[#FAF7EE]/95 dark:bg-[#151312]/95 backdrop-blur-xl border-t editorial-border px-3 py-2 flex items-center justify-around shadow-lg">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl cursor-pointer transition-all duration-200 ${
                isActive
                  ? 'text-[#C5A021] font-black scale-105'
                  : 'text-[#221F1D]/60 dark:text-[#FAF7EE]/60 hover:text-[#221F1D] dark:hover:text-[#FAF7EE]'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-2'}`} />
              <span className="text-[10px] mt-0.5 font-medium">{item.label}</span>
              {isActive && (
                <div className="w-1.5 h-1.5 rounded-full bg-[#C5A021] mt-0.5 animate-pulse" />
              )}
            </button>
          );
        })}
      </div>
    </>
  );
};


