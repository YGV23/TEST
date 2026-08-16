import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { ResourceItem, Language, Theme, PlatformStats, AdminAuth, ResourceCategory, ResourceType, AuditLog } from '../types';
import { translations } from '../i18n/translations';

interface ToastMessage {
  id: string;
  text: string;
  type?: 'info' | 'success' | 'gold';
}

interface AppContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  t: typeof translations.ar;
  resources: ResourceItem[];
  siteTags: string[];
  stats: PlatformStats;
  wsConnected: boolean;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategory: ResourceCategory | 'all';
  setSelectedCategory: (cat: ResourceCategory | 'all') => void;
  selectedType: ResourceType | 'all';
  setSelectedType: (type: ResourceType | 'all') => void;
  
  // Modals
  activeVideoItem: ResourceItem | null;
  setActiveVideoItem: (item: ResourceItem | null) => void;
  activeBookItem: ResourceItem | null;
  setActiveBookItem: (item: ResourceItem | null) => void;
  activeImageItem: ResourceItem | null;
  setActiveImageItem: (item: ResourceItem | null) => void;
  deleteConfirmTarget: { type: 'resource' | 'tag'; idOrTag: string; title: string } | null;
  setDeleteConfirmTarget: (target: { type: 'resource' | 'tag'; idOrTag: string; title: string } | null) => void;
  
  // Admin & Security
  adminAuth: AdminAuth;
  loginAdminStep1: (password: string) => Promise<{
    success: boolean;
    requires2FA?: boolean;
    preAuthToken?: string;
    qrCodeUrl?: string;
    totpSecretFormatted?: string;
    error?: string;
    isLockedOut?: boolean;
  }>;
  verifyAdmin2FA: (preAuthToken: string, totpCode: string) => Promise<{ success: boolean; error?: string }>;
  loginAdmin: (passcode: string) => Promise<boolean>;
  logoutAdmin: () => void;
  uploadMediaFile: (file: File) => Promise<{
    success: boolean;
    fileUrl?: string;
    fileSize?: string;
    format?: string;
    originalName?: string;
    error?: string;
  }>;
  fetchAuditLogs: () => Promise<AuditLog[]>;

  isAdminModalOpen: boolean;
  setIsAdminModalOpen: (open: boolean) => void;
  editingItem: ResourceItem | null;
  setEditingItem: (item: ResourceItem | null) => void;
  isCreateModalOpen: boolean;
  setIsCreateModalOpen: (open: boolean) => void;
  
  // Tag Management Actions
  addSiteTag: (tag: string) => Promise<boolean>;
  deleteSiteTag: (tag: string) => Promise<boolean>;

  // Actions
  saveResource: (data: Partial<ResourceItem>) => Promise<boolean>;
  deleteResource: (id: string) => Promise<boolean>;
  handleDownload: (item: ResourceItem) => void;
  handleViewItem: (item: ResourceItem) => void;
  toasts: ToastMessage[];
  addToast: (text: string, type?: 'info' | 'success' | 'gold') => void;
}

const defaultStats: PlatformStats = {
  totalResources: 0,
  totalDownloads: 0,
  totalViews: 0,
  activeViewers: 1,
  resourcesByType: { video: 0, book: 0, image: 0 },
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>('ar');
  const [theme, setThemeState] = useState<Theme>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('app-theme');
      if (saved === 'dark' || saved === 'light') return saved as Theme;
    }
    return 'light';
  });
  const [resources, setResources] = useState<ResourceItem[]>([]);
  const [siteTags, setSiteTags] = useState<string[]>([]);
  const [stats, setStats] = useState<PlatformStats>(defaultStats);
  const [wsConnected, setWsConnected] = useState<boolean>(false);
  
  const [activeTab, setActiveTabState] = useState<string>('home');

  const setActiveTab = useCallback((tab: string) => {
    setActiveTabState(tab);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<ResourceCategory | 'all'>('all');
  const [selectedType, setSelectedType] = useState<ResourceType | 'all'>('all');

  // Modals
  const [activeVideoItem, setActiveVideoItem] = useState<ResourceItem | null>(null);
  const [activeBookItem, setActiveBookItem] = useState<ResourceItem | null>(null);
  const [activeImageItem, setActiveImageItem] = useState<ResourceItem | null>(null);
  const [deleteConfirmTarget, setDeleteConfirmTarget] = useState<{ type: 'resource' | 'tag'; idOrTag: string; title: string } | null>(null);

  // Admin & Security
  const [adminAuth, setAdminAuth] = useState<AdminAuth>(() => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('admin_sec_token');
      if (token) return { isAuthenticated: true, token };
    }
    return { isAuthenticated: false };
  });

  const [isAdminModalOpen, setIsAdminModalOpen] = useState<boolean>(false);
  const [editingItem, setEditingItem] = useState<ResourceItem | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback((text: string, type: 'info' | 'success' | 'gold' = 'gold') => {
    setToasts((prev) => {
      if (prev.some((t) => t.text === text)) {
        return prev;
      }
      const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
      setTimeout(() => {
        setToasts((p) => p.filter((t) => t.id !== id));
      }, 4000);
      return [...prev, { id, text, type }];
    });
  }, []);

  // Check server auth status on load
  useEffect(() => {
    const headers: Record<string, string> = {};
    if (adminAuth.token) {
      headers['Authorization'] = `Bearer ${adminAuth.token}`;
    }
    fetch('/api/admin/status', { headers })
      .then((res) => res.json())
      .then((data) => {
        if (data.isAuthenticated) {
          setAdminAuth((prev) => ({ ...prev, isAuthenticated: true }));
        } else {
          setAdminAuth({ isAuthenticated: false });
          if (typeof window !== 'undefined') {
            localStorage.removeItem('admin_sec_token');
          }
        }
      })
      .catch(() => {});
  }, [adminAuth.token]);

  // Language management
  const setLang = (newLang: Language) => {
    setLangState(newLang);
  };

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  // Theme management
  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    if (typeof window !== 'undefined') {
      localStorage.setItem('app-theme', newTheme);
    }
  };

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const t = translations[lang];

  // Fetch initial REST data
  const fetchResources = useCallback(async () => {
    try {
      const res = await fetch('/api/resources');
      if (res.ok) {
        const data = await res.json();
        setResources(data.resources || []);
        if (Array.isArray(data.siteTags)) setSiteTags(data.siteTags);
        if (data.stats) setStats(data.stats);
      }
    } catch (err) {
      console.error('Failed to fetch resources:', err);
    }
  }, []);

  useEffect(() => {
    fetchResources();
  }, [fetchResources]);

  // Realtime WebSocket Connection
  useEffect(() => {
    let ws: WebSocket | null = null;
    let reconnectTimeout: any = null;
    let pollInterval: any = null;
    let isDisposed = false;

    const connectWS = () => {
      if (isDisposed) return;

      try {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const wsUrl = `${protocol}//${window.location.host}/api/ws`;

        ws = new WebSocket(wsUrl);

        ws.onopen = () => {
          if (!isDisposed) setWsConnected(true);
        };

        ws.onmessage = (event) => {
          if (isDisposed) return;
          try {
            const data = JSON.parse(event.data);
            
            if (data.type === 'INITIAL_SYNC') {
              if (data.payload.resources) setResources(data.payload.resources);
              if (Array.isArray(data.payload.siteTags)) setSiteTags(data.payload.siteTags);
              if (data.payload.stats) setStats(data.payload.stats);
            } else if (data.type === 'RESOURCE_ADDED') {
              setResources((prev) => [data.payload, ...prev.filter((r) => r.id !== data.payload.id)]);
              addToast(translations[lang].toast.newItemAdded, 'gold');
            } else if (data.type === 'RESOURCE_UPDATED') {
              setResources((prev) => prev.map((r) => (r.id === data.payload.id ? data.payload : r)));
            } else if (data.type === 'RESOURCE_DELETED') {
              setResources((prev) => prev.filter((r) => r.id !== data.payload.id));
            } else if (data.type === 'TAG_ADDED') {
              if (data.payload?.tag) {
                setSiteTags((prev) => Array.from(new Set([...prev, data.payload.tag])));
              }
            } else if (data.type === 'TAG_DELETED') {
              if (data.payload?.tag) {
                setSiteTags((prev) => prev.filter((t) => t !== data.payload.tag));
              }
              if (data.payload?.resources) {
                setResources(data.payload.resources);
              }
            } else if (data.type === 'DOWNLOAD_INCREMENTED') {
              const { id, downloadsCount } = data.payload;
              setResources((prev) =>
                prev.map((r) => (r.id === id ? { ...r, downloadsCount } : r))
              );
              setStats((prev) => ({ ...prev, totalDownloads: prev.totalDownloads + 1 }));
            } else if (data.type === 'VIEWER_COUNT') {
              setStats((prev) => ({
                ...prev,
                activeViewers: data.payload.activeViewers || prev.activeViewers,
              }));
            }
          } catch {
            // Silence JSON parse
          }
        };

        ws.onclose = () => {
          if (!isDisposed) {
            setWsConnected(false);
            reconnectTimeout = setTimeout(connectWS, 5000);
          }
        };

        ws.onerror = () => {
          if (!isDisposed) {
            setWsConnected(false);
            try {
              ws?.close();
            } catch {
              // Ignore
            }
          }
        };
      } catch {
        if (!isDisposed) {
          setWsConnected(false);
          reconnectTimeout = setTimeout(connectWS, 5000);
        }
      }
    };

    connectWS();

    pollInterval = setInterval(() => {
      fetchResources();
    }, 10000);

    return () => {
      isDisposed = true;
      if (reconnectTimeout) clearTimeout(reconnectTimeout);
      if (pollInterval) clearInterval(pollInterval);
      if (ws) {
        ws.onclose = null;
        try {
          ws.close();
        } catch {
          // Ignore
        }
      }
    };
  }, [addToast, fetchResources, lang]);

  // Step 1: Login Password Check
  const loginAdminStep1 = async (password: string) => {
    try {
      const res = await fetch('/api/admin/login-step1', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        return {
          success: true,
          requires2FA: true,
          preAuthToken: data.preAuthToken,
          qrCodeUrl: data.qrCodeUrl,
          totpSecretFormatted: data.totpSecretFormatted,
        };
      }
      return {
        success: false,
        error: data.error || 'فشل التحقق من كلمة المرور',
        isLockedOut: data.isLockedOut,
      };
    } catch (err: any) {
      return { success: false, error: err.message || 'خطأ في الاتصال بالسيرفر' };
    }
  };

  // Step 2: 2FA TOTP Verification
  const verifyAdmin2FA = async (preAuthToken: string, totpCode: string) => {
    try {
      const res = await fetch('/api/admin/verify-2fa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ preAuthToken, totpCode }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setAdminAuth({ isAuthenticated: true, token: data.token });
        if (typeof window !== 'undefined' && data.token) {
          localStorage.setItem('admin_sec_token', data.token);
        }
        return { success: true };
      }
      return { success: false, error: data.error || 'رمز التحقق الثنائي غير صحيح' };
    } catch (err: any) {
      return { success: false, error: err.message || 'خطأ في الاتصال بالشبكة' };
    }
  };

  // Legacy/Direct Passcode Login Wrapper
  const loginAdmin = async (passcode: string): Promise<boolean> => {
    const step1 = await loginAdminStep1(passcode);
    if (step1.success && step1.preAuthToken) {
      // Prompt requires 2FA step; save preAuthToken state in adminAuth
      setAdminAuth({
        isAuthenticated: false,
        preAuthToken: step1.preAuthToken,
        qrCodeUrl: step1.qrCodeUrl,
        totpSecret: step1.totpSecretFormatted,
      });
      return true;
    }
    return false;
  };

  const logoutAdmin = () => {
    fetch('/api/admin/logout', { method: 'POST' }).catch(() => {});
    setAdminAuth({ isAuthenticated: false });
    if (typeof window !== 'undefined') {
      localStorage.removeItem('admin_sec_token');
    }
  };

  // Media File Upload Handler
  const uploadMediaFile = async (file: File) => {
    if (!adminAuth.isAuthenticated) {
      return { success: false, error: lang === 'ar' ? 'يتطلب تسجيل دخول المشرف أولاً' : 'Admin authorization required' };
    }

    const formData = new FormData();
    formData.append('file', file);

    try {
      const headers: Record<string, string> = {};
      if (adminAuth.token) {
        headers['Authorization'] = `Bearer ${adminAuth.token}`;
      }

      const res = await fetch('/api/upload', {
        method: 'POST',
        headers,
        body: formData,
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        return {
          success: true,
          fileUrl: data.fileUrl,
          fileSize: data.fileSize,
          format: data.format,
          originalName: data.originalName,
        };
      }

      if (res.status === 401 || res.status === 403) {
        logoutAdmin();
        return { success: false, error: lang === 'ar' ? 'انتهت جلسة المشرف، يرجى إعادة تسجيل الدخول' : 'Admin session expired' };
      }

      return { success: false, error: data.error || (lang === 'ar' ? 'فشل رفع الملف' : 'File upload failed') };
    } catch (err: any) {
      return { success: false, error: err.message || (lang === 'ar' ? 'حدث خطأ أثناء الرفع' : 'Upload failed') };
    }
  };

  // Fetch Security Audit Logs
  const fetchAuditLogs = async (): Promise<AuditLog[]> => {
    if (!adminAuth.isAuthenticated) return [];
    try {
      const headers: Record<string, string> = {};
      if (adminAuth.token) headers['Authorization'] = `Bearer ${adminAuth.token}`;

      const res = await fetch('/api/admin/audit-logs', { headers });
      if (res.ok) {
        const data = await res.json();
        return data.logs || [];
      }
    } catch (err) {
      console.error('Failed to fetch audit logs:', err);
    }
    return [];
  };

  // Add Tag to Site
  const addSiteTag = async (tag: string): Promise<boolean> => {
    if (!adminAuth.isAuthenticated) return false;
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (adminAuth.token) headers['Authorization'] = `Bearer ${adminAuth.token}`;

      const res = await fetch('/api/tags', {
        method: 'POST',
        headers,
        body: JSON.stringify({ tag }),
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.tags)) setSiteTags(data.tags);
        return true;
      }
    } catch (err) {
      console.error('Failed to add site tag:', err);
    }
    return false;
  };

  // Delete Tag from Site
  const deleteSiteTag = async (tag: string): Promise<boolean> => {
    if (!adminAuth.isAuthenticated) return false;
    try {
      const headers: Record<string, string> = {};
      if (adminAuth.token) headers['Authorization'] = `Bearer ${adminAuth.token}`;

      const res = await fetch(`/api/tags/${encodeURIComponent(tag)}`, {
        method: 'DELETE',
        headers,
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.tags)) setSiteTags(data.tags);
        if (Array.isArray(data.resources)) setResources(data.resources);
        return true;
      }
    } catch (err) {
      console.error('Failed to delete site tag:', err);
    }
    return false;
  };

  // Add / Edit Resource
  const saveResource = async (data: Partial<ResourceItem>): Promise<boolean> => {
    if (!adminAuth.isAuthenticated) {
      addToast(lang === 'ar' ? 'يتطلب صلاحيات المشرف لتطبيق الحفظ' : 'Admin authorization required', 'info');
      return false;
    }

    const isEdit = Boolean(data.id);
    const url = isEdit ? `/api/resources/${data.id}` : '/api/resources';
    const method = isEdit ? 'PUT' : 'POST';

    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (adminAuth.token) headers['Authorization'] = `Bearer ${adminAuth.token}`;

      const res = await fetch(url, {
        method,
        headers,
        body: JSON.stringify(data),
      });

      const resData = await res.json().catch(() => ({}));

      if (res.ok && resData.success && resData.item) {
        const newItem = resData.item;
        setResources((prev) => {
          const exists = prev.some((r) => r.id === newItem.id);
          if (exists) {
            return prev.map((r) => (r.id === newItem.id ? newItem : r));
          }
          return [newItem, ...prev];
        });

        setIsCreateModalOpen(false);
        setEditingItem(null);
        return true;
      } else {
        if (res.status === 401 || res.status === 403) {
          addToast(lang === 'ar' ? 'جلسة المشرف غير صالحة، يرجى إعادة تسجيل الدخول' : 'Admin session invalid, please login again.', 'info');
          logoutAdmin();
        } else {
          addToast(resData.error || (lang === 'ar' ? 'فشل حفظ المادة' : 'Failed to save resource'), 'info');
        }
      }
    } catch (err: any) {
      console.error('Failed to save resource:', err);
      addToast(err.message || (lang === 'ar' ? 'حدث خطأ أثناء حفظ المادة' : 'Error saving resource'), 'info');
    }
    return false;
  };

  // Delete Resource
  const deleteResource = async (id: string): Promise<boolean> => {
    if (!adminAuth.isAuthenticated) return false;

    try {
      const headers: Record<string, string> = {};
      if (adminAuth.token) headers['Authorization'] = `Bearer ${adminAuth.token}`;

      const res = await fetch(`/api/resources/${id}`, {
        method: 'DELETE',
        headers,
      });

      if (res.ok) {
        return true;
      }
    } catch (err) {
      console.error('Failed to delete resource:', err);
    }
    return false;
  };

  // Download Trigger
  const handleDownload = async (item: ResourceItem) => {
    addToast(t.toast.downloadStarted, 'info');

    try {
      const downloadApiUrl = `/api/resources/${item.id}/download-file`;
      const response = await fetch(downloadApiUrl);

      if (!response.ok) {
        throw new Error(`Server returned status ${response.status}`);
      }

      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('text/html')) {
        // Fallback if HTML page returned unexpectedly
        window.open(item.fileUrl, '_blank');
        return;
      }

      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);

      let ext = item.type === 'book' ? 'pdf' : item.type === 'video' ? 'mp4' : 'png';
      if (item.format?.toLowerCase().includes('epub')) ext = 'epub';

      try {
        const cleanUrl = item.fileUrl.split('?')[0].split('#')[0];
        const parts = cleanUrl.split('.');
        if (parts.length > 1) {
          const possibleExt = parts.pop()?.toLowerCase();
          if (possibleExt && ['pdf', 'epub', 'mp4', 'webm', 'png', 'jpg', 'jpeg', 'webp'].includes(possibleExt)) {
            ext = possibleExt;
          }
        }
      } catch {}

      const title = item.title[lang] || item.title.ar || 'waqf_resource';
      const cleanTitle = title.replace(/[/\\?%*:|"<>]/g, '_').replace(/\s+/g, '_').trim();
      const filename = `${cleanTitle}.${ext}`;

      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
    } catch (err) {
      console.error('Download fetch error:', err);
      // Fallback direct window download
      const link = document.createElement('a');
      link.href = item.fileUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  // View Item
  const handleViewItem = (item: ResourceItem) => {
    fetch(`/api/resources/${item.id}/view`, { method: 'POST' }).catch(() => {});

    if (item.type === 'video') {
      setActiveVideoItem(item);
    } else if (item.type === 'book') {
      setActiveBookItem(item);
    } else if (item.type === 'image') {
      setActiveImageItem(item);
    }
  };

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        theme,
        setTheme,
        t,
        resources,
        siteTags,
        stats,
        wsConnected,
        activeTab,
        setActiveTab,
        searchQuery,
        setSearchQuery,
        selectedCategory,
        setSelectedCategory,
        selectedType,
        setSelectedType,
        activeVideoItem,
        setActiveVideoItem,
        activeBookItem,
        setActiveBookItem,
        activeImageItem,
        setActiveImageItem,
        deleteConfirmTarget,
        setDeleteConfirmTarget,
        adminAuth,
        loginAdminStep1,
        verifyAdmin2FA,
        loginAdmin,
        logoutAdmin,
        uploadMediaFile,
        fetchAuditLogs,
        isAdminModalOpen,
        setIsAdminModalOpen,
        editingItem,
        setEditingItem,
        isCreateModalOpen,
        setIsCreateModalOpen,
        addSiteTag,
        deleteSiteTag,
        saveResource,
        deleteResource,
        handleDownload,
        handleViewItem,
        toasts,
        addToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
