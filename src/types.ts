export type ResourceType = 'video' | 'book' | 'image';

export type ResourceCategory =
  | 'islamic'
  | 'scientific'
  | 'empowerment'
  | 'dua_memorial'
  | 'general';

export interface ResourceItem {
  id: string;
  title: {
    ar: string;
    en: string;
    de?: string;
  };
  description: {
    ar: string;
    en: string;
    de?: string;
  };
  type: ResourceType;
  category: ResourceCategory;
  authorOrSource: string;
  fileUrl: string;
  previewImage: string;
  fileSize: string;
  format: string; // e.g. "PDF", "MP4 1080p", "PNG 4K", "EPUB"
  downloadsCount: number;
  viewsCount: number;
  featured: boolean;
  createdAt: string;
  tags: string[];
  // Specific properties
  duration?: string; // for video e.g. "14:20"
  pageCount?: number; // for book e.g. 248
  dimensions?: string; // for image e.g. "3840x2160"
}

export type Language = 'ar' | 'en' | 'de';
export type Theme = 'light' | 'dark';

export interface PlatformStats {
  totalResources: number;
  totalDownloads: number;
  totalViews: number;
  activeViewers: number;
  resourcesByType: {
    video: number;
    book: number;
    image: number;
  };
}

export interface RealtimeEvent {
  type:
    | 'RESOURCE_ADDED'
    | 'RESOURCE_UPDATED'
    | 'RESOURCE_DELETED'
    | 'DOWNLOAD_INCREMENTED'
    | 'VIEWER_COUNT'
    | 'TAG_ADDED'
    | 'TAG_DELETED'
    | 'INITIAL_SYNC';
  payload: any;
  timestamp: string;
}

export interface AdminAuth {
  isAuthenticated: boolean;
  token?: string;
  preAuthToken?: string;
  qrCodeUrl?: string;
  totpSecret?: string;
  isLockedOut?: boolean;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  eventType: string;
  ip: string;
  userAgent: string;
  details: string;
}
