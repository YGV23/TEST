import React from 'react';
import { useApp } from '../context/AppContext';
import {
  Home,
  BookOpen,
  Video,
  Image as ImageIcon,
  Sparkles,
  Heart,
  Layers,
  Lock,
  Unlock,
  Sun,
  Moon,
  Plus,
  BookMarked,
  Microscope,
  Users2,
  Compass,
  ArrowLeft,
  ArrowRight
} from 'lucide-react';
import { LanguageDropdown } from './LanguageDropdown';
import { ResourceCategory } from '../types';

export const Sidebar: React.FC = () => {
  const {
    lang,
    t,
    theme,
    setTheme,
    activeTab,
    setActiveTab,
    selectedCategory,
    setSelectedCategory,
    resources,
    adminAuth,
    setIsAdminModalOpen,
    setIsCreateModalOpen,
  } = useApp();

  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  // Counts for each media type
  const bookCount = resources.filter((r) => r.type === 'book').length;
  const videoCount = resources.filter((r) => r.type === 'video').length;
  const imageCount = resources.filter((r) => r.type === 'image').length;

  // Counts for departments
  const deptCounts = {
    islamic: resources.filter((r) => r.category === 'islamic').length,
    scientific: resources.filter((r) => r.category === 'scientific').length,
    empowerment: resources.filter((r) => r.category === 'empowerment').length,
    dua_memorial: resources.filter((r) => r.category === 'dua_memorial').length,
  };

  const navItems = [
    { id: 'home', label: t.nav.home, icon: Home },
    { id: 'all', label: t.nav.all, icon: Layers, count: resources.length },
    { id: 'books', label: t.nav.books, icon: BookOpen, count: bookCount },
    { id: 'videos', label: t.nav.videos, icon: Video, count: videoCount },
    { id: 'gallery', label: t.nav.gallery, icon: ImageIcon, count: imageCount },
    { id: 'about', label: t.nav.about, icon: Compass },
  ];

  const departments: { id: ResourceCategory | 'all'; title: string; icon: React.FC<{ className?: string }>; emoji: string; count?: number; badge?: string }[] = [
    {
      id: 'all',
      title: t.categories.all,
      icon: Layers,
      emoji: '🏛️',
      count: resources.length,
    },
    {
      id: 'islamic',
      title: t.waqfDepartments.items.islamic.title,
      icon: BookMarked,
      emoji: '📖',
      count: deptCounts.islamic,
      badge: lang === 'ar' ? 'قرآن وتفاسير' : lang === 'de' ? 'Koran & Tafsir' : 'Quran & Tafseer',
    },
    {
      id: 'scientific',
      title: t.waqfDepartments.items.scientific.title,
      icon: Microscope,
      emoji: '🔬',
      count: deptCounts.scientific,
      badge: lang === 'ar' ? 'طب وأعصاب' : lang === 'de' ? 'Neurochirurgie' : 'Neurosurgery',
    },
    {
      id: 'empowerment',
      title: t.waqfDepartments.items.empowerment.title,
      icon: Users2,
      emoji: '🤝',
      count: deptCounts.empowerment,
      badge: lang === 'ar' ? 'دعم الطلاب' : lang === 'de' ? 'Studierendenhilfe' : 'Student Support',
    },
    {
      id: 'dua_memorial',
      title: t.waqfDepartments.items.dua_memorial.title,
      icon: Heart,
      emoji: '🤍',
      count: deptCounts.dua_memorial,
      badge: lang === 'ar' ? 'دعاء ووفاء' : lang === 'de' ? 'Dua & Gedenken' : 'Du\'a & Tribute',
    },
  ];

  const handleSelectDepartment = (catId: ResourceCategory | 'all') => {
    setSelectedCategory(catId);
    setActiveTab('all');
  };

  return (
    <aside
      id="desktop-main-sidebar"
      className="hidden lg:flex flex-col justify-between fixed top-0 start-0 h-screen w-64 xl:w-72 z-40 bg-[#FAF7EE]/95 dark:bg-[#151312]/95 backdrop-blur-xl border-e editorial-border text-[#221F1D] dark:text-[#FAF7EE] select-none font-sans overflow-hidden transition-colors duration-200"
    >
      {/* Top Header & Brand */}
      <div className="p-4 border-b editorial-border space-y-3 shrink-0">
        <button
          onClick={() => {
            setActiveTab('home');
            setSelectedCategory('all');
          }}
          className="w-full flex items-center gap-3 text-start group cursor-pointer"
        >
          <div className="text-base font-black tracking-wider border-2 border-[#C5A021] px-2.5 py-1 font-serif-editorial text-[#C5A021] bg-[#C5A021]/15 rounded-md shadow-2xs shrink-0 group-hover:bg-[#C5A021] group-hover:text-slate-950 transition-all duration-300">
            وقف
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="font-bold text-sm tracking-tight text-[#221F1D] dark:text-[#FAF7EE] font-serif-editorial flex items-center gap-1 truncate">
              <span>{t.siteTitle}</span>
              <Sparkles className="w-3.5 h-3.5 text-[#C5A021] fill-[#C5A021] shrink-0" />
            </h1>
            <p className="text-[10px] text-[#221F1D]/60 dark:text-[#FAF7EE]/60 font-sans truncate font-medium mt-0.5">
              {t.siteSubtitle}
            </p>
          </div>
        </button>

        {/* Endowment Verification Badge */}
        <div className="flex items-center gap-1.5 px-2.5 py-1.5 bg-[#C5A021]/10 border border-[#C5A021]/30 rounded-lg text-[11px] font-bold text-[#C5A021]">
          <Sparkles className="w-3.5 h-3.5 shrink-0" />
          <span>{lang === 'ar' ? 'وقف خالص لوجه الله تعالى' : lang === 'de' ? 'Reiner Waqf im Namen Allahs' : 'Pure Waqf for Allah'}</span>
        </div>
      </div>

      {/* Scrollable Center Content */}
      <div className="flex-1 overflow-y-auto px-3.5 py-4 space-y-6 custom-scrollbar">
        
        {/* 1. Main Navigation Parts (أجزاء الموقع) */}
        <div className="space-y-1.5">
          <div className="px-2 pb-1 flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold tracking-widest text-[#221F1D]/60 dark:text-[#FAF7EE]/60">
              {lang === 'ar' ? 'أجزاء الموقع' : lang === 'de' ? 'Navigation' : 'Navigation'}
            </span>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id && (item.id !== 'home' || selectedCategory === 'all');
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    if (item.id === 'home') setSelectedCategory('all');
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all duration-150 cursor-pointer ${
                    isActive
                      ? 'bg-[#C5A021] text-slate-950 shadow-xs font-black scale-[1.02]'
                      : 'text-[#221F1D]/80 dark:text-[#FAF7EE]/80 hover:bg-stone-200/50 dark:hover:bg-stone-800/50 hover:text-[#221F1D] dark:hover:text-[#FAF7EE]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </div>
                  {typeof item.count === 'number' && item.count > 0 && (
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold ${
                        isActive
                          ? 'bg-slate-950/20 text-slate-950'
                          : 'bg-stone-200 dark:bg-stone-800 text-[#221F1D]/70 dark:text-[#FAF7EE]/70'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* 2. Waqf Scientific Departments (الأقسام العلمية للوقف) */}
        <div className="space-y-1.5 pt-2 border-t editorial-border">
          <div className="px-2 pb-1 flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold tracking-widest text-[#221F1D]/60 dark:text-[#FAF7EE]/60 flex items-center gap-1.5">
              <span>{lang === 'ar' ? 'الأقسام العلمية' : 'Scientific Departments'}</span>
            </span>
          </div>

          <div className="space-y-1">
            {departments.map((dept) => {
              const isSelected = selectedCategory === dept.id;
              return (
                <button
                  key={dept.id}
                  onClick={() => handleSelectDepartment(dept.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all duration-150 cursor-pointer ${
                    isSelected
                      ? 'bg-[#C5A021]/20 text-[#C5A021] border border-[#C5A021] shadow-2xs font-extrabold'
                      : 'text-[#221F1D]/75 dark:text-[#FAF7EE]/75 hover:bg-stone-200/50 dark:hover:bg-stone-800/50 hover:text-[#221F1D] dark:hover:text-[#FAF7EE] border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-sm shrink-0">{dept.emoji}</span>
                    <span className="truncate">{dept.title}</span>
                  </div>

                  {typeof dept.count === 'number' && dept.count > 0 && (
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${
                        isSelected
                          ? 'bg-[#C5A021] text-slate-950 font-bold'
                          : 'bg-stone-200/80 dark:bg-stone-800/80 text-[#221F1D]/60 dark:text-[#FAF7EE]/60'
                      }`}
                    >
                      {dept.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

      </div>

      {/* Footer Controls in Sidebar (Language Dropdown, Theme Toggle, Admin) */}
      <div className="p-3.5 border-t editorial-border space-y-2.5 bg-[#FAF7EE]/80 dark:bg-[#151312]/80 shrink-0">
        {/* Language Dropdown Selector in Sidebar */}
        <div>
          <LanguageDropdown variant="sidebar" />
        </div>

        {/* Theme and Admin Bar */}
        <div className="flex items-center gap-2">
          {/* Theme Toggle */}
          <button
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl border editorial-border text-xs font-bold bg-white/60 dark:bg-stone-800/60 hover:border-[#C5A021] hover:text-[#C5A021] cursor-pointer transition-all shadow-2xs"
            title={theme === 'light' ? 'تفعيل الوضع الداكن' : 'تفعيل الوضع الفاتح'}
          >
            {theme === 'light' ? (
              <>
                <Moon className="w-3.5 h-3.5 text-[#221F1D]" />
                <span>{lang === 'ar' ? 'الداكن' : 'Dark'}</span>
              </>
            ) : (
              <>
                <Sun className="w-3.5 h-3.5 text-[#C5A021]" />
                <span>{lang === 'ar' ? 'الفاتح' : 'Light'}</span>
              </>
            )}
          </button>

          {/* Admin Portal Button */}
          <button
            onClick={() => setIsAdminModalOpen(true)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl border text-xs font-bold cursor-pointer transition-all shadow-2xs truncate ${
              adminAuth.isAuthenticated
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500'
                : 'border-stone-300 dark:border-stone-700 bg-white/60 dark:bg-stone-800/60 text-[#221F1D] dark:text-[#FAF7EE] hover:border-[#C5A021]'
            }`}
            title={adminAuth.isAuthenticated ? t.nav.adminConnected : t.nav.admin}
          >
            {adminAuth.isAuthenticated ? (
              <>
                <Unlock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="truncate">{lang === 'ar' ? 'المشرف' : 'Admin'}</span>
              </>
            ) : (
              <>
                <Lock className="w-3.5 h-3.5 text-[#C5A021] shrink-0" />
                <span className="truncate">{lang === 'ar' ? 'الإشراف' : 'Portal'}</span>
              </>
            )}
          </button>

          {/* Quick Add Resource button if logged in */}
          {adminAuth.isAuthenticated && (
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="p-2 bg-[#C5A021] text-slate-950 rounded-xl hover:bg-[#b08e1b] cursor-pointer transition-all shadow-2xs shrink-0"
              title={t.admin.addNewItem}
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
};
