import 'dotenv/config';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

type EnquiryStatus = 'new' | 'in-progress' | 'replied' | 'archived';

interface OwnerAuthRecord {
  specialId: string;
  passwordSalt: string;
  passwordHash: string;
  updatedAt: string;
}

interface EnquiryRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  topic: string;
  itemRef: string;
  preferredDate: string;
  message: string;
  status: EnquiryStatus;
  ownerNote: string;
  createdAt: string;
  updatedAt: string;
}

interface CustomEbookRecord {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  priceInr: number;
  priceUsd: string;
  description: string;
  highlights: string[];
  badge: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

interface SiteSettingsRecord {
  announcement: string;
  onlineBatchStatus: string;
  offlineBatchStatus: string;
  nextWorkshopDate: string;
  contactNote: string;
}

interface CrumbStore {
  ownerAuth: OwnerAuthRecord | null;
  enquiries: EnquiryRecord[];
  customEbooks: CustomEbookRecord[];
  siteSettings: SiteSettingsRecord;
}

const DEFAULT_SETTINGS: SiteSettingsRecord = {
  announcement:
    'Fresh Eggless Baking Science Batches & 29+ Digital PDF Guides Open Now',
  onlineBatchStatus: 'Enrollment Open · Live Weekend Cohort',
  offlineBatchStatus: 'Small-Group Studio Batch · Next Dates Open',
  nextWorkshopDate: 'Upcoming Weekend Live Intensive',
  contactNote:
    'Send us an enquiry directly below—our Crumb Theory founder replies personally on WhatsApp or Email.',
};

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'crumb-store.json');

// Ephemeral strong signing secret when SESSION_SECRET is not provided in environment
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const revokedTokens = new Set<string>();

// Simple sliding-window login rate limiter per IP
const loginAttempts = new Map<string, number[]>();
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_LOGIN_ATTEMPTS = 12;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (loginAttempts.get(ip) || []).filter(
    (ts) => now - ts < LOGIN_WINDOW_MS
  );
  loginAttempts.set(ip, recent);
  return recent.length >= MAX_LOGIN_ATTEMPTS;
}

function recordFailedLogin(ip: string): void {
  const now = Date.now();
  const recent = (loginAttempts.get(ip) || []).filter(
    (ts) => now - ts < LOGIN_WINDOW_MS
  );
  recent.push(now);
  loginAttempts.set(ip, recent);
}

function clearFailedLogins(ip: string): void {
  loginAttempts.delete(ip);
}

function ensureStore(): CrumbStore {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial: CrumbStore = {
      ownerAuth: null,
      enquiries: [],
      customEbooks: [],
      siteSettings: { ...DEFAULT_SETTINGS },
    };
    saveStore(initial);
    return initial;
  }

  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<CrumbStore>;
    return {
      ownerAuth: parsed.ownerAuth ?? null,
      enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : [],
      customEbooks: Array.isArray(parsed.customEbooks) ? parsed.customEbooks : [],
      siteSettings: {
        ...DEFAULT_SETTINGS,
        ...(parsed.siteSettings || {}),
      },
    };
  } catch {
    const fallback: CrumbStore = {
      ownerAuth: null,
      enquiries: [],
      customEbooks: [],
      siteSettings: { ...DEFAULT_SETTINGS },
    };
    saveStore(fallback);
    return fallback;
  }
}

function saveStore(store: CrumbStore): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

function getEnvOwnerCredentials(): { specialId: string; password: string } | null {
  const specialId = (process.env.OWNER_SPECIAL_ID || '').trim();
  const password = (process.env.OWNER_PASSWORD || '').trim();
  if (specialId.length >= 3 && password.length >= 6) {
    return { specialId, password };
  }
  return null;
}

function timingSafeTextEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function hashPassword(password: string): { salt: string; hash: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function verifyPasswordHash(password: string, salt: string, expectedHex: string): boolean {
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

interface TokenPayload {
  sub: string;
  role: 'owner';
  jti: string;
  exp: number;
}

function signOwnerToken(specialId: string): string {
  const payload: TokenPayload = {
    sub: specialId,
    role: 'owner',
    jti: crypto.randomUUID(),
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadB64)
    .digest('base64url');
  return `${payloadB64}.${sig}`;
}

function verifyOwnerToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, providedSig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadB64)
    .digest('base64url');

  const sigBuf = Buffer.from(providedSig, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8')
    ) as TokenPayload;
    if (
      decoded.role !== 'owner' ||
      typeof decoded.exp !== 'number' ||
      decoded.exp < Date.now() ||
      revokedTokens.has(decoded.jti)
    ) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ALLOWED_TOPICS = new Set([
  'Digital eBook Purchase',
  'Online Live Workshop',
  'Offline Studio Batch',
  'Custom Cake / Bakery Consultation',
  'Eggless Recipe / Baking Science Query',
  'General Enquiry',
]);
const ALLOWED_STATUSES = new Set<EnquiryStatus>([
  'new',
  'in-progress',
  'replied',
  'archived',
]);

interface AuthedRequest extends Request {
  ownerSession?: TokenPayload;
}

function requireOwnerAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Owner authentication required.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const payload = verifyOwnerToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  req.ownerSession = payload;
  next();
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  // Baseline security headers (iframe-compatible for AI Studio preview)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // =========================================================================
  // PUBLIC API ROUTES
  // =========================================================================

  app.get('/api/storefront', (_req, res) => {
    const store = ensureStore();
    res.json({
      customEbooks: store.customEbooks.filter((item) => item.active),
      siteSettings: store.siteSettings,
    });
  });

  app.post('/api/enquiries', (req, res) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const name = sanitizeText(body.name, 100);
    const email = sanitizeText(body.email, 140).toLowerCase();
    const phone = sanitizeText(body.phone, 32);
    const rawTopic = sanitizeText(body.topic, 80);
    const topic = ALLOWED_TOPICS.has(rawTopic) ? rawTopic : 'General Enquiry';
    const itemRef = sanitizeText(body.itemRef, 160);
    const preferredDate = sanitizeText(body.preferredDate, 80);
    const message = sanitizeText(body.message, 2000);

    if (name.length < 2) {
      res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
      return;
    }
    if (!EMAIL_RE.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (message.length < 5) {
      res.status(400).json({ error: 'Please write a brief enquiry message (at least 5 characters).' });
      return;
    }

    const store = ensureStore();
    const nowIso = new Date().toISOString();
    const code = crypto.randomBytes(2).toString('hex').toUpperCase();
    const enquiry: EnquiryRecord = {
      id: `CT-${code}-${Date.now().toString().slice(-4)}`,
      name,
      email,
      phone,
      topic,
      itemRef,
      preferredDate,
      message,
      status: 'new',
      ownerNote: '',
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    store.enquiries.unshift(enquiry);
    saveStore(store);

    res.status(201).json({
      ok: true,
      id: enquiry.id,
      createdAt: enquiry.createdAt,
    });
  });

  // =========================================================================
  // OWNER AUTHENTICATION & FIRST-RUN CLAIM ROUTES
  // =========================================================================

  app.get('/api/owner/status', (_req, res) => {
    const envCreds = getEnvOwnerCredentials();
    const store = ensureStore();
    res.json({
      configured: Boolean(envCreds || store.ownerAuth),
      envManaged: Boolean(envCreds),
    });
  });

  app.post('/api/owner/setup', (req, res) => {
    const envCreds = getEnvOwnerCredentials();
    if (envCreds) {
      res.status(403).json({
        error: 'Owner credentials are already configured via environment secrets.',
      });
      return;
    }

    const store = ensureStore();
    if (store.ownerAuth) {
      res.status(409).json({
        error: 'Owner account has already been claimed. Please sign in with your Special Owner ID and password.',
      });
      return;
    }

    const body = (req.body || {}) as Record<string, unknown>;
    const specialId = sanitizeText(body.specialId, 64);
    const password = typeof body.password === 'string' ? body.password : '';

    if (specialId.length < 3 || /\s/.test(specialId)) {
      res.status(400).json({
        error: 'Special Owner ID must be at least 3 characters with no spaces.',
      });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({
        error: 'Owner password must be between 6 and 128 characters.',
      });
      return;
    }

    const { salt, hash } = hashPassword(password);
    store.ownerAuth = {
      specialId,
      passwordSalt: salt,
      passwordHash: hash,
      updatedAt: new Date().toISOString(),
    };
    saveStore(store);

    const token = signOwnerToken(specialId);
    res.status(201).json({
      ok: true,
      token,
      specialId,
      envManaged: false,
    });
  });

  app.post('/api/owner/login', (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        error: 'Too many login attempts. Please wait a few minutes and try again.',
      });
      return;
    }

    const body = (req.body || {}) as Record<string, unknown>;
    const specialId = sanitizeText(body.specialId, 64);
    const password = typeof body.password === 'string' ? body.password : '';

    if (!specialId || !password) {
      res.status(400).json({ error: 'Special Owner ID and password are required.' });
      return;
    }

    const envCreds = getEnvOwnerCredentials();
    if (envCreds) {
      const idMatch = timingSafeTextEqual(specialId, envCreds.specialId);
      const pwMatch = timingSafeTextEqual(password, envCreds.password);
      if (!idMatch || !pwMatch) {
        recordFailedLogin(clientIp);
        res.status(401).json({ error: 'Invalid Special Owner ID or password.' });
        return;
      }
      clearFailedLogins(clientIp);
      res.json({
        ok: true,
        token: signOwnerToken(envCreds.specialId),
        specialId: envCreds.specialId,
        envManaged: true,
      });
      return;
    }

    const store = ensureStore();
    if (!store.ownerAuth) {
      res.status(400).json({
        error: 'Owner account is not set up yet. Complete first-run setup first.',
      });
      return;
    }

    const idMatch = timingSafeTextEqual(specialId, store.ownerAuth.specialId);
    const pwMatch = verifyPasswordHash(
      password,
      store.ownerAuth.passwordSalt,
      store.ownerAuth.passwordHash
    );
    if (!idMatch || !pwMatch) {
      recordFailedLogin(clientIp);
      res.status(401).json({ error: 'Invalid Special Owner ID or password.' });
      return;
    }

    clearFailedLogins(clientIp);
    res.json({
      ok: true,
      token: signOwnerToken(store.ownerAuth.specialId),
      specialId: store.ownerAuth.specialId,
      envManaged: false,
    });
  });

  app.post('/api/owner/logout', requireOwnerAuth, (req: AuthedRequest, res) => {
    if (req.ownerSession?.jti) {
      revokedTokens.add(req.ownerSession.jti);
    }
    res.json({ ok: true });
  });

  app.put('/api/owner/credentials', requireOwnerAuth, (req: AuthedRequest, res) => {
    if (getEnvOwnerCredentials()) {
      res.status(400).json({
        error: 'Credentials are managed via environment secrets and cannot be changed here.',
      });
      return;
    }

    const store = ensureStore();
    if (!store.ownerAuth) {
      res.status(400).json({ error: 'Owner credentials record not found.' });
      return;
    }

    const body = (req.body || {}) as Record<string, unknown>;
    const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : '';
    const newSpecialId = sanitizeText(body.newSpecialId, 64) || store.ownerAuth.specialId;
    const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';

    if (
      !verifyPasswordHash(
        currentPassword,
        store.ownerAuth.passwordSalt,
        store.ownerAuth.passwordHash
      )
    ) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }

    if (newSpecialId.length < 3 || /\s/.test(newSpecialId)) {
      res.status(400).json({
        error: 'Special Owner ID must be at least 3 characters with no spaces.',
      });
      return;
    }

    let nextSalt = store.ownerAuth.passwordSalt;
    let nextHash = store.ownerAuth.passwordHash;
    if (newPassword.length > 0) {
      if (newPassword.length < 6 || newPassword.length > 128) {
        res.status(400).json({
          error: 'New password must be between 6 and 128 characters.',
        });
        return;
      }
      const hashed = hashPassword(newPassword);
      nextSalt = hashed.salt;
      nextHash = hashed.hash;
    }

    store.ownerAuth = {
      specialId: newSpecialId,
      passwordSalt: nextSalt,
      passwordHash: nextHash,
      updatedAt: new Date().toISOString(),
    };
    saveStore(store);

    const token = signOwnerToken(newSpecialId);
    res.json({ ok: true, token, specialId: newSpecialId });
  });

  // =========================================================================
  // PROTECTED OWNER DASHBOARD, ENQUIRIES, CATALOG & SETTINGS ROUTES
  // =========================================================================

  app.get('/api/owner/dashboard', requireOwnerAuth, (req: AuthedRequest, res) => {
    const store = ensureStore();
    const envCreds = getEnvOwnerCredentials();
    const newEnquiries = store.enquiries.filter((e) => e.status === 'new').length;
    const repliedEnquiries = store.enquiries.filter((e) => e.status === 'replied').length;
    const activeCustomEbooks = store.customEbooks.filter((b) => b.active).length;

    res.json({
      enquiries: store.enquiries,
      customEbooks: store.customEbooks,
      siteSettings: store.siteSettings,
      envManaged: Boolean(envCreds),
      ownerSpecialId: req.ownerSession?.sub || '',
      stats: {
        totalEnquiries: store.enquiries.length,
        newEnquiries,
        repliedEnquiries,
        activeCustomEbooks,
      },
    });
  });

  app.patch('/api/owner/enquiries/:id', requireOwnerAuth, (req, res) => {
    const id = sanitizeText(req.params.id, 64);
    const body = (req.body || {}) as Record<string, unknown>;
    const store = ensureStore();
    const idx = store.enquiries.findIndex((e) => e.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }

    const current = store.enquiries[idx];
    const nextStatus =
      typeof body.status === 'string' && ALLOWED_STATUSES.has(body.status as EnquiryStatus)
        ? (body.status as EnquiryStatus)
        : current.status;
    const nextOwnerNote =
      typeof body.ownerNote === 'string'
        ? sanitizeText(body.ownerNote, 1000)
        : current.ownerNote;

    store.enquiries[idx] = {
      ...current,
      status: nextStatus,
      ownerNote: nextOwnerNote,
      updatedAt: new Date().toISOString(),
    };
    saveStore(store);
    res.json({ ok: true, enquiry: store.enquiries[idx] });
  });

  app.delete('/api/owner/enquiries/:id', requireOwnerAuth, (req, res) => {
    const id = sanitizeText(req.params.id, 64);
    const store = ensureStore();
    const before = store.enquiries.length;
    store.enquiries = store.enquiries.filter((e) => e.id !== id);
    if (store.enquiries.length === before) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }
    saveStore(store);
    res.json({ ok: true });
  });

  app.post('/api/owner/ebooks', requireOwnerAuth, (req, res) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const title = sanitizeText(body.title, 120);
    const subtitle = sanitizeText(body.subtitle, 180);
    const category = sanitizeText(body.category, 80) || 'Cake Fundamentals';
    const priceInrRaw = Number(body.priceInr);
    const priceInr = Number.isFinite(priceInrRaw) && priceInrRaw >= 0 ? Math.round(priceInrRaw) : 99;
    const priceUsd = sanitizeText(body.priceUsd, 24) || (priceInr === 0 ? 'FREE' : `$${Math.max(1, Math.round(priceInr / 25))}`);
    const description = sanitizeText(body.description, 1000);
    const badge = sanitizeText(body.badge, 40) || 'Owner Edition';
    const active = body.active !== false;
    const rawHighlights = Array.isArray(body.highlights) ? body.highlights : [];
    const highlights = rawHighlights
      .map((h) => sanitizeText(h, 120))
      .filter(Boolean)
      .slice(0, 8);

    if (title.length < 2) {
      res.status(400).json({ error: 'Title must be at least 2 characters.' });
      return;
    }
    if (description.length < 5) {
      res.status(400).json({ error: 'Please include a short description.' });
      return;
    }

    const store = ensureStore();
    const nowIso = new Date().toISOString();
    const item: CustomEbookRecord = {
      id: `custom-${crypto.randomUUID().slice(0, 8)}`,
      title,
      subtitle: subtitle || 'Owner Curated Crumb Theory Edition',
      category,
      priceInr,
      priceUsd,
      description,
      highlights:
        highlights.length > 0
          ? highlights
          : ['100% Eggless Gram-Measured Formula', 'PDF Delivered on WhatsApp'],
      badge,
      active,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    store.customEbooks.unshift(item);
    saveStore(store);
    res.status(201).json({ ok: true, ebook: item });
  });

  app.put('/api/owner/ebooks/:id', requireOwnerAuth, (req, res) => {
    const id = sanitizeText(req.params.id, 64);
    const body = (req.body || {}) as Record<string, unknown>;
    const store = ensureStore();
    const idx = store.customEbooks.findIndex((b) => b.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Custom offering not found.' });
      return;
    }

    const current = store.customEbooks[idx];
    const title = sanitizeText(body.title, 120) || current.title;
    const subtitle = sanitizeText(body.subtitle, 180) || current.subtitle;
    const category = sanitizeText(body.category, 80) || current.category;
    const priceInrRaw = body.priceInr !== undefined ? Number(body.priceInr) : current.priceInr;
    const priceInr =
      Number.isFinite(priceInrRaw) && priceInrRaw >= 0
        ? Math.round(priceInrRaw)
        : current.priceInr;
    const priceUsd = sanitizeText(body.priceUsd, 24) || current.priceUsd;
    const description = sanitizeText(body.description, 1000) || current.description;
    const badge = sanitizeText(body.badge, 40) || current.badge;
    const active = typeof body.active === 'boolean' ? body.active : current.active;
    const highlights = Array.isArray(body.highlights)
      ? body.highlights.map((h) => sanitizeText(h, 120)).filter(Boolean).slice(0, 8)
      : current.highlights;

    store.customEbooks[idx] = {
      ...current,
      title,
      subtitle,
      category,
      priceInr,
      priceUsd,
      description,
      badge,
      active,
      highlights: highlights.length > 0 ? highlights : current.highlights,
      updatedAt: new Date().toISOString(),
    };
    saveStore(store);
    res.json({ ok: true, ebook: store.customEbooks[idx] });
  });

  app.delete('/api/owner/ebooks/:id', requireOwnerAuth, (req, res) => {
    const id = sanitizeText(req.params.id, 64);
    const store = ensureStore();
    const before = store.customEbooks.length;
    store.customEbooks = store.customEbooks.filter((b) => b.id !== id);
    if (store.customEbooks.length === before) {
      res.status(404).json({ error: 'Custom offering not found.' });
      return;
    }
    saveStore(store);
    res.json({ ok: true });
  });

  app.put('/api/owner/settings', requireOwnerAuth, (req, res) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const store = ensureStore();
    store.siteSettings = {
      announcement:
        sanitizeText(body.announcement, 240) || store.siteSettings.announcement,
      onlineBatchStatus:
        sanitizeText(body.onlineBatchStatus, 120) || store.siteSettings.onlineBatchStatus,
      offlineBatchStatus:
        sanitizeText(body.offlineBatchStatus, 120) || store.siteSettings.offlineBatchStatus,
      nextWorkshopDate:
        sanitizeText(body.nextWorkshopDate, 120) || store.siteSettings.nextWorkshopDate,
      contactNote:
        sanitizeText(body.contactNote, 300) || store.siteSettings.contactNote,
    };
    saveStore(store);
    res.json({ ok: true, siteSettings: store.siteSettings });
  });

  // Guard unknown /api/* routes with clean JSON 404 instead of SPA HTML
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Clean JSON error handler (e.g., malformed JSON request bodies)
  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (res.headersSent) {
      next(err);
      return;
    }
    const status =
      typeof err === 'object' &&
      err !== null &&
      'status' in err &&
      typeof (err as { status?: unknown }).status === 'number'
        ? (err as { status: number }).status
        : 500;
    res.status(status >= 400 && status < 600 ? status : 500).json({
      error: status === 400 ? 'Invalid JSON request body.' : 'Internal server error.',
    });
  });

  // =========================================================================
  // VITE DEV MIDDLEWARE OR PRODUCTION STATIC DIST
  // =========================================================================

  const httpServer = http.createServer(app);
  const distDir = path.resolve(process.cwd(), 'dist');
  const hasBuiltDist = fs.existsSync(path.join(distDir, 'index.html'));

  if (process.env.NODE_ENV === 'production' && hasBuiltDist) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const hmrDisabled = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        hmr: hmrDisabled ? false : { server: httpServer },
        watch: hmrDisabled ? null : undefined,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const portArgIdx = process.argv.indexOf('--port');
  const cliPort =
    portArgIdx !== -1 && process.argv[portArgIdx + 1]
      ? Number(process.argv[portArgIdx + 1])
      : NaN;
  const envPort = Number(process.env.PORT);
  const PORT =
    Number.isInteger(cliPort) && cliPort > 0
      ? cliPort
      : Number.isInteger(envPort) && envPort > 0 && envPort !== 8080
      ? envPort
      : 3000;

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Crumb Theory server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Crumb Theory server:', err);
  process.exit(1);
});
