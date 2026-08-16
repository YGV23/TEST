import React, { useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { HomePage } from './pages/HomePage';
import { AllResourcesPage } from './pages/AllResourcesPage';
import { VideosPage } from './pages/VideosPage';
import { BooksPage } from './pages/BooksPage';
import { GalleryPage } from './pages/GalleryPage';
import { AboutPage } from './pages/AboutPage';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Sidebar } from './components/Sidebar';
import { VideoPlayerModal } from './components/VideoPlayerModal';
import { PdfViewerModal } from './components/PdfViewerModal';
import { ImageLightboxModal } from './components/ImageLightboxModal';
import { AdminModal } from './components/AdminModal';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { Sparkles } from 'lucide-react';

const MainLayout: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    toasts,
    searchQuery,
    setSearchQuery,
    isAdminModalOpen,
    isCreateModalOpen,
    editingItem,
    activeVideoItem,
    activeBookItem,
    activeImageItem,
    deleteConfirmTarget,
    setIsAdminModalOpen,
    setActiveVideoItem,
    setActiveBookItem,
    setActiveImageItem
  } = useApp();

  // Lock background scroll when any modal is open
  const isAnyModalOpen = Boolean(
    isAdminModalOpen ||
    isCreateModalOpen ||
    editingItem ||
    activeVideoItem ||
    activeBookItem ||
    activeImageItem ||
    deleteConfirmTarget
  );

  useEffect(() => {
    if (isAnyModalOpen) {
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
  }, [isAnyModalOpen]);

  // Scroll to top on active tab navigation
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab]);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore shortcut triggers inside text inputs or textareas unless pressing Esc or Ctrl+K
      const targetTag = (e.target as HTMLElement)?.tagName?.toLowerCase();
      const isInput = targetTag === 'input' || targetTag === 'textarea';

      // Ctrl + K or Cmd + K or '/' key to focus search
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const searchInput =
          document.getElementById('main-hero-search') ||
          document.getElementById('desktop-header-search') ||
          document.getElementById('mobile-header-search');
        searchInput?.focus();
        return;
      }

      if (e.key === '/' && !isInput) {
        e.preventDefault();
        const searchInput =
          document.getElementById('main-hero-search') ||
          document.getElementById('desktop-header-search') ||
          document.getElementById('mobile-header-search');
        searchInput?.focus();
        return;
      }

      // Escape key to close modals or clear search
      if (e.key === 'Escape') {
        setActiveVideoItem(null);
        setActiveBookItem(null);
        setActiveImageItem(null);
        setIsAdminModalOpen(false);
        if (searchQuery) setSearchQuery('');
        return;
      }

      // Alt Shortcuts (Alt + H, Alt + M, Alt + B, Alt + V, Alt + G, Alt + A)
      if (e.altKey && !e.ctrlKey && !e.metaKey) {
        const key = e.key.toLowerCase();
        if (key === 'h' || key === 'ا') {
          e.preventDefault();
          setActiveTab('home');
        } else if (key === 'm' || key === 'م') {
          e.preventDefault();
          setActiveTab('all');
        } else if (key === 'b' || key === 'ك') {
          e.preventDefault();
          setActiveTab('books');
        } else if (key === 'v' || key === 'ف') {
          e.preventDefault();
          setActiveTab('videos');
        } else if (key === 'g' || key === 'ص') {
          e.preventDefault();
          setActiveTab('gallery');
        } else if (key === 'a' || key === 'ش') {
          e.preventDefault();
          setIsAdminModalOpen(true);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    searchQuery,
    setActiveBookItem,
    setActiveImageItem,
    setActiveTab,
    setActiveVideoItem,
    setIsAdminModalOpen,
    setSearchQuery
  ]);

  const renderTab = () => {
    switch (activeTab) {
      case 'home':
        return <HomePage />;
      case 'all':
        return <AllResourcesPage />;
      case 'videos':
        return <VideosPage />;
      case 'books':
        return <BooksPage />;
      case 'gallery':
        return <GalleryPage />;
      case 'about':
        return <AboutPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip flex bg-[#FCF9F2] dark:bg-[#181615] text-[#2D2926] dark:text-[#FCF9F2] font-sans transition-colors duration-200">
      
      {/* Toast Notification Container */}
      <div className="fixed bottom-5 start-5 z-50 flex flex-col gap-2 max-w-sm pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto px-4 py-3 bg-[#2D2926] text-[#FCF9F2] dark:bg-[#282422] dark:text-[#FCF9F2] border border-[#C5A021] shadow-xl text-xs font-bold flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-[#C5A021] shrink-0" />
            <span>{toast.text}</span>
          </div>
        ))}
      </div>

      {/* Desktop Persistent Sidebar (Large Screens and Desktops) */}
      <Sidebar />

      {/* Main App Content Container */}
      <div className="flex-1 flex flex-col lg:ms-64 xl:ms-72 min-w-0 min-h-screen justify-between">
        <Header />

        <main className="flex-1">
          {renderTab()}
        </main>

        <Footer />
      </div>

      {/* Interactive Modals */}
      <VideoPlayerModal />
      <PdfViewerModal />
      <ImageLightboxModal />
      <AdminModal />
      <DeleteConfirmModal />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}
