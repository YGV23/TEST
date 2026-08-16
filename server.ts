import express from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import cookieParser from 'cookie-parser';
import multer from 'multer';
import speakeasy from 'speakeasy';
import QRCode from 'qrcode';
import bcrypt from 'bcryptjs';
import { WebSocketServer, WebSocket } from 'ws';
import { createServer as createViteServer } from 'vite';
import { INITIAL_RESOURCES } from './src/data/initialData.js';
import { ResourceItem, RealtimeEvent } from './src/types.js';

const PORT = 3000;
const DATA_DIR = path.join(process.cwd(), 'data');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const DB_FILE = path.join(DATA_DIR, 'resources_db.json');
const TAGS_FILE = path.join(DATA_DIR, 'site_tags.json');
const ADMIN_CONFIG_FILE = path.join(DATA_DIR, 'admin_config.json');
const AUDIT_LOGS_FILE = path.join(DATA_DIR, 'audit_logs.json');

// Ensure data and uploads folders exist
[DATA_DIR, UPLOADS_DIR].forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Helper for atomic file operations
function atomicWriteFileSync(filePath: string, content: string) {
  const tmpPath = `${filePath}.${Date.now()}.${Math.random().toString(36).substring(2, 6)}.tmp`;
  try {
    fs.writeFileSync(tmpPath, content, 'utf-8');
    fs.renameSync(tmpPath, filePath);
  } catch (err) {
    if (fs.existsSync(tmpPath)) {
      try { fs.unlinkSync(tmpPath); } catch {}
    }
    console.error(`Failed atomic write to ${filePath}:`, err);
  }
}

// Memory database initialized from file or initialData
let resources: ResourceItem[] = [];
if (fs.existsSync(DB_FILE)) {
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const loaded = JSON.parse(raw);
    if (Array.isArray(loaded)) {
      resources = loaded;
    } else {
      resources = [...INITIAL_RESOURCES];
      atomicWriteFileSync(DB_FILE, JSON.stringify(resources, null, 2));
    }
  } catch {
    resources = [...INITIAL_RESOURCES];
  }
} else {
  resources = [...INITIAL_RESOURCES];
  atomicWriteFileSync(DB_FILE, JSON.stringify(resources, null, 2));
}

let siteTags: string[] = [];
if (fs.existsSync(TAGS_FILE)) {
  try {
    const raw = fs.readFileSync(TAGS_FILE, 'utf-8');
    const loaded = JSON.parse(raw);
    if (Array.isArray(loaded)) {
      siteTags = loaded;
    } else {
      siteTags = [];
      atomicWriteFileSync(TAGS_FILE, JSON.stringify(siteTags, null, 2));
    }
  } catch {
    siteTags = [];
    atomicWriteFileSync(TAGS_FILE, JSON.stringify(siteTags, null, 2));
  }
} else {
  siteTags = [];
  atomicWriteFileSync(TAGS_FILE, JSON.stringify(siteTags, null, 2));
}

interface AdminConfig {
  username: string;
  passwordHash: string;
  totpSecret: string;
  twoFactorEnabled: boolean;
  failedAttempts: number;
  lockoutUntil: number | null;
}

let adminConfig: AdminConfig = {
  username: 'admin',
  passwordHash: '',
  totpSecret: '',
  twoFactorEnabled: true,
  failedAttempts: 0,
  lockoutUntil: null,
};

// Initialize Admin Security Config
if (fs.existsSync(ADMIN_CONFIG_FILE)) {
  try {
    const raw = fs.readFileSync(ADMIN_CONFIG_FILE, 'utf-8');
    adminConfig = JSON.parse(raw);
  } catch {
    initDefaultAdminConfig();
  }
} else {
  initDefaultAdminConfig();
}

function initDefaultAdminConfig() {
  const defaultPass = process.env.ADMIN_PASSWORD || 'AdminSecretPass123!';
  const salt = bcrypt.genSaltSync(12);
  const passwordHash = bcrypt.hashSync(defaultPass, salt);
  const secret = speakeasy.generateSecret({
    length: 20,
    name: 'Public Resource Hub Admin',
    issuer: 'Public Resource Hub',
  });

  adminConfig = {
    username: 'admin',
    passwordHash,
    totpSecret: secret.base32,
    twoFactorEnabled: true,
    failedAttempts: 0,
    lockoutUntil: null,
  };
  saveAdminConfigToDisk();
}

function saveAdminConfigToDisk() {
  atomicWriteFileSync(ADMIN_CONFIG_FILE, JSON.stringify(adminConfig, null, 2));
}

// Audit Logs
interface AuditLog {
  id: string;
  timestamp: string;
  eventType:
    | 'LOGIN_STEP1_SUCCESS'
    | 'LOGIN_FAILED'
    | '2FA_SUCCESS'
    | '2FA_FAILED'
    | 'LOCKOUT_TRIGGERED'
    | 'RESOURCE_CREATED'
    | 'RESOURCE_UPDATED'
    | 'RESOURCE_DELETED'
    | 'TAG_MUTATED'
    | 'MEDIA_UPLOADED';
  ip: string;
  userAgent: string;
  details: string;
}

let auditLogs: AuditLog[] = [];
if (fs.existsSync(AUDIT_LOGS_FILE)) {
  try {
    const raw = fs.readFileSync(AUDIT_LOGS_FILE, 'utf-8');
    const loaded = JSON.parse(raw);
    if (Array.isArray(loaded)) auditLogs = loaded;
  } catch {
    auditLogs = [];
  }
}

function addAuditLog(eventType: AuditLog['eventType'], ip: string, userAgent: string, details: string) {
  const newLog: AuditLog = {
    id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    timestamp: new Date().toISOString(),
    eventType,
    ip,
    userAgent,
    details,
  };
  auditLogs.unshift(newLog);
  if (auditLogs.length > 200) auditLogs = auditLogs.slice(0, 200);
  atomicWriteFileSync(AUDIT_LOGS_FILE, JSON.stringify(auditLogs, null, 2));
}

function saveToDisk() {
  atomicWriteFileSync(DB_FILE, JSON.stringify(resources, null, 2));
}

function saveTagsToDisk() {
  atomicWriteFileSync(TAGS_FILE, JSON.stringify(siteTags, null, 2));
}

function calculateStats(activeViewersCount: number) {
  const totalResources = resources.length;
  const totalDownloads = resources.reduce((acc, r) => acc + (r.downloadsCount || 0), 0);
  const totalViews = resources.reduce((acc, r) => acc + (r.viewsCount || 0), 0);
  const videoCount = resources.filter((r) => r.type === 'video').length;
  const bookCount = resources.filter((r) => r.type === 'book').length;
  const imageCount = resources.filter((r) => r.type === 'image').length;

  return {
    totalResources,
    totalDownloads,
    totalViews,
    activeViewers: activeViewersCount,
    resourcesByType: {
      video: videoCount,
      book: bookCount,
      image: imageCount,
    },
  };
}

// Active Sessions & Pre-Auth Tokens
const SESSIONS_FILE = path.join(DATA_DIR, 'sessions.json');
const activeSessions = new Map<string, { username: string; createdAt: number }>();
const preAuthTokens = new Map<string, { username: string; createdAt: number }>();

function loadSessionsFromDisk() {
  if (fs.existsSync(SESSIONS_FILE)) {
    try {
      const raw = fs.readFileSync(SESSIONS_FILE, 'utf-8');
      const loaded = JSON.parse(raw);
      if (Array.isArray(loaded)) {
        const now = Date.now();
        loaded.forEach(([token, data]: [string, { username: string; createdAt: number }]) => {
          if (data && now - data.createdAt < 24 * 60 * 60 * 1000) {
            activeSessions.set(token, data);
          }
        });
      }
    } catch (err) {
      console.error('Failed loading active sessions from disk:', err);
    }
  }
}

function saveSessionsToDisk() {
  const entries = Array.from(activeSessions.entries());
  atomicWriteFileSync(SESSIONS_FILE, JSON.stringify(entries, null, 2));
}

loadSessionsFromDisk();

// Cleanup stale preAuth tokens & sessions periodically
setInterval(() => {
  const now = Date.now();
  let sessionChanged = false;
  for (const [token, data] of preAuthTokens.entries()) {
    if (now - data.createdAt > 5 * 60 * 1000) { // 5 minutes
      preAuthTokens.delete(token);
    }
  }
  for (const [token, data] of activeSessions.entries()) {
    if (now - data.createdAt > 24 * 60 * 60 * 1000) { // 24 hours
      activeSessions.delete(token);
      sessionChanged = true;
    }
  }
  if (sessionChanged) {
    saveSessionsToDisk();
  }
}, 60 * 1000);

// Multer Storage Configuration for File Uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const cleanName = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, '_');
    cb(null, `${cleanName}_${Date.now()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100 MB Limit
  fileFilter: (req, file, cb) => {
    const allowed = [
      'application/pdf',
      'application/epub+zip',
      'video/mp4',
      'video/webm',
      'video/ogg',
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/gif',
    ];
    if (allowed.includes(file.mimetype) || file.originalname.match(/\.(pdf|epub|mp4|webm|png|jpe?g|webp)$/i)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Supported: PDF, EPUB, MP4, WEBM, PNG, JPG, WEBP.'));
    }
  },
});

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '30mb' }));
  app.use(cookieParser('a2_hub_secret_key_98765'));

  // Security Headers
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    next();
  });

  // Dedicated Static Media Uploads Route with Range Requests & Streaming Support
  app.use(
    '/uploads',
    (req, res, next) => {
      res.header('Accept-Ranges', 'bytes');
      res.header('Access-Control-Allow-Origin', '*');
      next();
    },
    express.static(UPLOADS_DIR)
  );

  const server = http.createServer(app);

  // WebSocket Setup for Realtime Sync
  const wss = new WebSocketServer({ noServer: true });
  const clients = new Set<WebSocket>();

  server.on('upgrade', (request, socket, head) => {
    try {
      const url = new URL(request.url || '', `http://${request.headers.host || 'localhost'}`);
      if (url.pathname === '/api/ws') {
        wss.handleUpgrade(request, socket, head, (ws) => {
          wss.emit('connection', ws, request);
        });
      }
    } catch {
      socket.destroy();
    }
  });

  function broadcast(event: RealtimeEvent) {
    const message = JSON.stringify(event);
    clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  }

  function broadcastViewerCount() {
    const stats = calculateStats(clients.size);
    broadcast({
      type: 'VIEWER_COUNT',
      payload: { activeViewers: clients.size, stats },
      timestamp: new Date().toISOString(),
    });
  }

  wss.on('connection', (ws) => {
    clients.add(ws);
    broadcastViewerCount();

    ws.send(
      JSON.stringify({
        type: 'INITIAL_SYNC',
        payload: {
          resources,
          siteTags,
          stats: calculateStats(clients.size),
        },
        timestamp: new Date().toISOString(),
      })
    );

    ws.on('close', () => {
      clients.delete(ws);
      broadcastViewerCount();
    });

    ws.on('error', (err) => {
      console.error('WebSocket client error:', err);
      clients.delete(ws);
    });
  });

  // Check Session Middleware
  const isAuthorizedAdmin = (req: express.Request): boolean => {
    const cookieToken = req.signedCookies?.admin_session || req.cookies?.admin_session;
    const authHeader = req.headers.authorization;
    const bearerToken = authHeader && authHeader.startsWith('Bearer ') ? authHeader.substring(7) : null;

    const token = cookieToken || bearerToken;
    if (!token) return false;

    const session = activeSessions.get(token);
    if (!session) return false;

    if (Date.now() - session.createdAt > 24 * 60 * 60 * 1000) {
      activeSessions.delete(token);
      return false;
    }

    return true;
  };

  const requireAdmin = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (isAuthorizedAdmin(req)) {
      return next();
    }
    return res.status(403).json({ error: 'Unauthorized: Enterprise Admin access required' });
  };

  // REST API Endpoints
  app.get('/api/resources', (req, res) => {
    const stats = calculateStats(clients.size);
    res.json({ resources, siteTags, stats });
  });

  app.get('/api/tags', (req, res) => {
    res.json({ tags: siteTags });
  });

  // --- ENTERPRISE ADMIN AUTHENTICATION & SECURITY ---

  // Zero Public Registration Enforcement
  app.all(['/api/admin/register', '/api/auth/register', '/api/users/register'], (req, res) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    addAuditLog('LOGIN_FAILED', ip, req.headers['user-agent'] || '', 'Attempted blocked public registration');
    res.status(403).json({
      error: 'Public registration is strictly disabled. Only the primary administrator account can exist.',
      zeroPublicRegistration: true,
    });
  });

  // Auth Status Endpoint
  app.get('/api/admin/status', (req, res) => {
    const isAuth = isAuthorizedAdmin(req);
    res.json({
      isAuthenticated: isAuth,
      twoFactorEnabled: adminConfig.twoFactorEnabled,
      lockoutUntil: adminConfig.lockoutUntil,
      isLockedOut: Boolean(adminConfig.lockoutUntil && Date.now() < adminConfig.lockoutUntil),
    });
  });

  // STEP 1: Admin Password Validation & Brute-Force Rate Limiting
  app.post('/api/admin/login-step1', async (req, res) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const userAgent = req.headers['user-agent'] || '';
    const { passcode, password } = req.body;
    const inputPass = password || passcode;

    // Check Lockout
    if (adminConfig.lockoutUntil && Date.now() < adminConfig.lockoutUntil) {
      const remainingSec = Math.ceil((adminConfig.lockoutUntil - Date.now()) / 1000);
      return res.status(429).json({
        error: `حساب المشرف مقتفل مؤقتاً لحمايته من الهجمات. يرجى الانتظار لمدة ${Math.ceil(remainingSec / 60)} دقيقة.`,
        remainingSeconds: remainingSec,
        isLockedOut: true,
      });
    }

    if (!inputPass || typeof inputPass !== 'string') {
      return res.status(400).json({ error: 'كلمة المرور مطلوبة' });
    }

    const isValidPassword = bcrypt.compareSync(inputPass, adminConfig.passwordHash);

    if (!isValidPassword) {
      adminConfig.failedAttempts = (adminConfig.failedAttempts || 0) + 1;

      if (adminConfig.failedAttempts >= 5) {
        adminConfig.lockoutUntil = Date.now() + 15 * 60 * 1000; // 15 Minute Lockout
        saveAdminConfigToDisk();
        addAuditLog('LOCKOUT_TRIGGERED', ip, userAgent, `5 failed attempts reached. Locked out until ${new Date(adminConfig.lockoutUntil).toISOString()}`);
        
        return res.status(429).json({
          error: 'تم تجاوز الحد الأقصى للمحاولات الخاطئة (5 محاولات). تم إقفال لوحة الإدارة لمدة 15 دقيقة للحماية من التخمين.',
          isLockedOut: true,
          remainingSeconds: 900,
        });
      }

      saveAdminConfigToDisk();
      addAuditLog('LOGIN_FAILED', ip, userAgent, `Invalid password attempt (${adminConfig.failedAttempts}/5)`);

      const attemptsRemaining = 5 - adminConfig.failedAttempts;
      return res.status(401).json({
        error: `كلمة المرور غير صحيحة. المتبقي لديك ${attemptsRemaining} محاولات قبل الإقفال الأمني.`,
        attemptsRemaining,
      });
    }

    // Reset failed attempts on valid password
    adminConfig.failedAttempts = 0;
    adminConfig.lockoutUntil = null;
    saveAdminConfigToDisk();

    // Generate Pre-Auth token for Step 2 (2FA Verification)
    const preAuthToken = `preauth_${Date.now()}_${Math.random().toString(36).substring(2, 10)}`;
    preAuthTokens.set(preAuthToken, { username: adminConfig.username, createdAt: Date.now() });

    // Generate TOTP otpauth URL and QR code for authenticator app scanning
    const otpauthUrl = speakeasy.otpauthURL({
      secret: adminConfig.totpSecret,
      label: encodeURIComponent(`Public Resource Hub (${adminConfig.username})`),
      issuer: 'PublicResourceHub',
      encoding: 'base32',
    });

    let qrCodeDataUrl = '';
    try {
      qrCodeDataUrl = await QRCode.toDataURL(otpauthUrl);
    } catch {
      qrCodeDataUrl = '';
    }

    addAuditLog('LOGIN_STEP1_SUCCESS', ip, userAgent, 'Password verified. Awaiting 2FA TOTP code verification');

    res.json({
      success: true,
      requires2FA: true,
      preAuthToken,
      qrCodeUrl: qrCodeDataUrl,
      totpSecretFormatted: adminConfig.totpSecret,
      message: 'Password verified successfully. Please enter the 6-digit TOTP code from your authenticator app.',
    });
  });

  // STEP 2: TOTP 2FA Verification & Session Issuance
  app.post('/api/admin/verify-2fa', (req, res) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const userAgent = req.headers['user-agent'] || '';
    const { preAuthToken, totpCode } = req.body;

    if (!preAuthToken || !preAuthTokens.has(preAuthToken)) {
      return res.status(401).json({ error: 'جلسة التحقق انتهت أو غير صالحة. يرجى البدء من جديد.' });
    }

    if (!totpCode || typeof totpCode !== 'string') {
      return res.status(400).json({ error: 'رمز التحقق الثنائي (2FA) مكون من 6 أرقام مطلوب' });
    }

    const cleanCode = totpCode.trim().replace(/\s+/g, '');

    const verified = speakeasy.totp.verify({
      secret: adminConfig.totpSecret,
      encoding: 'base32',
      token: cleanCode,
      window: 2, // Allow 60 second clock drift leeway
    });

    if (!verified) {
      addAuditLog('2FA_FAILED', ip, userAgent, `Invalid 2FA TOTP code attempt: ${cleanCode}`);
      return res.status(401).json({ error: 'رمز التحقق الثنائي (2FA) غير صحيح. يرجى مراجعة تطبيق Authenticator.' });
    }

    // 2FA Succeeded: Clear preAuthToken and Issue Secure Session
    preAuthTokens.delete(preAuthToken);

    const sessionToken = `admin_sec_session_${Date.now()}_${Math.random().toString(36).substring(2, 12)}`;
    activeSessions.set(sessionToken, {
      username: adminConfig.username,
      createdAt: Date.now(),
    });
    saveSessionsToDisk();

    // Set HTTP-Only, SameSite Encrypted Cookie
    res.cookie('admin_session', sessionToken, {
      httpOnly: true,
      signed: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 24 * 60 * 60 * 1000, // 24 Hours
    });

    addAuditLog('2FA_SUCCESS', ip, userAgent, 'Full Enterprise Admin Authentication Successful');

    res.json({
      success: true,
      token: sessionToken,
      message: 'تم تسجيل الدخول بنجاح وتفعيل الأمان الشامل!',
      adminInfo: {
        username: adminConfig.username,
        twoFactorEnabled: true,
        sessionCreated: new Date().toISOString(),
      },
    });
  });

  // Admin Logout
  app.post('/api/admin/logout', (req, res) => {
    const cookieToken = req.signedCookies?.admin_session || req.cookies?.admin_session;
    const authHeader = req.headers.authorization;
    const bearerToken = authHeader && authHeader.startsWith('Bearer ') ? authHeader.substring(7) : null;

    const token = cookieToken || bearerToken;
    if (token) {
      activeSessions.delete(token);
      saveSessionsToDisk();
    }

    res.clearCookie('admin_session');
    res.json({ success: true, message: 'تم تسجيل الخروج بنجاح' });
  });

  // Audit Logs Endpoint (Admin only)
  app.get('/api/admin/audit-logs', requireAdmin, (req, res) => {
    res.json({ logs: auditLogs });
  });

  // --- MEDIA UPLOAD ENDPOINT ---
  app.post('/api/upload', requireAdmin, upload.single('file'), (req, res) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const userAgent = req.headers['user-agent'] || '';

    if (!req.file) {
      return res.status(400).json({ error: 'لم يتم اختيار أي ملف للرفع' });
    }

    const fileUrl = `/uploads/${req.file.filename}`;
    const sizeInMB = (req.file.size / (1024 * 1024)).toFixed(1);
    const sizeFormatted = `${sizeInMB} MB`;

    let format = 'PDF';
    const ext = path.extname(req.file.originalname).toLowerCase();
    if (ext === '.pdf') format = 'PDF';
    else if (ext === '.epub') format = 'EPUB';
    else if (ext === '.mp4') format = 'MP4 HD';
    else if (ext === '.webm') format = 'WEBM HD';
    else if (ext === '.png') format = 'PNG HD';
    else if (ext.match(/\.(jpg|jpeg)$/)) format = 'JPG High-Res';
    else if (ext === '.webp') format = 'WEBP Ultra';

    addAuditLog('MEDIA_UPLOADED', ip, userAgent, `Uploaded file ${req.file.originalname} (${sizeFormatted}) to ${fileUrl}`);

    res.status(201).json({
      success: true,
      fileUrl,
      originalName: req.file.originalname,
      fileSize: sizeFormatted,
      format,
      mimeType: req.file.mimetype,
    });
  });

  // --- TAG MANAGEMENT ENDPOINTS ---
  app.post('/api/tags', requireAdmin, (req, res) => {
    const { tag } = req.body;
    if (!tag || typeof tag !== 'string') {
      return res.status(400).json({ error: 'Tag string is required' });
    }

    const cleanTag = tag.trim().replace(/^#+/, '');
    if (!cleanTag) {
      return res.status(400).json({ error: 'Invalid tag format' });
    }

    if (!siteTags.includes(cleanTag)) {
      siteTags.push(cleanTag);
      saveTagsToDisk();

      broadcast({
        type: 'TAG_ADDED',
        payload: { tag: cleanTag },
        timestamp: new Date().toISOString(),
      });

      addAuditLog('TAG_MUTATED', req.ip || '', req.headers['user-agent'] || '', `Added new site tag: #${cleanTag}`);
    }

    res.json({ success: true, tags: siteTags });
  });

  app.delete('/api/tags/:tagName', requireAdmin, (req, res) => {
    const rawTag = req.params.tagName;
    const tagToDelete = decodeURIComponent(rawTag).trim().replace(/^#+/, '');

    siteTags = siteTags.filter((t) => t !== tagToDelete);
    saveTagsToDisk();

    let updatedCount = 0;
    resources.forEach((r) => {
      if (Array.isArray(r.tags) && r.tags.includes(tagToDelete)) {
        r.tags = r.tags.filter((t) => t !== tagToDelete);
        updatedCount++;
      }
    });

    if (updatedCount > 0) {
      saveToDisk();
    }

    broadcast({
      type: 'TAG_DELETED',
      payload: { tag: tagToDelete, resources },
      timestamp: new Date().toISOString(),
    });

    addAuditLog('TAG_MUTATED', req.ip || '', req.headers['user-agent'] || '', `Deleted site tag: #${tagToDelete}`);

    res.json({ success: true, tags: siteTags, resources });
  });

  const registerNewItemTags = (tags?: string[]) => {
    if (!Array.isArray(tags)) return;
    let added = false;
    tags.forEach((t) => {
      const clean = t.trim().replace(/^#+/, '');
      if (clean && !siteTags.includes(clean)) {
        siteTags.push(clean);
        added = true;
      }
    });
    if (added) {
      saveTagsToDisk();
    }
  };

  // --- RESOURCE MANAGEMENT ENDPOINTS ---
  app.post('/api/resources', requireAdmin, (req, res) => {
    const newItem: ResourceItem = {
      ...req.body,
      id: `res-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      downloadsCount: 0,
      viewsCount: 0,
      createdAt: new Date().toISOString(),
    };

    registerNewItemTags(newItem.tags);

    resources.unshift(newItem);
    saveToDisk();

    broadcast({
      type: 'RESOURCE_ADDED',
      payload: newItem,
      timestamp: new Date().toISOString(),
    });

    addAuditLog('RESOURCE_CREATED', req.ip || '', req.headers['user-agent'] || '', `Created resource: ${newItem.title.ar || newItem.title.en}`);

    res.status(201).json({ success: true, item: newItem });
  });

  app.put('/api/resources/:id', requireAdmin, (req, res) => {
    const { id } = req.params;
    const index = resources.findIndex((r) => r.id === id);

    if (index === -1) {
      return res.status(404).json({ error: 'Resource not found' });
    }

    resources[index] = {
      ...resources[index],
      ...req.body,
      id,
    };

    registerNewItemTags(resources[index].tags);

    saveToDisk();

    broadcast({
      type: 'RESOURCE_UPDATED',
      payload: resources[index],
      timestamp: new Date().toISOString(),
    });

    addAuditLog('RESOURCE_UPDATED', req.ip || '', req.headers['user-agent'] || '', `Updated resource ID: ${id}`);

    res.json({ success: true, item: resources[index] });
  });

  app.delete('/api/resources/:id', requireAdmin, (req, res) => {
    const { id } = req.params;
    const index = resources.findIndex((r) => r.id === id);

    if (index === -1) {
      return res.status(404).json({ error: 'Resource not found' });
    }

    const deletedItem = resources.splice(index, 1)[0];
    saveToDisk();

    broadcast({
      type: 'RESOURCE_DELETED',
      payload: { id },
      timestamp: new Date().toISOString(),
    });

    addAuditLog('RESOURCE_DELETED', req.ip || '', req.headers['user-agent'] || '', `Deleted resource: ${deletedItem.title.ar || deletedItem.title.en}`);

    res.json({ success: true, deletedId: id });
  });

  // Public Actions (Download / View Counters & File Streaming)
  app.get('/api/resources/:id/download-file', async (req, res) => {
    const { id } = req.params;
    const item = resources.find((r) => r.id === id);

    if (!item) {
      return res.status(404).send('Resource not found');
    }

    // Increment download counter
    item.downloadsCount = (item.downloadsCount || 0) + 1;
    saveToDisk();

    broadcast({
      type: 'DOWNLOAD_INCREMENTED',
      payload: { id, downloadsCount: item.downloadsCount },
      timestamp: new Date().toISOString(),
    });

    let ext = 'pdf';
    if (item.type === 'video') ext = 'mp4';
    else if (item.type === 'image') ext = 'png';
    else if (item.type === 'book') {
      if (item.format?.toLowerCase().includes('epub')) ext = 'epub';
      else ext = 'pdf';
    }

    const cleanUrl = item.fileUrl.split('?')[0].split('#')[0];
    const urlParts = cleanUrl.split('.');
    if (urlParts.length > 1) {
      const possibleExt = urlParts.pop()?.toLowerCase();
      if (possibleExt && ['pdf', 'epub', 'mp4', 'webm', 'png', 'jpg', 'jpeg', 'webp'].includes(possibleExt)) {
        ext = possibleExt;
      }
    }

    const mimeTypes: Record<string, string> = {
      pdf: 'application/pdf',
      epub: 'application/epub+zip',
      mp4: 'video/mp4',
      webm: 'video/webm',
      png: 'image/png',
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      webp: 'image/webp',
    };

    const mimeType = mimeTypes[ext] || 'application/octet-stream';
    const title = item.title.ar || item.title.en || 'waqf_resource';
    const cleanTitle = title.replace(/[/\\?%*:|"<>]/g, '_').replace(/\s+/g, '_').trim();
    const downloadFileName = `${cleanTitle}.${ext}`;

    // Local uploaded file
    if (item.fileUrl.startsWith('/uploads/')) {
      const filename = path.basename(item.fileUrl);
      const filePath = path.join(UPLOADS_DIR, filename);

      if (fs.existsSync(filePath)) {
        res.setHeader('Content-Type', mimeType);
        return res.download(filePath, downloadFileName, (err) => {
          if (err && !res.headersSent) {
            res.status(500).send('Error downloading file');
          }
        });
      } else {
        return res.status(404).send('File not found on disk');
      }
    }

    // Remote file handling (archive.org, google, unsplash, etc.)
    try {
      const remoteRes = await fetch(item.fileUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        },
      });

      if (!remoteRes.ok) {
        return res.redirect(item.fileUrl);
      }

      const remoteContentType = remoteRes.headers.get('content-type');
      if (remoteContentType && !remoteContentType.includes('text/html')) {
        res.setHeader('Content-Type', remoteContentType);
      } else {
        res.setHeader('Content-Type', mimeType);
      }

      const encodedFileName = encodeURIComponent(downloadFileName);
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${encodedFileName}"; filename*=UTF-8''${encodedFileName}`
      );

      const arrayBuffer = await remoteRes.arrayBuffer();
      res.send(Buffer.from(arrayBuffer));
    } catch (err) {
      console.error('Error fetching remote file:', err);
      res.redirect(item.fileUrl);
    }
  });

  app.post('/api/resources/:id/download', (req, res) => {
    const { id } = req.params;
    const item = resources.find((r) => r.id === id);

    if (item) {
      item.downloadsCount = (item.downloadsCount || 0) + 1;
      saveToDisk();

      broadcast({
        type: 'DOWNLOAD_INCREMENTED',
        payload: { id, downloadsCount: item.downloadsCount },
        timestamp: new Date().toISOString(),
      });

      res.json({ success: true, downloadsCount: item.downloadsCount });
    } else {
      res.status(404).json({ error: 'Item not found' });
    }
  });

  app.post('/api/resources/:id/view', (req, res) => {
    const { id } = req.params;
    const item = resources.find((r) => r.id === id);

    if (item) {
      item.viewsCount = (item.viewsCount || 0) + 1;
      saveToDisk();
      res.json({ success: true, viewsCount: item.viewsCount });
    } else {
      res.status(404).json({ error: 'Item not found' });
    }
  });

  // Serve Vite Frontend in development, or Static build in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Enterprise Secure Resource Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
