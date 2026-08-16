import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Trash2, X, ShieldAlert, Loader2 } from 'lucide-react';

export const DeleteConfirmModal: React.FC = () => {
  const {
    deleteConfirmTarget,
    setDeleteConfirmTarget,
    deleteResource,
    deleteSiteTag,
    addToast
  } = useApp();

  const [deleting, setDeleting] = useState(false);

  if (!deleteConfirmTarget) return null;

  const isResource = deleteConfirmTarget.type === 'resource';

  const handleConfirm = async () => {
    setDeleting(true);
    try {
      if (isResource) {
        const success = await deleteResource(deleteConfirmTarget.idOrTag);
        if (success) {
          addToast(`تم حذف المادة "${deleteConfirmTarget.title}" بنجاح`, 'gold');
        } else {
          addToast('فشل في حذف المادة، يرجى المحاولة لاحقاً', 'info');
        }
      } else {
        const success = await deleteSiteTag(deleteConfirmTarget.idOrTag);
        if (success) {
          addToast(`تم حذف الوسم "${deleteConfirmTarget.title}" من الموقع بنجاح`, 'gold');
        } else {
          addToast('فشل في حذف الوسم، يرجى المحاولة لاحقاً', 'info');
        }
      }
    } catch (err) {
      console.error('Delete error:', err);
    } finally {
      setDeleting(false);
      setDeleteConfirmTarget(null);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in font-sans">
      <div className="relative w-full max-w-md bg-[#FAF7EE] dark:bg-[#181615] text-[#221F1D] dark:text-[#FAF7EE] border border-rose-500/40 rounded-2xl shadow-2xl p-6 sm:p-7 space-y-6">
        
        {/* Modal Close Button */}
        <button
          onClick={() => setDeleteConfirmTarget(null)}
          className="absolute top-4 end-4 p-1.5 text-stone-500 hover:text-rose-600 rounded-lg cursor-pointer transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Warning Icon & Title */}
        <div className="flex items-center gap-3 border-b border-rose-500/20 pb-4">
          <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-600 dark:text-rose-400">
            <Trash2 className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-[#221F1D] dark:text-[#FAF7EE] font-serif-editorial">
              تأكيد عملية الحذف
            </h3>
            <span className="text-[11px] text-rose-600 dark:text-rose-400 font-bold flex items-center gap-1">
              <ShieldAlert className="w-3.5 h-3.5" />
              إجراء حساس يتطلب تأكيد المشرف
            </span>
          </div>
        </div>

        {/* Confirmation Message */}
        <div className="space-y-3 bg-rose-500/5 p-4 border border-rose-500/20 rounded-xl">
          <p className="text-xs sm:text-sm leading-relaxed text-[#221F1D]/90 dark:text-[#FAF7EE]/90">
            {isResource ? (
              <>
                هل أنت متأكد من رغبتك في حذف المادة{' '}
                <strong className="text-rose-600 dark:text-rose-400 font-bold underline">
                  "{deleteConfirmTarget.title}"
                </strong>{' '}
                بشكل نهائي من الموقع؟
              </>
            ) : (
              <>
                هل أنت متأكد من رغبتك في حذف الوسم{' '}
                <strong className="text-rose-600 dark:text-rose-400 font-bold underline">
                  "{deleteConfirmTarget.title}"
                </strong>{' '}
                من الموقع وتحديث كافة المواد المرتبطة به؟
              </>
            )}
          </p>
          <p className="text-[11px] font-bold text-stone-500">
            ملاحظة: لا يمكن التراجع عن هذه الخطوة بعد التأكيد.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            disabled={deleting}
            onClick={() => setDeleteConfirmTarget(null)}
            className="px-4 py-2.5 bg-stone-200 dark:bg-stone-800 text-[#221F1D] dark:text-[#FAF7EE] text-xs font-bold hover:bg-stone-300 dark:hover:bg-stone-700 rounded-xl transition-colors cursor-pointer"
          >
            إلغاء والتراجع
          </button>
          
          <button
            type="button"
            disabled={deleting}
            onClick={handleConfirm}
            className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-black uppercase tracking-wider shadow-lg shadow-rose-600/30 rounded-xl transition-all cursor-pointer flex items-center gap-2"
          >
            {deleting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>جاري الحذف...</span>
              </>
            ) : (
              <>
                <Trash2 className="w-4 h-4" />
                <span>تأكيد الحذف الآن</span>
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
};
