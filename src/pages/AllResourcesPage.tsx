import React from 'react';
import { useApp } from '../context/AppContext';
import { ResourceCard } from '../components/ResourceCard';
import { matchResourceItem } from '../utils/searchUtils';
import {
  Layers,
  BookOpen,
  Video,
  Image as ImageIcon,
  Search,
  Tag,
  X,
  Sparkles,
  Filter
} from 'lucide-react';
import { ResourceCategory, ResourceType } from '../types';

export const AllResourcesPage: React.FC = () => {
  const {
    lang,
    t,
    resources,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    selectedType,
    setSelectedType
  } = useApp();

  const categoryKeys: (ResourceCategory | 'all')[] = [
    'all',
    'islamic',
    'scientific',
    'empowerment',
    'dua_memorial',
    'general'
  ];

  const typeOptions: { id: ResourceType | 'all'; label: string; icon: React.FC<{ className?: string }>; count: number }[] = [
    {
      id: 'all',
      label: lang === 'ar' ? 'كافة المواد' : lang === 'de' ? 'Alle Medien' : 'All Materials',
      icon: Layers,
      count: resources.length
    },
    {
      id: 'book',
      label: lang === 'ar' ? 'الكتب والمستندات' : lang === 'de' ? 'Bücher & PDFs' : 'Books & PDFs',
      icon: BookOpen,
      count: resources.filter((r) => r.type === 'book').length
    },
    {
      id: 'video',
      label: lang === 'ar' ? 'المكتبة المرئية' : lang === 'de' ? 'Videos & Vorträge' : 'Videos & Lectures',
      icon: Video,
      count: resources.filter((r) => r.type === 'video').length
    },
    {
      id: 'image',
      label: lang === 'ar' ? 'المعرض والوثائق' : lang === 'de' ? 'Fotos & Archiv' : 'Photos & Archives',
      icon: ImageIcon,
      count: resources.filter((r) => r.type === 'image').length
    }
  ];

  // Filter resources
  const filteredResources = resources.filter((item) => {
    const matchesType = selectedType === 'all' || item.type === selectedType;
    const matchesCategory =
      selectedCategory === 'all' || item.category === selectedCategory;
    const matchesSearch = matchResourceItem(item, searchQuery);

    return matchesType && matchesCategory && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 font-sans">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b editorial-border">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#C5A021]/15 border border-[#C5A021]/30 text-[#C5A021] text-xs font-bold uppercase tracking-wider rounded-full shadow-2xs">
            <Sparkles className="w-3.5 h-3.5 text-[#C5A021]" />
            <span>{lang === 'ar' ? 'المكتبة الشاملة' : lang === 'de' ? 'Gesamtbibliothek' : 'Comprehensive Library'}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold italic text-[#2D2926] dark:text-[#FCF9F2] font-serif-editorial flex items-center gap-3">
            <div className="w-10 h-10 border border-[#2D2926] dark:border-[#FCF9F2] text-[#C5A021] flex items-center justify-center rounded-lg bg-white/50 dark:bg-stone-900/50">
              <Layers className="w-5 h-5" />
            </div>
            <span>{t.sections.allTitle}</span>
          </h1>
          <p className="text-xs text-[#2D2926]/70 dark:text-[#FCF9F2]/70 max-w-2xl">
            {t.sections.allDesc}
          </p>
        </div>

        {/* Total Count Badge */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold px-3 py-1.5 bg-[#C5A021]/15 text-[#C5A021] border border-[#C5A021]/30 rounded-xl font-mono">
            {filteredResources.length} {lang === 'ar' ? 'مادة وقفيّة' : lang === 'de' ? 'Waqf-Werke' : 'items'}
          </span>
        </div>
      </div>

      {/* Primary Filter Bar: Media Types (All, Books, Videos, Photos) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {typeOptions.map((opt) => {
          const isSelected = selectedType === opt.id;
          const Icon = opt.icon;
          return (
            <button
              key={opt.id}
              onClick={() => setSelectedType(opt.id)}
              className={`p-3 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#C5A021] border-[#C5A021] text-slate-950 font-black shadow-sm'
                  : 'bg-white/80 dark:bg-[#1f1c1b]/80 editorial-border text-[#2D2926] dark:text-[#FCF9F2] hover:border-[#C5A021] shadow-2xs'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Icon className={`w-4 h-4 shrink-0 ${isSelected ? 'text-slate-950' : 'text-[#C5A021]'}`} />
                <span className="text-xs font-bold truncate">{opt.label}</span>
              </div>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold shrink-0 ${
                  isSelected
                    ? 'bg-slate-950/20 text-slate-950'
                    : 'bg-stone-200/70 dark:bg-stone-800/70 text-[#2D2926]/70 dark:text-[#FCF9F2]/70'
                }`}
              >
                {opt.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Category Pills & Search */}
      <div className="space-y-3 p-4 bg-white/70 dark:bg-[#1c1918]/70 border editorial-border rounded-2xl">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Categories List */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-[#2D2926]/60 dark:text-[#FCF9F2]/60 me-1 flex items-center gap-1">
              <Filter className="w-3 h-3 text-[#C5A021]" />
              <span>{lang === 'ar' ? 'التصنيف:' : lang === 'de' ? 'Kategorie:' : 'Category:'}</span>
            </span>
            {categoryKeys.map((catKey) => {
              const isSelected = selectedCategory === catKey;
              return (
                <button
                  key={catKey}
                  onClick={() => setSelectedCategory(catKey)}
                  className={`px-3 py-1.5 text-xs font-bold transition-all cursor-pointer rounded-lg border ${
                    isSelected
                      ? 'bg-[#C5A021] border-[#C5A021] text-slate-950 font-black shadow-2xs'
                      : 'bg-white/90 dark:bg-[#252220]/90 text-[#2D2926] dark:text-[#FCF9F2] editorial-border hover:border-[#C5A021]'
                  }`}
                >
                  {t.categories[catKey]}
                </button>
              );
            })}
          </div>

          {/* Quick inline search inside All Materials */}
          <div className="relative min-w-[240px]">
            <Search className="w-4 h-4 text-[#C5A021] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={lang === 'ar' ? 'بحث في كافة المواد...' : lang === 'de' ? 'In allen Materialien suchen...' : 'Search all items...'}
              className="w-full text-xs ps-9 pe-8 py-2 bg-white/90 dark:bg-[#221f1d]/90 border editorial-border focus:border-[#C5A021] rounded-xl text-[#2D2926] dark:text-[#FCF9F2] focus:outline-none placeholder-[#2D2926]/50 dark:placeholder-[#FCF9F2]/50 font-medium"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute end-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Active Filter Banner if filtered */}
      {(searchQuery || selectedCategory !== 'all' || selectedType !== 'all') && (
        <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-[#C5A021]/10 border border-[#C5A021]/40 text-xs font-bold text-[#2D2926] dark:text-[#FCF9F2] rounded-xl">
          <div className="flex flex-wrap items-center gap-2">
            <Tag className="w-4 h-4 text-[#C5A021]" />
            <span>{lang === 'ar' ? 'تصفية نشطة:' : lang === 'de' ? 'Aktive Filter:' : 'Active Filter:'}</span>
            {searchQuery && (
              <span className="px-2.5 py-1 bg-[#2D2926] text-[#FCF9F2] dark:bg-[#FCF9F2] dark:text-[#2D2926] flex items-center gap-1.5 font-mono rounded-md">
                "{searchQuery}"
                <button onClick={() => setSearchQuery('')} className="hover:text-[#C5A021] cursor-pointer">
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}
            {selectedType !== 'all' && (
              <span className="px-2.5 py-1 bg-[#C5A021] text-slate-950 flex items-center gap-1.5 font-bold rounded-md">
                {typeOptions.find((t) => t.id === selectedType)?.label}
                <button onClick={() => setSelectedType('all')} className="hover:text-white cursor-pointer">
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}
            {selectedCategory !== 'all' && (
              <span className="px-2.5 py-1 bg-[#C5A021] text-slate-950 flex items-center gap-1.5 font-bold rounded-md">
                {t.categories[selectedCategory]}
                <button onClick={() => setSelectedCategory('all')} className="hover:text-white cursor-pointer">
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}
          </div>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
              setSelectedType('all');
            }}
            className="text-[11px] underline hover:text-[#C5A021] cursor-pointer font-bold"
          >
            {t.sections.resetFilters}
          </button>
        </div>
      )}

      {/* Resources Grid */}
      {filteredResources.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredResources.map((item) => (
            <ResourceCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <div className="py-20 text-center space-y-4 max-w-md mx-auto border editorial-border p-8 bg-white/50 dark:bg-[#201d1c]/50 rounded-2xl">
          <div className="w-12 h-12 mx-auto border editorial-border text-[#C5A021] flex items-center justify-center rounded-xl bg-white/80 dark:bg-stone-900/80">
            <Layers className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold italic text-[#2D2926] dark:text-[#FCF9F2] font-serif-editorial">
            {t.sections.noResultsTitle}
          </h3>
          <p className="text-xs text-[#2D2926]/60 dark:text-[#FCF9F2]/60">
            {t.sections.noResultsDesc}
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
              setSelectedType('all');
            }}
            className="mt-2 px-4 py-2 bg-[#C5A021] text-slate-950 font-bold text-xs uppercase tracking-wider cursor-pointer hover:bg-[#b08e1b] transition-all rounded-xl"
          >
            {t.sections.resetFilters}
          </button>
        </div>
      )}

    </div>
  );
};
