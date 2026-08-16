import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { parseTagsInput } from '../utils/searchUtils';
import {
  X,
  Lock,
  Unlock,
  Plus,
  Save,
  LogOut,
  ShieldCheck,
  Tag,
  CheckCircle,
  AlertCircle,
  Trash2,
  Upload,
  QrCode,
  Key,
  List,
  FileText,
  Copy,
  RefreshCw,
  Eye,
  Check
} from 'lucide-react';
import { ResourceType, ResourceCategory, ResourceItem, AuditLog } from '../types';

export const AdminModal: React.FC = () => {
  const {
    lang,
    t,
    adminAuth,
    loginAdminStep1,
    verifyAdmin2FA,
    logoutAdmin,
    uploadMediaFile,
    fetchAuditLogs,
    isAdminModalOpen,
    setIsAdminModalOpen,
    editingItem,
    setEditingItem,
    isCreateModalOpen,
    setIsCreateModalOpen,
    saveResource,
    siteTags,
    addSiteTag,
    deleteSiteTag,
    setDeleteConfirmTarget,
    addToast
  } = useApp();

  // Authentication State
  const [authStep, setAuthStep] = useState<'password' | 'totp'>('password');
  const [passwordInput, setPasswordInput] = useState('');
  const [preAuthToken, setPreAuthToken] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [totpSecret, setTotpSecret] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLockedOut, setIsLockedOut] = useState(false);
  const [loading, setLoading] = useState(false);
  const [secretCopied, setSecretCopied] = useState(false);

  // Admin Dashboard Tabs
  const [adminTab, setAdminTab] = useState<'resource' | 'tags' | 'audit'>('resource');

  // File Uploading State
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedFileName, setUploadedFileName] = useState('');

  // Audit Logs State
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);

  // Resource Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<ResourceType>('book');
  const [category, setCategory] = useState<ResourceCategory>('scientific');
  const [author, setAuthor] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [previewImage, setPreviewImage] = useState('');
  const [fileSize, setFileSize] = useState('12 MB');
  const [format, setFormat] = useState('PDF');
  const [duration, setDuration] = useState('');
  const [pageCount, setPageCount] = useState<number | ''>('');
  const [dimensions, setDimensions] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [featured, setFeatured] = useState(false);

  const [newTagInput, setNewTagInput] = useState('');

  const isOpen = Boolean(isAdminModalOpen || isCreateModalOpen || editingItem);

  // Prevent body scrolling when modal is open
  useEffect(() => {
    if (isOpen) {
      document.documentElement.classList.add('modal-open');
      document.body.classList.add('modal-open');
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
    } else {
      document.documentElement.classList.remove('modal-open');
      document.body.classList.remove('modal-open');
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    }
    return () => {
      document.documentElement.classList.remove('modal-open');
      document.body.classList.remove('modal-open');
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    };
  }, [isOpen]);

  // Populate form when editing or resetting
  useEffect(() => {
    if (editingItem) {
      setTitle(editingItem.title.ar || editingItem.title.en || '');
      setDescription(editingItem.description.ar || editingItem.description.en || '');
      setType(editingItem.type);
      setCategory(editingItem.category);
      setAuthor(editingItem.authorOrSource || '');
      setFileUrl(editingItem.fileUrl || '');
      setPreviewImage(editingItem.previewImage || '');
      setFileSize(editingItem.fileSize || '12 MB');
      setFormat(editingItem.format || 'PDF');
      setDuration(editingItem.duration || '');
      setPageCount(editingItem.pageCount || '');
      setDimensions(editingItem.dimensions || '');
      setTagsInput(editingItem.tags ? editingItem.tags.join(', ') : '');
      setFeatured(editingItem.featured || false);
    } else {
      // Defaults
      setTitle('');
      setDescription('');
      setType('book');
      setCategory('scientific');
      setAuthor('');
      setFileUrl('');
      setPreviewImage('https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=1200&q=80');
      setFileSize('15 MB');
      setFormat('PDF');
      setDuration('');
      setPageCount('');
      setDimensions('');
      setTagsInput('');
      setFeatured(false);
      setUploadedFileName('');
    }
  }, [editingItem, isCreateModalOpen]);

  // Load Audit Logs when tab switched to audit
  useEffect(() => {
    if (adminAuth.isAuthenticated && adminTab === 'audit') {
      setLoadingLogs(true);
      fetchAuditLogs().then((logs) => {
        setAuditLogs(logs);
        setLoadingLogs(false);
      });
    }
  }, [adminAuth.isAuthenticated, adminTab, fetchAuditLogs]);

  if (!isAdminModalOpen && !isCreateModalOpen && !editingItem) return null;

  const handleClose = () => {
    setIsAdminModalOpen(false);
    setIsCreateModalOpen(false);
    setEditingItem(null);
  };

  // Step 1: Submit Password
  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordInput.trim()) return;
    setLoading(true);
    setLoginError('');

    const res = await loginAdminStep1(passwordInput);
    setLoading(false);

    if (res.success && res.requires2FA && res.preAuthToken) {
      setPreAuthToken(res.preAuthToken);
      if (res.qrCodeUrl) setQrCodeUrl(res.qrCodeUrl);
      if (res.totpSecretFormatted) setTotpSecret(res.totpSecretFormatted);
      setAuthStep('totp');
      addToast(
        lang === 'ar'
          ? 'تمت التحقق من كلمة المرور. يرجى إدخال رمز التحقق الثنائي (2FA)'
          : 'Password verified. Please enter 2FA verification code.',
        'info'
      );
    } else {
      setLoginError(res.error || (lang === 'ar' ? 'فشل التحقق من كلمة المرور' : 'Password verification failed'));
      setIsLockedOut(Boolean(res.isLockedOut));
    }
  };

  // Step 2: Submit 2FA Code
  const handleTotpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!totpCode.trim()) return;
    setLoading(true);
    setLoginError('');

    const res = await verifyAdmin2FA(preAuthToken, totpCode);
    setLoading(false);

    if (res.success) {
      setAuthStep('password');
      setPasswordInput('');
      setTotpCode('');
      addToast(
        lang === 'ar'
          ? 'مرحباً بك! تم تفعيل لوحة الإدارة بأمان شامل.'
          : 'Welcome! Admin panel activated securely.',
        'success'
      );
    } else {
      setLoginError(res.error || (lang === 'ar' ? 'رمز 2FA غير صحيح' : 'Invalid 2FA code'));
    }
  };

  // Media File Drop/Select Uploader
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadProgress(20);
    setUploadedFileName(file.name);

    const timer = setInterval(() => {
      setUploadProgress((prev) => (prev < 85 ? prev + 15 : prev));
    }, 150);

    const res = await uploadMediaFile(file);
    clearInterval(timer);
    setUploadProgress(100);
    setUploading(false);

    if (res.success && res.fileUrl) {
      setFileUrl(res.fileUrl);
      if (res.fileSize) setFileSize(res.fileSize);
      if (res.format) setFormat(res.format);
      
      // Auto-detect type if relevant
      const ext = file.name.split('.').pop()?.toLowerCase();
      if (ext === 'pdf' || ext === 'epub') setType('book');
      else if (ext === 'mp4' || ext === 'webm') setType('video');
      else if (['png', 'jpg', 'jpeg', 'webp'].includes(ext || '')) {
        setType('image');
        setPreviewImage(res.fileUrl); // Use uploaded image as preview
      }

      addToast(
        lang === 'ar' ? `تم رفع الملف بنجاح (${res.fileSize})` : `File uploaded successfully (${res.fileSize})`,
        'success'
      );
    } else {
      addToast(res.error || (lang === 'ar' ? 'فشل رفع الملف' : 'File upload failed'), 'info');
    }
  };

  const handleAddNewTag = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTagInput.trim()) return;
    const ok = await addSiteTag(newTagInput.trim());
    if (ok) {
      addToast(
        lang === 'ar' ? `تمت إضافة الوسم "${newTagInput.trim()}" بنجاح` : `Tag "${newTagInput.trim()}" added successfully`,
        'success'
      );
      setNewTagInput('');
    }
  };

  const handleDeleteTag = (tagToDelete: string) => {
    setDeleteConfirmTarget({
      type: 'tag',
      idOrTag: tagToDelete,
      title: `#${tagToDelete}`,
    });
  };

  const toggleTagInResourceForm = (tag: string) => {
    const currentTags = parseTagsInput(tagsInput);
    if (currentTags.includes(tag)) {
      const nextTags = currentTags.filter((t) => t !== tag);
      setTagsInput(nextTags.join(', '));
    } else {
      const nextTags = [...currentTags, tag];
      setTagsInput(nextTags.join(', '));
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);

    const tagsArray = parseTagsInput(tagsInput);

    const payload: Partial<ResourceItem> = {
      ...(editingItem ? { id: editingItem.id } : {}),
      title: {
        ar: title || 'مادة بدون عنوان',
        en: title || 'Untitled Resource',
        de: title || 'Unbetitelte Ressource',
      },
      description: {
        ar: description || 'وصف مختصر للمادة.',
        en: description || 'Brief description of resource.',
        de: description || 'Kurze Beschreibung der Ressource.',
      },
      type,
      category,
      authorOrSource: author || 'منصة الموارد العامة',
      fileUrl: fileUrl || '/uploads/sample.pdf',
      previewImage: previewImage || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=1200&q=80',
      fileSize: fileSize || '10 MB',
      format: format || (type === 'book' ? 'PDF' : type === 'video' ? 'MP4' : 'PNG'),
      duration: duration || undefined,
      pageCount: pageCount ? Number(pageCount) : undefined,
      dimensions: dimensions || undefined,
      tags: tagsArray,
      featured,
    };

    const ok = await saveResource(payload);
    setLoading(false);

    if (ok) {
      addToast(t.admin.form.successMsg, 'success');
      handleClose();
    }
  };

  const copySecretKey = () => {
    navigator.clipboard.writeText(totpSecret);
    setSecretCopied(true);
    setTimeout(() => setSecretCopied(false), 2500);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in font-sans overflow-y-auto">
      <div className="relative w-full max-w-3xl lg:max-w-4xl bg-[#FCF9F2] dark:bg-[#181615] text-[#2D2926] dark:text-[#FCF9F2] rounded-2xl sm:rounded-3xl border-2 border-[#2D2926] dark:border-[#FCF9F2] shadow-2xl flex flex-col max-h-[92vh] overflow-hidden">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b editorial-border bg-[#FCF9F2] dark:bg-[#201d1c]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#C5A021]" />
            <div className="flex flex-col">
              <span className="font-bold text-base text-[#2D2926] dark:text-[#FCF9F2] font-serif-editorial italic">
                {lang === 'ar' ? 'بوابة المشرف والأمان المؤسسي (Enterprise Portal)' : 'Waqf Admin & Security Portal'}
              </span>
              <span className="text-[10px] text-amber-600 dark:text-amber-400 font-extrabold tracking-wide">
                {lang === 'ar' ? 'تسجيل مقيد ✦ حماية 2FA TOTP' : 'Zero Public Registration ✦ 2FA TOTP Protected'}
              </span>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 text-[#2D2926] dark:text-[#FCF9F2] hover:text-[#C5A021] border editorial-border rounded-xl cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-1">
          
          {/* STEP 1 & 2: Not Authenticated Login Screens */}
          {!adminAuth.isAuthenticated ? (
            <div className="max-w-md mx-auto space-y-6 text-center py-2">
              
              {/* Zero Registration Notice Badge */}
              <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-start flex items-start gap-3">
                <Lock className="w-5 h-5 text-[#C5A021] shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <h4 className="text-xs font-bold text-[#2D2926] dark:text-[#FCF9F2]">
                    {lang === 'ar' ? 'حماية مشددة: يقتصر الوصول على المشرف الرئيسي' : 'Restricted Access: Authorized Supervisor Only'}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    {lang === 'ar'
                      ? 'تم إلغاء التسجيل العام نهائياً. الدخول محمي بتشفير كلمات المرور والتحقق الثنائي 2FA لحماية البيانات.'
                      : 'Public registration is disabled. Access is protected by encrypted password and 2FA TOTP authentication.'}
                  </p>
                </div>
              </div>

              {/* AUTH STEP 1: PASSWORD ENTER */}
              {authStep === 'password' && (
                <form onSubmit={handlePasswordSubmit} className="space-y-5">
                  <div className="w-14 h-14 mx-auto bg-amber-100 dark:bg-amber-950/80 rounded-2xl flex items-center justify-center text-[#C5A021] shadow-md">
                    <Key className="w-7 h-7" />
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white font-tajawal">
                      {lang === 'ar' ? 'الخطوة 1: أدخل كلمة مرور المشرف' : 'Step 1: Enter Supervisor Passcode'}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {lang === 'ar' ? 'كلمة المرور الافتراضية:' : 'Default passcode:'}{' '}
                      <code className="bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 rounded text-amber-600 font-bold">AdminSecretPass123!</code>
                    </p>
                  </div>

                  <div className="space-y-3">
                    <input
                      type="password"
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder={lang === 'ar' ? 'كلمة السر الخاصة بالمشرف...' : 'Supervisor passcode...'}
                      className="w-full text-center text-sm px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C5A021] font-bold"
                      autoFocus
                    />

                    {loginError && (
                      <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-center justify-center gap-2 text-xs text-rose-600 dark:text-rose-400 font-bold">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{loginError}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={loading || isLockedOut}
                      className="w-full py-3 bg-[#C5A021] hover:bg-[#b08e1b] text-slate-950 font-black text-xs rounded-xl shadow-lg cursor-pointer transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
                      <span>{lang === 'ar' ? 'التحقق والانتقال للتحقق الثنائي 2FA' : 'Verify & Proceed to 2FA'}</span>
                    </button>
                  </div>
                </form>
              )}

              {/* AUTH STEP 2: MANDATORY 2FA TOTP */}
              {authStep === 'totp' && (
                <form onSubmit={handleTotpSubmit} className="space-y-5 animate-fade-in text-start">
                  <div className="text-center space-y-1">
                    <div className="w-12 h-12 mx-auto bg-emerald-100 dark:bg-emerald-950/80 rounded-2xl flex items-center justify-center text-emerald-600 dark:text-emerald-400 shadow-md">
                      <QrCode className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white font-tajawal">
                      {lang === 'ar' ? 'الخطوة 2: رمز التحقق الثنائي المباشر (2FA / TOTP)' : 'Step 2: Two-Factor Authentication (2FA / TOTP)'}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {lang === 'ar'
                        ? 'افتح تطبيق Authenticator (مثل Google Authenticator أو Authy) وادخل الرمز المكون من 6 أرقام.'
                        : 'Open your Authenticator app (e.g. Google Authenticator or Authy) and enter the 6-digit code.'}
                    </p>
                  </div>

                  {/* QR Code display */}
                  {qrCodeUrl && (
                    <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col items-center justify-center gap-3">
                      <img src={qrCodeUrl} alt="2FA QR Code" className="w-36 h-36 border p-1 rounded bg-white" />
                      <div className="w-full flex items-center justify-between gap-2 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs">
                        <span className="font-mono text-[11px] truncate text-slate-700 dark:text-slate-300">
                          {totpSecret}
                        </span>
                        <button
                          type="button"
                          onClick={copySecretKey}
                          className="text-[#C5A021] hover:underline font-bold shrink-0 flex items-center gap-1 cursor-pointer"
                        >
                          {secretCopied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{secretCopied ? (lang === 'ar' ? 'تم النسخ' : 'Copied') : (lang === 'ar' ? 'نسخ المفتاح' : 'Copy Key')}</span>
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="space-y-3">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                      {lang === 'ar' ? 'ادخل الرمز المؤقت المكون من 6 أرقام:' : 'Enter 6-digit verification code:'}
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      value={totpCode}
                      onChange={(e) => setTotpCode(e.target.value)}
                      placeholder="123456"
                      className="w-full text-center tracking-[0.5em] text-lg font-mono px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C5A021] font-bold"
                      autoFocus
                    />

                    {loginError && (
                      <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-center justify-center gap-2 text-xs text-rose-600 dark:text-rose-400 font-bold">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{loginError}</span>
                      </div>
                    )}

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setAuthStep('password');
                          setLoginError('');
                        }}
                        className="py-3 px-4 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl cursor-pointer"
                      >
                        {lang === 'ar' ? 'رجوع' : 'Back'}
                      </button>
                      <button
                        type="submit"
                        disabled={loading}
                        className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-xl shadow-lg cursor-pointer transition-all flex items-center justify-center gap-2"
                      >
                        {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Unlock className="w-4 h-4" />}
                        <span>{lang === 'ar' ? 'تأكيد الرمز وتسجيل الدخول' : 'Verify Code & Login'}</span>
                      </button>
                    </div>
                  </div>
                </form>
              )}

            </div>
          ) : (

            /* STEP 3: Authenticated Admin Interface */
            <div className="space-y-5">
              {/* Top Admin Controls Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4" />
                    {lang === 'ar' ? 'جلسة مشفّرة ومحمية بـ 2FA TOTP' : 'Encrypted Session Protected by 2FA TOTP'}
                  </span>
                </div>

                {/* Navigation Sub-Tabs */}
                <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setAdminTab('resource')}
                    className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all cursor-pointer flex items-center gap-1.5 ${
                      adminTab === 'resource'
                        ? 'bg-[#C5A021] text-slate-950 shadow-sm'
                        : 'text-slate-600 dark:text-slate-300 hover:text-[#C5A021]'
                    }`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{editingItem ? (lang === 'ar' ? 'تعديل البيانات' : 'Edit Item') : (lang === 'ar' ? 'رفع / إضافة مادة' : 'Upload / Add Item')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdminTab('tags')}
                    className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all cursor-pointer flex items-center gap-1.5 ${
                      adminTab === 'tags'
                        ? 'bg-[#C5A021] text-slate-950 shadow-sm'
                        : 'text-slate-600 dark:text-slate-300 hover:text-[#C5A021]'
                    }`}
                  >
                    <Tag className="w-3.5 h-3.5" />
                    <span>{lang === 'ar' ? `الوسوم (${siteTags.length})` : `Tags (${siteTags.length})`}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdminTab('audit')}
                    className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all cursor-pointer flex items-center gap-1.5 ${
                      adminTab === 'audit'
                        ? 'bg-[#C5A021] text-slate-950 shadow-sm'
                        : 'text-slate-600 dark:text-slate-300 hover:text-[#C5A021]'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{lang === 'ar' ? 'سجل الأمان (Audit Log)' : 'Audit Logs'}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={logoutAdmin}
                  className="text-xs text-rose-600 dark:text-rose-400 hover:underline flex items-center gap-1 font-bold cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{t.admin.logout}</span>
                </button>
              </div>

              {/* TAB 1: RESOURCE FORM & FILE UPLOADER */}
              {adminTab === 'resource' && (
                <form onSubmit={handleFormSubmit} className="space-y-5">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white font-tajawal flex items-center gap-2">
                    <FileText className="w-5 h-5 text-[#C5A021]" />
                    <span>{editingItem ? t.admin.editItem : t.admin.addNewItem}</span>
                  </h3>

                  {/* DIRECT MEDIA FILE UPLOADER */}
                  <div className="p-4 bg-amber-500/10 border-2 border-dashed border-[#C5A021] rounded-2xl text-center space-y-3">
                    <div className="flex flex-col items-center justify-center gap-1">
                      <Upload className="w-8 h-8 text-[#C5A021] animate-bounce" />
                      <span className="text-xs font-black text-[#2D2926] dark:text-[#FCF9F2]">
                        {lang === 'ar'
                          ? 'رفع مستند أو فيديو أو صورة مباشرة إلى السيرفر (Cloud Media Storage)'
                          : 'Direct Cloud Media Upload (PDF, Video, Images)'}
                      </span>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {lang === 'ar'
                          ? 'يدعم ملفات PDF, EPUB, MP4, WEBM, PNG, JPG ذات الحجم الكبير حتى 100MB مع تدفق سريع.'
                          : 'Supports PDF, EPUB, MP4, WEBM, PNG, JPG files up to 100MB.'}
                      </p>
                    </div>

                    <div className="flex items-center justify-center">
                      <label className="px-5 py-2.5 bg-[#C5A021] hover:bg-[#b08e1b] text-slate-950 font-black text-xs rounded-xl cursor-pointer shadow-md transition-all flex items-center gap-2">
                        <Upload className="w-4 h-4" />
                        <span>{lang === 'ar' ? 'اختر ملفاً لرفعه من جهازك' : 'Choose File to Upload'}</span>
                        <input
                          type="file"
                          accept=".pdf,.epub,.mp4,.webm,.png,.jpg,.jpeg,.webp"
                          onChange={handleFileUpload}
                          className="hidden"
                        />
                      </label>
                    </div>

                    {uploading && (
                      <div className="space-y-1 max-w-md mx-auto pt-2">
                        <div className="flex justify-between text-[11px] font-bold text-[#2D2926] dark:text-[#FCF9F2]">
                          <span>{lang === 'ar' ? `جاري رفع: ${uploadedFileName}` : `Uploading: ${uploadedFileName}`}</span>
                          <span>{uploadProgress}%</span>
                        </div>
                        <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#C5A021] transition-all duration-300"
                            style={{ width: `${uploadProgress}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Title Input */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      {lang === 'ar' ? 'عنوان المادة *' : 'Resource Title *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder={lang === 'ar' ? 'أدخل عنوان المادة هنا...' : 'Enter resource title...'}
                      className="w-full text-xs px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-[#C5A021] focus:outline-none font-medium"
                    />
                  </div>

                  {/* Description Input */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      {lang === 'ar' ? 'وصف المادة' : 'Resource Description'}
                    </label>
                    <textarea
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder={lang === 'ar' ? 'أدخل وصفاً مختصراً لمحتوى المادة...' : 'Enter a brief description of the resource...'}
                      className="w-full text-xs px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-[#C5A021] focus:outline-none font-medium"
                    />
                  </div>

                  {/* Type & Category */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        {t.admin.form.type}
                      </label>
                      <select
                        value={type}
                        onChange={(e) => setType(e.target.value as ResourceType)}
                        className="w-full text-xs px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-[#C5A021] focus:outline-none font-bold"
                      >
                        <option value="book">{t.types.book}</option>
                        <option value="video">{t.types.video}</option>
                        <option value="image">{t.types.image}</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        {t.admin.form.category}
                      </label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value as ResourceCategory)}
                        className="w-full text-xs px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-[#C5A021] focus:outline-none font-bold"
                      >
                        <option value="islamic">{t.categories.islamic}</option>
                        <option value="scientific">{t.categories.scientific}</option>
                        <option value="empowerment">{t.categories.empowerment}</option>
                        <option value="dua_memorial">{t.categories.dua_memorial}</option>
                        <option value="general">{t.categories.general}</option>
                      </select>
                    </div>
                  </div>

                  {/* Author & Format/Size */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        {t.admin.form.author}
                      </label>
                      <input
                        type="text"
                        value={author}
                        onChange={(e) => setAuthor(e.target.value)}
                        className="w-full text-xs px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-[#C5A021] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        {t.admin.form.fileSize}
                      </label>
                      <input
                        type="text"
                        value={fileSize}
                        onChange={(e) => setFileSize(e.target.value)}
                        className="w-full text-xs px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-[#C5A021] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        {t.admin.form.format}
                      </label>
                      <input
                        type="text"
                        value={format}
                        onChange={(e) => setFormat(e.target.value)}
                        className="w-full text-xs px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-[#C5A021] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* File & Preview Image URLs */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        {t.admin.form.fileUrl}
                      </label>
                      <input
                        type="text"
                        value={fileUrl}
                        onChange={(e) => setFileUrl(e.target.value)}
                        placeholder={lang === 'ar' ? 'رابط الملف أو المسار...' : 'File URL or path...'}
                        className="w-full text-xs px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-[#C5A021] focus:outline-none font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        {t.admin.form.previewImage}
                      </label>
                      <input
                        type="text"
                        value={previewImage}
                        onChange={(e) => setPreviewImage(e.target.value)}
                        placeholder="https://..."
                        className="w-full text-xs px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-[#C5A021] focus:outline-none font-mono"
                      />
                    </div>
                  </div>

                  {/* Tags & Featured */}
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        {t.admin.form.tags} {lang === 'ar' ? '(مفصولة بفواصل)' : '(comma separated)'}
                      </label>
                      <input
                        type="text"
                        value={tagsInput}
                        onChange={(e) => setTagsInput(e.target.value)}
                        placeholder={lang === 'ar' ? 'ادخل الوسوم...' : 'Enter tags...'}
                        className="w-full text-xs px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-[#C5A021] focus:outline-none"
                      />

                      {/* Site Tags Chip Toggles */}
                      {siteTags.length > 0 && (
                        <div className="mt-2.5 space-y-1">
                          <span className="text-[11px] text-slate-500 font-bold block">
                            {lang === 'ar' ? 'انقر لإضافة وسم من وسوم الموقع المتاحة:' : 'Click to add an existing site tag:'}
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {siteTags.map((tag) => {
                              const active = parseTagsInput(tagsInput).includes(tag);
                              return (
                                <button
                                  key={tag}
                                  type="button"
                                  onClick={() => toggleTagInResourceForm(tag)}
                                  className={`px-2 py-0.5 text-[11px] font-bold rounded cursor-pointer transition-all ${
                                    active
                                      ? 'bg-[#C5A021] text-slate-950 font-black'
                                      : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-[#C5A021]/30'
                                  }`}
                                >
                                  {active ? '✓ ' : '+ '}#{tag}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="checkbox"
                        id="featuredCheckbox"
                        checked={featured}
                        onChange={(e) => setFeatured(e.target.checked)}
                        className="w-4 h-4 text-[#C5A021] rounded focus:ring-[#C5A021] border-slate-300"
                      />
                      <label htmlFor="featuredCheckbox" className="text-xs font-bold text-slate-800 dark:text-slate-200 cursor-pointer">
                        {t.admin.form.featured}
                      </label>
                    </div>
                  </div>

                  {/* Form Buttons */}
                  <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={handleClose}
                      className="px-5 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold hover:bg-slate-200 cursor-pointer"
                    >
                      {t.admin.form.cancelBtn}
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="px-6 py-2.5 bg-[#C5A021] hover:bg-[#b08e1b] text-slate-950 rounded-xl text-xs font-black shadow-lg cursor-pointer flex items-center gap-2"
                    >
                      <Save className="w-4 h-4" />
                      <span>{t.admin.form.saveBtn}</span>
                    </button>
                  </div>

                </form>
              )}

              {/* TAB 2: SITE TAGS MANAGEMENT */}
              {adminTab === 'tags' && (
                <div className="space-y-6 py-2 animate-fade-in">
                  <div className="space-y-2">
                    <h4 className="text-sm font-bold text-[#2D2926] dark:text-[#FCF9F2] flex items-center gap-2">
                      <Tag className="w-4 h-4 text-[#C5A021]" />
                      <span>{lang === 'ar' ? 'إدارة وسوم الموقع المعرفية' : 'Manage Site Tags'}</span>
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {lang === 'ar'
                        ? 'إضافة وتنسيق وحذف وسوم التصنيف العالمية المعتمدة في المنصة.'
                        : 'Add, organize, and delete platform classification tags.'}
                    </p>
                  </div>

                  <form onSubmit={handleAddNewTag} className="flex gap-2">
                    <input
                      type="text"
                      value={newTagInput}
                      onChange={(e) => setNewTagInput(e.target.value)}
                      placeholder={lang === 'ar' ? 'اسم الوسم الجديد...' : 'New tag name...'}
                      className="flex-1 text-xs px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-[#C5A021] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2.5 bg-[#C5A021] hover:bg-[#b08e1b] text-slate-950 font-bold text-xs rounded-xl cursor-pointer transition-all flex items-center gap-1.5"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{lang === 'ar' ? 'إضافة وسم' : 'Add Tag'}</span>
                    </button>
                  </form>

                  <div className="space-y-2 pt-2">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      {lang === 'ar' ? `وسوم الموقع المعتمدة حالياً (${siteTags.length}):` : `Currently active site tags (${siteTags.length}):`}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {siteTags.map((tag) => (
                        <div
                          key={tag}
                          className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#C5A021]/15 text-[#2D2926] dark:text-[#FCF9F2] border border-[#C5A021]/50 text-xs font-bold rounded-lg"
                        >
                          <span>#{tag}</span>
                          <button
                            type="button"
                            onClick={() => handleDeleteTag(tag)}
                            className="text-rose-600 hover:text-rose-800 dark:text-rose-400 cursor-pointer transition-all"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: SECURITY AUDIT LOGS */}
              {adminTab === 'audit' && (
                <div className="space-y-4 py-2 animate-fade-in">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-[#2D2926] dark:text-[#FCF9F2] flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-[#C5A021]" />
                        <span>{lang === 'ar' ? 'سجل الأحداث الأمنية المباشر (Security Audit Logs)' : 'Live Security Audit Logs'}</span>
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {lang === 'ar'
                          ? 'سجل مشفر يوثق عمليات محاولات الدخول، التحقق الثنائي، رفع الملفات، والتعديلات.'
                          : 'Encrypted log documenting login attempts, 2FA verifications, file uploads, and changes.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setLoadingLogs(true);
                        fetchAuditLogs().then((logs) => {
                          setAuditLogs(logs);
                          setLoadingLogs(false);
                        });
                      }}
                      className="p-2 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-700 dark:text-slate-300 hover:text-[#C5A021] cursor-pointer"
                      title={lang === 'ar' ? 'تحديث السجل' : 'Refresh Log'}
                    >
                      <RefreshCw className={`w-4 h-4 ${loadingLogs ? 'animate-spin' : ''}`} />
                    </button>
                  </div>

                  {auditLogs.length === 0 ? (
                    <div className="p-8 text-center border border-dashed editorial-border text-xs text-slate-500">
                      {lang === 'ar' ? 'لا توجد أحداث أمنية مسجلة حديثاً.' : 'No security events recorded recently.'}
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-80 overflow-y-auto">
                      {auditLogs.map((log) => (
                        <div
                          key={log.id}
                          className="p-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs space-y-1 font-mono"
                        >
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-bold text-[#C5A021]">{log.eventType}</span>
                            <span className="text-slate-400">{new Date(log.timestamp).toLocaleString(lang === 'ar' ? 'ar-SA' : 'en-US')}</span>
                          </div>
                          <p className="text-slate-800 dark:text-slate-200 text-start font-sans font-bold">
                            {log.details}
                          </p>
                          <div className="text-[10px] text-slate-400 flex justify-between">
                            <span>IP: {log.ip}</span>
                            <span className="truncate max-w-[200px]">{log.userAgent}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

            </div>
          )}

        </div>

      </div>
    </div>
  );
};
