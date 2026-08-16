import React from 'react';
import { useApp } from '../context/AppContext';
import { X, Download, Image as ImageIcon } from 'lucide-react';

export const ImageLightboxModal: React.FC = () => {
  const { lang, t, activeImageItem, setActiveImageItem, handleDownload } = useApp();

  if (!activeImageItem) return null;

  const titleText = activeImageItem.title[lang] || activeImageItem.title.ar;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/90 backdrop-blur-md animate-fade-in font-sans">
      <div className="relative w-full max-w-5xl bg-[#FAF7EE] dark:bg-[#181615] text-[#221F1D] dark:text-[#FAF7EE] border border-[#C5A021]/30 rounded-2xl shadow-2xl flex flex-col max-h-[92vh] overflow-hidden">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-3.5 border-b editorial-border bg-white/70 dark:bg-[#201d1c]/70 backdrop-blur-xs">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#C5A021]/15 text-[#C5A021] flex items-center justify-center shrink-0">
              <ImageIcon className="w-4 h-4" />
            </div>
            <span className="font-bold text-sm sm:text-base text-[#221F1D] dark:text-[#FAF7EE] font-serif-editorial italic truncate max-w-md">
              {titleText}
            </span>
          </div>
          <button
            onClick={() => setActiveImageItem(null)}
            className="p-2 text-[#221F1D] dark:text-[#FAF7EE] hover:text-[#C5A021] hover:bg-stone-200/50 dark:hover:bg-stone-800/50 rounded-lg cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* High Res Image Lightbox Canvas */}
        <div className="flex-1 bg-stone-900 flex items-center justify-center p-4 overflow-hidden min-h-[380px]">
          <img
            src={activeImageItem.fileUrl || activeImageItem.previewImage}
            alt={titleText}
            referrerPolicy="no-referrer"
            className="max-w-full max-h-[60vh] object-contain rounded-lg shadow-2xl"
          />
        </div>

        {/* Footer info & Download Bar */}
        <div className="p-5 sm:p-6 bg-white/70 dark:bg-[#181615]/70 border-t editorial-border flex flex-col sm:flex-row sm:items-center justify-between gap-4 backdrop-blur-xs">
          <div className="space-y-1">
            <h3 className="text-base font-bold italic text-[#221F1D] dark:text-[#FAF7EE] font-serif-editorial">
              {titleText}
            </h3>
            <p className="text-xs text-[#C5A021] font-medium font-mono">
              {t.card.author} {activeImageItem.authorOrSource} • {activeImageItem.dimensions || '4K Ultra HD'} • {activeImageItem.fileSize}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => handleDownload(activeImageItem)}
              className="w-full sm:w-auto px-6 py-2.5 bg-[#C5A021] hover:bg-[#b08e1b] text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all rounded-xl shadow-md"
            >
              <Download className="w-4 h-4" />
              <span>{t.card.downloadNow} ({activeImageItem.fileSize})</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

