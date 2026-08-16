import React, { useState } from 'react';
import { ResourceItem } from '../types';
import { useApp } from '../context/AppContext';
import {
  Download,
  Eye,
  BookOpen,
  Video,
  Image as ImageIcon,
  Clock,
  FileText,
  Share2,
  Edit,
  Trash2,
  Check,
  Sparkles,
  Maximize2
} from 'lucide-react';

interface ResourceCardProps {
  item: ResourceItem;
}

export const ResourceCard: React.FC<ResourceCardProps> = ({ item }) => {
  const {
    lang,
    t,
    handleDownload,
    handleViewItem,
    adminAuth,
    setEditingItem,
    setDeleteConfirmTarget,
    addToast,
    setSearchQuery
  } = useApp();

  const [copied, setCopied] = useState(false);

  const titleText = item.title[lang] || item.title.ar;
  const descText = item.description[lang] || item.description.ar;

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    addToast(t.card.shareCopied, 'info');
    setTimeout(() => setCopied(false), 3000);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    setDeleteConfirmTarget({
      type: 'resource',
      idOrTag: item.id,
      title: titleText,
    });
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingItem(item);
  };

  const getTypeIcon = () => {
    switch (item.type) {
      case 'video':
        return <Video className="w-4 h-4 text-amber-500" />;
      case 'book':
        return <BookOpen className="w-4 h-4 text-amber-500" />;
      case 'image':
        return <ImageIcon className="w-4 h-4 text-amber-500" />;
    }
  };

  return (
    <div
      onClick={() => handleViewItem(item)}
      className="group relative bg-white/85 dark:bg-[#1c1918]/85 rounded-2xl overflow-hidden border editorial-border shadow-xs hover:border-[#C5A021] transition-all duration-300 flex flex-col justify-between cursor-pointer hover-lift backdrop-blur-xs"
    >
      {/* Thumbnail Container */}
      <div className="relative aspect-video w-full overflow-hidden bg-stone-900 border-b editorial-border">
        <img
          src={item.previewImage}
          alt={titleText}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90 group-hover:opacity-100"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30" />

        {/* Featured Star Badge */}
        {item.featured && (
          <div className="absolute top-3 start-3 px-2.5 py-1 bg-[#C5A021] text-slate-950 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 rounded-md shadow-md">
            <Sparkles className="w-3 h-3 fill-slate-950" />
            <span>{t.card.featured}</span>
          </div>
        )}

        {/* Media Type Badge */}
        <div className="absolute top-3 end-3 px-2.5 py-1 bg-[#221F1D]/90 text-[#FAF7EE] text-[10px] font-bold uppercase tracking-wider border border-[#C5A021]/40 rounded-md flex items-center gap-1.5 backdrop-blur-xs">
          {getTypeIcon()}
          <span>{t.types[item.type]}</span>
        </div>

        {/* Quick View Hover Overlay Button */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40 backdrop-blur-[2px]">
          <button className="px-4 py-2.5 bg-[#C5A021] text-slate-950 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transform translate-y-2 group-hover:translate-y-0 transition-all shadow-md">
            <Maximize2 className="w-4 h-4" />
            <span>
              {item.type === 'video'
                ? t.card.watchVideo
                : item.type === 'book'
                ? t.card.preview
                : t.card.viewImage}
            </span>
          </button>
        </div>

        {/* Bottom Bar Info on Image */}
        <div className="absolute bottom-2 start-3 end-3 flex items-center justify-between text-[10px] text-[#FAF7EE] font-sans font-medium">
          <span className="bg-[#221F1D]/80 px-2 py-0.5 rounded border border-white/20 uppercase tracking-widest">
            {item.format}
          </span>
          {item.duration && (
            <span className="flex items-center gap-1 bg-[#221F1D]/80 px-2 py-0.5 rounded">
              <Clock className="w-3 h-3 text-[#C5A021]" />
              {item.duration}
            </span>
          )}
          {item.pageCount && (
            <span className="flex items-center gap-1 bg-[#221F1D]/80 px-2 py-0.5 rounded">
              <FileText className="w-3 h-3 text-[#C5A021]" />
              {item.pageCount} {t.card.pages}
            </span>
          )}
        </div>
      </div>

      {/* Content Section */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4 font-sans">
        <div className="space-y-2.5">
          
          {/* Category Tag & Size */}
          <div className="flex items-center justify-between text-[10px] uppercase tracking-widest font-bold">
            <span className="text-[#C5A021] border-b border-[#C5A021]/40 pb-0.5">
              {t.categories[item.category]}
            </span>
            <span className="text-[#221F1D]/50 dark:text-[#FAF7EE]/50 font-semibold font-mono">
              {item.fileSize}
            </span>
          </div>

          {/* Title */}
          <h3 className="font-bold text-base sm:text-lg text-[#221F1D] dark:text-[#FAF7EE] group-hover:text-[#C5A021] transition-colors line-clamp-2 leading-snug font-serif-editorial">
            {titleText}
          </h3>

          {/* Description */}
          <p className="text-xs text-[#221F1D]/70 dark:text-[#FAF7EE]/70 line-clamp-2 leading-relaxed">
            {descText}
          </p>

          {/* Interactive Tag Badges */}
          {item.tags && item.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {item.tags.map((tag, idx) => (
                <button
                  key={idx}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSearchQuery(tag);
                  }}
                  className="px-2 py-0.5 bg-stone-100 dark:bg-stone-800 hover:bg-[#C5A021] hover:text-slate-950 dark:hover:bg-[#C5A021] dark:hover:text-slate-950 text-[10px] font-bold rounded-md text-[#221F1D]/70 dark:text-[#FAF7EE]/70 transition-colors cursor-pointer"
                  title={`البحث عن الوسم: ${tag}`}
                >
                  #{tag}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Source / Author info */}
        <div className="pt-2.5 border-t editorial-border text-xs text-[#221F1D]/60 dark:text-[#FAF7EE]/60 flex items-center justify-between">
          <span className="truncate max-w-[180px]">
            <span className="font-normal opacity-70">{t.card.author} </span>
            <span className="font-bold text-[#221F1D] dark:text-[#FAF7EE]">{item.authorOrSource}</span>
          </span>

          <div className="flex items-center gap-3 text-[11px] font-semibold font-mono">
            <span className="flex items-center gap-1 opacity-70">
              <Eye className="w-3.5 h-3.5" />
              {item.viewsCount}
            </span>
            <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold">
              <Download className="w-3.5 h-3.5" />
              {item.downloadsCount}
            </span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="pt-2 flex items-center gap-2">
          
          {/* Download Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleDownload(item);
            }}
            className="flex-1 min-h-[40px] py-2 px-3 bg-[#221F1D] text-[#FAF7EE] dark:bg-[#FAF7EE] dark:text-[#221F1D] font-bold text-xs uppercase tracking-wider hover:bg-[#C5A021] hover:text-slate-950 dark:hover:bg-[#C5A021] dark:hover:text-slate-950 transition-colors flex items-center justify-center gap-1.5 cursor-pointer rounded-xl shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t.card.downloadNow}</span>
          </button>

          {/* Share Button */}
          <button
            onClick={handleShare}
            className="min-h-[40px] min-w-[40px] p-2 border editorial-border text-[#221F1D] dark:text-[#FAF7EE] hover:border-[#C5A021] hover:text-[#C5A021] text-xs transition-colors cursor-pointer rounded-xl flex items-center justify-center bg-white/40 dark:bg-stone-800/40"
            title={t.card.share}
          >
            {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Share2 className="w-4 h-4" />}
          </button>

          {/* Admin Controls */}
          {adminAuth.isAuthenticated && (
            <div className="flex items-center gap-1 border-s editorial-border ps-1">
              <button
                onClick={handleEdit}
                className="min-h-[40px] min-w-[36px] p-1.5 border editorial-border text-[#C5A021] hover:bg-[#C5A021]/15 transition-colors cursor-pointer rounded-lg flex items-center justify-center"
                title={t.admin.editItem}
              >
                <Edit className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleDelete}
                className="min-h-[40px] min-w-[36px] p-1.5 border editorial-border text-rose-600 hover:bg-rose-500/15 transition-colors cursor-pointer rounded-lg flex items-center justify-center"
                title={t.admin.deleteItem}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

