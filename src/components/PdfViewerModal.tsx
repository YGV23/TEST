import React from 'react';
import { useApp } from '../context/AppContext';
import { X, Download, BookOpen, FileText, CheckCircle, ExternalLink } from 'lucide-react';

export const PdfViewerModal: React.FC = () => {
  const { lang, t, activeBookItem, setActiveBookItem, handleDownload } = useApp();

  if (!activeBookItem) return null;

  const titleText = activeBookItem.title[lang] || activeBookItem.title.ar;
  const descText = activeBookItem.description[lang] || activeBookItem.description.ar;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in font-sans">
      <div className="relative w-full max-w-5xl bg-[#FAF7EE] dark:bg-[#181615] text-[#221F1D] dark:text-[#FAF7EE] border border-[#C5A021]/30 rounded-2xl shadow-2xl flex flex-col max-h-[94vh] h-[850px] overflow-hidden">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-3.5 border-b editorial-border bg-white/70 dark:bg-[#201d1c]/70 backdrop-blur-xs">
          <div className="flex items-center gap-2.5 truncate me-2">
            <div className="w-8 h-8 rounded-lg bg-[#C5A021]/15 text-[#C5A021] flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4" />
            </div>
            <span className="font-bold text-sm sm:text-base text-[#221F1D] dark:text-[#FAF7EE] font-serif-editorial italic truncate">
              {titleText}
            </span>
          </div>
          <button
            onClick={() => setActiveBookItem(null)}
            className="p-2 text-[#221F1D] dark:text-[#FAF7EE] hover:text-[#C5A021] hover:bg-stone-200/50 dark:hover:bg-stone-800/50 rounded-lg cursor-pointer transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* PDF Reader Container */}
        <div className="flex-1 bg-stone-900 p-2 sm:p-4 overflow-hidden flex flex-col items-center justify-center relative">
          {activeBookItem.fileUrl ? (
            <iframe
              src={activeBookItem.fileUrl}
              className="w-full h-full rounded-xl border border-stone-700 bg-white"
              title={titleText}
            />
          ) : (
            <div className="w-full max-w-2xl bg-[#FAF7EE] dark:bg-[#201d1c] p-6 sm:p-12 shadow-xl rounded-2xl border editorial-border space-y-6 text-center">
              <div className="w-20 h-28 mx-auto bg-[#C5A021] rounded-xl flex items-center justify-center text-slate-950 font-bold text-2xl shadow-md font-serif-editorial">
                PDF
              </div>

              <div className="space-y-2">
                <h3 className="text-xl font-bold italic text-[#221F1D] dark:text-[#FAF7EE] font-serif-editorial">
                  {titleText}
                </h3>
                <p className="text-xs text-[#C5A021] font-bold">
                  {t.card.author} {activeBookItem.authorOrSource}
                </p>
              </div>

              <p className="text-xs sm:text-sm text-[#221F1D]/80 dark:text-[#FAF7EE]/80 leading-relaxed max-w-lg mx-auto">
                {descText}
              </p>
            </div>
          )}
        </div>

        {/* Action Footer */}
        <div className="p-4 sm:p-5 bg-white/70 dark:bg-[#181615]/70 border-t editorial-border flex flex-col sm:flex-row sm:items-center justify-between gap-4 backdrop-blur-xs">
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#221F1D]/70 dark:text-[#FAF7EE]/70 font-semibold font-mono">
            <span className="flex items-center gap-1 text-[#C5A021] font-bold">
              <FileText className="w-4 h-4" />
              {activeBookItem.format}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold">
              <CheckCircle className="w-4 h-4" />
              {activeBookItem.fileSize}
            </span>
            
            {/* Show real page count ONLY if explicitly set */}
            {activeBookItem.pageCount && activeBookItem.pageCount > 0 && (
              <>
                <span>•</span>
                <span className="flex items-center gap-1 text-[#221F1D] dark:text-[#FAF7EE] font-bold">
                  {activeBookItem.pageCount} {t.card.pages}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-3">
            {activeBookItem.fileUrl && (
              <a
                href={activeBookItem.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 border editorial-border hover:border-[#C5A021] text-[#221F1D] dark:text-[#FAF7EE] hover:text-[#C5A021] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all rounded-xl"
              >
                <ExternalLink className="w-4 h-4" />
                <span>فتح في نافذة خارجية</span>
              </a>
            )}

            <button
              onClick={() => handleDownload(activeBookItem)}
              className="w-full sm:w-auto px-6 py-2.5 bg-[#C5A021] hover:bg-[#b08e1b] text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all rounded-xl shadow-md"
            >
              <Download className="w-4 h-4" />
              <span>{t.card.downloadNow} ({activeBookItem.fileSize})</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

