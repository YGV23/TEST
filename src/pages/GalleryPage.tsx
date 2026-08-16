import React from 'react';
import { useApp } from '../context/AppContext';
import { ResourceCard } from '../components/ResourceCard';
import { matchResourceItem } from '../utils/searchUtils';
import { Image as ImageIcon, Layers, Tag, X } from 'lucide-react';
import { ResourceCategory } from '../types';

export const GalleryPage: React.FC = () => {
  const { lang, t, resources, searchQuery, setSearchQuery, selectedCategory, setSelectedCategory } = useApp();

  const categoryKeys: (ResourceCategory | 'all')[] = [
    'all',
    'islamic',
    'scientific',
    'empowerment',
    'dua_memorial',
    'general',
  ];

  const images = resources.filter((item) => {
    if (item.type !== 'image') return false;
    const matchesSearch = matchResourceItem(item, searchQuery);
    const matchesCategory =
      selectedCategory === 'all' || item.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 font-sans">
      
      {/* Active Filters Indicator Banner */}
      {(searchQuery || selectedCategory !== 'all') && (
        <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-[#C5A021]/10 border border-[#C5A021]/40 text-xs font-bold text-[#2D2926] dark:text-[#FCF9F2]">
          <div className="flex flex-wrap items-center gap-2">
            <Tag className="w-4 h-4 text-[#C5A021]" />
            <span>{lang === 'ar' ? 'تصفية المعرض:' : lang === 'de' ? 'Galerie-Filter:' : 'Gallery Filter:'}</span>
            {searchQuery && (
              <span className="px-2.5 py-1 bg-[#2D2926] text-[#FCF9F2] dark:bg-[#FCF9F2] dark:text-[#2D2926] flex items-center gap-1.5 font-mono">
                "{searchQuery}"
                <button onClick={() => setSearchQuery('')} className="hover:text-[#C5A021] cursor-pointer">
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}
            {selectedCategory !== 'all' && (
              <span className="px-2.5 py-1 bg-[#C5A021] text-slate-950 flex items-center gap-1.5 font-bold">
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
            }}
            className="text-[11px] underline hover:text-[#C5A021] cursor-pointer font-bold"
          >
            {t.sections.resetFilters}
          </button>
        </div>
      )}
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b editorial-border">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold italic text-[#2D2926] dark:text-[#FCF9F2] font-serif-editorial flex items-center gap-3">
            <div className="w-10 h-10 border border-[#2D2926] dark:border-[#FCF9F2] text-[#C5A021] flex items-center justify-center rounded-xl bg-white/50 dark:bg-stone-900/50">
              <ImageIcon className="w-5 h-5" />
            </div>
            <span>{t.sections.galleryTitle}</span>
          </h1>
          <p className="text-xs text-[#2D2926]/70 dark:text-[#FCF9F2]/70 max-w-xl">
            {t.sections.galleryDesc}
          </p>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {categoryKeys.map((catKey) => {
            const isSelected = selectedCategory === catKey;
            return (
              <button
                key={catKey}
                onClick={() => setSelectedCategory(catKey)}
                className={`px-3 py-1.5 text-xs font-bold transition-all cursor-pointer rounded-xl border ${
                  isSelected
                    ? 'bg-[#C5A021] border-[#C5A021] text-slate-950 font-black shadow-2xs'
                    : 'bg-white/80 dark:bg-[#201d1c]/80 text-[#2D2926] dark:text-[#FCF9F2] editorial-border hover:border-[#C5A021]'
                }`}
              >
                {t.categories[catKey]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Gallery Grid */}
      {images.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {images.map((item) => (
            <ResourceCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <div className="py-20 text-center space-y-4 max-w-md mx-auto border editorial-border p-8 bg-white/50 dark:bg-[#201d1c]/50">
          <div className="w-12 h-12 mx-auto border editorial-border text-[#C5A021] flex items-center justify-center">
            <Layers className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold italic text-[#2D2926] dark:text-[#FCF9F2] font-serif-editorial">
            {t.sections.noResultsTitle}
          </h3>
          <p className="text-xs text-[#2D2926]/60 dark:text-[#FCF9F2]/60">
            {t.sections.noResultsDesc}
          </p>
          {(searchQuery || selectedCategory !== 'all') && (
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
              }}
              className="mt-2 px-4 py-2 bg-[#C5A021] text-slate-950 font-bold text-xs uppercase tracking-wider cursor-pointer hover:bg-[#b08e1b] transition-all"
            >
              عرض كافة الصور بدون تصفية
            </button>
          )}
        </div>
      )}

    </div>
  );
};

