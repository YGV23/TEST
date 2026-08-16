import React from 'react';
import { useApp } from '../context/AppContext';
import { X, Download, Video, Eye, Clock, ShieldCheck } from 'lucide-react';

export const VideoPlayerModal: React.FC = () => {
  const { lang, t, activeVideoItem, setActiveVideoItem, handleDownload } = useApp();

  if (!activeVideoItem) return null;

  const titleText = activeVideoItem.title[lang] || activeVideoItem.title.ar;
  const descText = activeVideoItem.description[lang] || activeVideoItem.description.ar;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in font-sans">
      <div className="relative w-full max-w-4xl bg-[#FAF7EE] dark:bg-[#181615] text-[#221F1D] dark:text-[#FAF7EE] border border-[#C5A021]/30 rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-3.5 border-b editorial-border bg-white/70 dark:bg-[#201d1c]/70 backdrop-blur-xs">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#C5A021]/15 text-[#C5A021] flex items-center justify-center shrink-0">
              <Video className="w-4 h-4" />
            </div>
            <span className="font-bold text-sm sm:text-base text-[#221F1D] dark:text-[#FAF7EE] font-serif-editorial italic truncate max-w-md">
              {titleText}
            </span>
          </div>
          <button
            onClick={() => setActiveVideoItem(null)}
            className="p-2 text-[#221F1D] dark:text-[#FAF7EE] hover:text-[#C5A021] hover:bg-stone-200/50 dark:hover:bg-stone-800/50 rounded-lg cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Video Player */}
        <div className="bg-black relative aspect-video w-full flex items-center justify-center">
          <video
            src={activeVideoItem.fileUrl}
            controls
            autoPlay
            className="w-full h-full object-contain"
            poster={activeVideoItem.previewImage}
          >
            Your browser does not support HTML5 video streaming.
          </video>
        </div>

        {/* Video Meta & Download Bar */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b editorial-border">
            <div>
              <h2 className="text-xl font-bold italic text-[#221F1D] dark:text-[#FAF7EE] font-serif-editorial">
                {titleText}
              </h2>
              <p className="text-xs text-[#C5A021] font-bold mt-1">
                {t.card.author} {activeVideoItem.authorOrSource}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => handleDownload(activeVideoItem)}
                className="w-full sm:w-auto px-6 py-2.5 bg-[#C5A021] hover:bg-[#b08e1b] text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all rounded-xl shadow-md"
              >
                <Download className="w-4 h-4" />
                <span>{t.card.downloadNow} ({activeVideoItem.fileSize})</span>
              </button>
            </div>
          </div>

          <div className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed space-y-2">
            <p className="text-sm font-medium">{descText}</p>
            
            <div className="pt-2 flex flex-wrap items-center gap-3 text-stone-500 dark:text-stone-400 font-semibold font-mono">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#C5A021]" />
                {activeVideoItem.duration || 'N/A'}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Eye className="w-3.5 h-3.5 text-[#C5A021]" />
                {activeVideoItem.viewsCount} {t.card.views}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold">
                <ShieldCheck className="w-3.5 h-3.5" />
                {activeVideoItem.format}
              </span>
            </div>

            {/* Tags */}
            {activeVideoItem.tags && activeVideoItem.tags.length > 0 && (
              <div className="pt-2 flex flex-wrap gap-1.5">
                {activeVideoItem.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 bg-stone-100 dark:bg-stone-800 text-[#221F1D] dark:text-[#FAF7EE] rounded-lg text-[11px] font-bold"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

