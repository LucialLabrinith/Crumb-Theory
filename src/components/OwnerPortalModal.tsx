import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookPlus,
  Check,
  Inbox,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  MessageCircle,
  Pencil,
  RefreshCw,
  Save,
  Settings,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import type {
  CustomEbookItem,
  EnquiryRecord,
  EnquiryStatus,
  OwnerDashboardData,
  SiteSettings,
} from '../types/storefront';

interface OwnerPortalModalProps {
  open: boolean;
  onClose: () => void;
  onStorefrontUpdated: () => void;
}

type PortalTab = 'enquiries' | 'catalog' | 'settings' | 'account';
type EnquiryFilter = 'all' | EnquiryStatus;

const STATUS_LABELS: Record<EnquiryStatus, string> = {
  new: 'New',
  'in-progress': 'In Progress',
  replied: 'Replied',
  archived: 'Archived',
};

const STATUS_STYLES: Record<EnquiryStatus, string> = {
  new: 'bg-[#6E1E2A] text-[#FAF6F0]',
  'in-progress': 'bg-[#C59B43]/25 text-[#6C4A0E]',
  replied: 'bg-emerald-800/15 text-emerald-900',
  archived: 'bg-[#241315]/10 text-[#5B4245]',
};

const EBOOK_CATEGORY_OPTIONS = [
  'Cake Fundamentals',
  'Cookie Lab',
  'Chocolate',
  'Pastry',
  'Baking Science',
  'Ingredient Guide',
  'Techniques',
];

export function OwnerPortalModal({
  open,
  onClose,
  onStorefrontUpdated,
}: OwnerPortalModalProps) {
  // Security: Owner Bearer session token held strictly in React state memory (never localStorage)
  const [token, setToken] = useState<string | null>(null);
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [envManaged, setEnvManaged] = useState<boolean>(false);

  // Auth form fields
  const [specialId, setSpecialId] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Dashboard state
  const [activeTab, setActiveTab] = useState<PortalTab>('enquiries');
  const [dashboard, setDashboard] = useState<OwnerDashboardData | null>(null);
  const [loadingDash, setLoadingDash] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  // Enquiries tab state
  const [enquiryFilter, setEnquiryFilter] = useState<EnquiryFilter>('all');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  // Catalog tab form state
  const [editingEbookId, setEditingEbookId] = useState<string | null>(null);
  const [ebTitle, setEbTitle] = useState('');
  const [ebSubtitle, setEbSubtitle] = useState('');
  const [ebCategory, setEbCategory] = useState('Cake Fundamentals');
  const [ebPriceInr, setEbPriceInr] = useState('99');
  const [ebPriceUsd, setEbPriceUsd] = useState('$4');
  const [ebBadge, setEbBadge] = useState('New Release');
  const [ebDescription, setEbDescription] = useState('');
  const [ebHighlights, setEbHighlights] = useState('');
  const [ebActive, setEbActive] = useState(true);

  // Settings tab state
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings>({
    announcement: '',
    onlineBatchStatus: '',
    offlineBatchStatus: '',
    nextWorkshopDate: '',
    contactNote: '',
  });

  // Credentials update state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newSpecialId, setNewSpecialId] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const showNotice = useCallback((msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => {
      setStatusMessage((cur) => (cur === msg ? '' : cur));
    }, 3200);
  }, []);

  const fetchStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/owner/status');
      const data = (await res.json()) as {
        configured: boolean;
        envManaged: boolean;
      };
      setConfigured(data.configured);
      setEnvManaged(data.envManaged);
    } catch {
      setAuthError('Could not connect to the Crumb Theory backend.');
    }
  }, []);

  const fetchDashboard = useCallback(
    async (authToken: string) => {
      setLoadingDash(true);
      try {
        const res = await fetch('/api/owner/dashboard', {
          headers: { Authorization: `Bearer ${authToken}` },
        });
        if (res.status === 401) {
          setToken(null);
          setDashboard(null);
          setAuthError('Session expired. Please sign in again.');
          return;
        }
        const data = (await res.json()) as OwnerDashboardData;
        setDashboard(data);
        setSettingsDraft(data.siteSettings);
        setNewSpecialId(data.ownerSpecialId);
        const drafts: Record<string, string> = {};
        for (const enq of data.enquiries) {
          drafts[enq.id] = enq.ownerNote;
        }
        setNoteDrafts(drafts);
      } catch {
        setAuthError('Failed to load owner dashboard.');
      } finally {
        setLoadingDash(false);
      }
    },
    []
  );

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    void fetchStatus();
    if (token) {
      void fetchDashboard(token);
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose, fetchStatus, fetchDashboard, token]);

  const handleSetupOwner = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (specialId.trim().length < 3 || /\s/.test(specialId.trim())) {
      setAuthError('Special Owner ID must be at least 3 characters with no spaces.');
      return;
    }
    if (password.length < 6) {
      setAuthError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }

    setAuthLoading(true);
    try {
      const res = await fetch('/api/owner/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ specialId: specialId.trim(), password }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        token?: string;
        error?: string;
      };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Could not complete owner setup.');
        return;
      }
      setToken(data.token);
      setConfigured(true);
      setPassword('');
      setConfirmPassword('');
      await fetchDashboard(data.token);
      showNotice('Owner Special ID & password saved securely.');
    } catch {
      setAuthError('Network error during setup.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLoginOwner = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await fetch('/api/owner/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ specialId: specialId.trim(), password }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        token?: string;
        error?: string;
      };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Invalid Special Owner ID or password.');
        return;
      }
      setToken(data.token);
      setPassword('');
      await fetchDashboard(data.token);
    } catch {
      setAuthError('Network error while signing in.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    if (token) {
      try {
        await fetch('/api/owner/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {
        // Ignore network errors on logout
      }
    }
    setToken(null);
    setDashboard(null);
    setPassword('');
  };

  const handleUpdateEnquiry = async (
    enquiry: EnquiryRecord,
    nextStatus: EnquiryStatus,
    nextNote: string
  ) => {
    if (!token) return;
    const res = await fetch(`/api/owner/enquiries/${encodeURIComponent(enquiry.id)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status: nextStatus, ownerNote: nextNote }),
    });
    if (res.ok) {
      await fetchDashboard(token);
      showNotice(`Enquiry ${enquiry.id} updated.`);
    }
  };

  const handleDeleteEnquiry = async (id: string) => {
    if (!token) return;
    const res = await fetch(`/api/owner/enquiries/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      await fetchDashboard(token);
      showNotice(`Enquiry ${id} removed.`);
    }
  };

  const resetCatalogForm = () => {
    setEditingEbookId(null);
    setEbTitle('');
    setEbSubtitle('');
    setEbCategory('Cake Fundamentals');
    setEbPriceInr('99');
    setEbPriceUsd('$4');
    setEbBadge('New Release');
    setEbDescription('');
    setEbHighlights('');
    setEbActive(true);
  };

  const startEditEbook = (item: CustomEbookItem) => {
    setEditingEbookId(item.id);
    setEbTitle(item.title);
    setEbSubtitle(item.subtitle);
    setEbCategory(item.category);
    setEbPriceInr(String(item.priceInr));
    setEbPriceUsd(item.priceUsd);
    setEbBadge(item.badge);
    setEbDescription(item.description);
    setEbHighlights(item.highlights.join('\n'));
    setEbActive(item.active);
  };

  const handleSaveEbook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    const highlights = ebHighlights
      .split(/\n|,/)
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      title: ebTitle.trim(),
      subtitle: ebSubtitle.trim(),
      category: ebCategory,
      priceInr: Number(ebPriceInr) || 0,
      priceUsd: ebPriceUsd.trim(),
      badge: ebBadge.trim(),
      description: ebDescription.trim(),
      highlights,
      active: ebActive,
    };

    const url = editingEbookId
      ? `/api/owner/ebooks/${encodeURIComponent(editingEbookId)}`
      : '/api/owner/ebooks';
    const method = editingEbookId ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      resetCatalogForm();
      await fetchDashboard(token);
      onStorefrontUpdated();
      showNotice(
        editingEbookId
          ? 'Catalog item updated live on site.'
          : 'New eBook/guide published live on site.'
      );
    } else {
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      showNotice(err.error || 'Could not save catalog item.');
    }
  };

  const handleDeleteEbook = async (id: string) => {
    if (!token) return;
    const res = await fetch(`/api/owner/ebooks/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      if (editingEbookId === id) resetCatalogForm();
      await fetchDashboard(token);
      onStorefrontUpdated();
      showNotice('Catalog item deleted.');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    const res = await fetch('/api/owner/settings', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(settingsDraft),
    });
    if (res.ok) {
      await fetchDashboard(token);
      onStorefrontUpdated();
      showNotice('Site announcement & workshop details updated live.');
    }
  };

  const handleUpdateCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    const res = await fetch('/api/owner/credentials', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        currentPassword,
        newSpecialId: newSpecialId.trim(),
        newPassword,
      }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      token?: string;
      error?: string;
    };
    if (res.ok && data.token) {
      setToken(data.token);
      setCurrentPassword('');
      setNewPassword('');
      await fetchDashboard(data.token);
      showNotice('Owner Special ID & password updated.');
    } else {
      showNotice(data.error || 'Could not update credentials.');
    }
  };

  const visibleEnquiries = (dashboard?.enquiries || []).filter(
    (e) => enquiryFilter === 'all' || e.status === enquiryFilter
  );

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="owner-portal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#1B0B0E]/72 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-[2rem] bg-[#FAF6F0] border border-[#C59B43]/50 shadow-[0_40px_100px_-20px_rgba(18,7,9,0.65)] text-[#241315]"
          >
            {/* Header */}
            <div className="sticky top-0 z-20 px-6 sm:px-8 py-5 bg-[#FAF6F0]/95 backdrop-blur-md border-b border-[#6E1E2A]/12 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#6E1E2A] text-[#FAF6F0] flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5 text-[#E7C670]" />
                </div>
                <div>
                  <h2
                    id="owner-portal-title"
                    className="font-serif text-xl sm:text-2xl font-semibold text-[#241315]"
                  >
                    Crumb Theory Owner Portal
                  </h2>
                  <p className="text-xs text-[#5B4245]">
                    {token && dashboard
                      ? `Signed in as ${dashboard.ownerSpecialId}`
                      : 'Private studio desk for enquiries, catalog & workshops'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                {token && (
                  <>
                    <button
                      type="button"
                      onClick={() => void fetchDashboard(token)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-full bg-[#F3ECE1] text-[#6E1E2A] hover:bg-[#EAE0D0] cursor-pointer"
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 ${loadingDash ? 'animate-spin' : ''}`}
                      />
                      <span>Refresh</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleLogout()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-full bg-[#241315] text-[#FAF6F0] hover:bg-[#3A2225] cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Owner Portal"
                  className="w-9 h-9 rounded-full bg-[#F3ECE1] text-[#241315] hover:bg-[#EAE0D0] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {statusMessage && (
              <div className="mx-6 sm:mx-8 mt-4 rounded-xl bg-emerald-900/10 border border-emerald-800/25 px-4 py-2.5 text-xs font-semibold text-emerald-950 flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>{statusMessage}</span>
              </div>
            )}

            {/* AUTH GATE: First-Run Claim OR Special ID + Password Sign-In */}
            {!token ? (
              <div className="p-6 sm:p-10 max-w-lg mx-auto">
                {configured === null ? (
                  <p className="text-center text-sm text-[#5B4245] py-10">
                    Connecting to Owner Portal...
                  </p>
                ) : !configured ? (
                  <form
                    onSubmit={handleSetupOwner}
                    className="rounded-3xl bg-[#FFFDF8] border border-[#C59B43]/50 p-6 sm:p-8 space-y-5 shadow-sm"
                  >
                    <div className="space-y-1.5">
                      <p className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-[0.16em] text-[#8A611C]">
                        <KeyRound className="w-3.5 h-3.5" />
                        <span>First-Run Owner Setup</span>
                      </p>
                      <h3 className="font-serif text-2xl font-semibold text-[#241315]">
                        Claim Your Special Owner ID &amp; Password
                      </h3>
                      <p className="text-xs sm:text-sm text-[#5B4245] leading-relaxed">
                        Set your private Special Owner ID and password once to lock the
                        Crumb Theory admin desk. You will use these credentials to read
                        enquiries and manage your storefront.
                      </p>
                    </div>

                    <div className="space-y-3.5">
                      <div className="space-y-1">
                        <label
                          htmlFor="setup-owner-id"
                          className="block text-xs font-semibold text-[#241315]"
                        >
                          Choose Special Owner ID (no spaces)
                        </label>
                        <input
                          id="setup-owner-id"
                          type="text"
                          required
                          autoComplete="username"
                          value={specialId}
                          onChange={(e) => setSpecialId(e.target.value)}
                          placeholder="e.g. CT-OWNER-01"
                          className="w-full px-4 py-2.5 text-sm rounded-xl bg-[#FAF6F0] border border-[#6E1E2A]/22 text-[#241315] focus:outline-none focus:border-[#6E1E2A]"
                        />
                      </div>

                      <div className="space-y-1">
                        <label
                          htmlFor="setup-owner-pw"
                          className="block text-xs font-semibold text-[#241315]"
                        >
                          Choose Owner Password (min 6 chars)
                        </label>
                        <input
                          id="setup-owner-pw"
                          type="password"
                          required
                          autoComplete="new-password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full px-4 py-2.5 text-sm rounded-xl bg-[#FAF6F0] border border-[#6E1E2A]/22 text-[#241315] focus:outline-none focus:border-[#6E1E2A]"
                        />
                      </div>

                      <div className="space-y-1">
                        <label
                          htmlFor="setup-owner-pw2"
                          className="block text-xs font-semibold text-[#241315]"
                        >
                          Confirm Password
                        </label>
                        <input
                          id="setup-owner-pw2"
                          type="password"
                          required
                          autoComplete="new-password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full px-4 py-2.5 text-sm rounded-xl bg-[#FAF6F0] border border-[#6E1E2A]/22 text-[#241315] focus:outline-none focus:border-[#6E1E2A]"
                        />
                      </div>
                    </div>

                    {authError && (
                      <div
                        role="alert"
                        className="rounded-xl bg-[#6E1E2A]/10 border border-[#6E1E2A]/30 px-4 py-2.5 text-xs font-medium text-[#6E1E2A]"
                      >
                        {authError}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={authLoading}
                      className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-[#FAF6F0] bg-[#6E1E2A] hover:bg-[#541520] rounded-full shadow-md cursor-pointer disabled:opacity-60"
                    >
                      <Lock className="w-4 h-4" />
                      <span>
                        {authLoading ? 'Securing Portal...' : 'Claim Owner Portal & Sign In'}
                      </span>
                    </button>
                  </form>
                ) : (
                  <form
                    onSubmit={handleLoginOwner}
                    className="rounded-3xl bg-[#FFFDF8] border border-[#6E1E2A]/18 p-6 sm:p-8 space-y-5 shadow-sm"
                  >
                    <div className="space-y-1.5">
                      <p className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-[0.16em] text-[#6E1E2A]">
                        <Lock className="w-3.5 h-3.5 text-[#C59B43]" />
                        <span>Authorized Owner Access</span>
                      </p>
                      <h3 className="font-serif text-2xl font-semibold text-[#241315]">
                        Sign In with Special Owner ID
                      </h3>
                      <p className="text-xs sm:text-sm text-[#5B4245]">
                        Enter your private Special Owner ID and password to manage incoming
                        enquiries, add/edit eBooks, and update workshop announcements.
                      </p>
                    </div>

                    <div className="space-y-3.5">
                      <div className="space-y-1">
                        <label
                          htmlFor="login-owner-id"
                          className="block text-xs font-semibold text-[#241315]"
                        >
                          Special Owner ID
                        </label>
                        <input
                          id="login-owner-id"
                          type="text"
                          required
                          autoComplete="username"
                          value={specialId}
                          onChange={(e) => setSpecialId(e.target.value)}
                          placeholder="Enter your Special ID"
                          className="w-full px-4 py-2.5 text-sm rounded-xl bg-[#FAF6F0] border border-[#6E1E2A]/22 text-[#241315] focus:outline-none focus:border-[#6E1E2A]"
                        />
                      </div>

                      <div className="space-y-1">
                        <label
                          htmlFor="login-owner-pw"
                          className="block text-xs font-semibold text-[#241315]"
                        >
                          Password
                        </label>
                        <input
                          id="login-owner-pw"
                          type="password"
                          required
                          autoComplete="current-password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full px-4 py-2.5 text-sm rounded-xl bg-[#FAF6F0] border border-[#6E1E2A]/22 text-[#241315] focus:outline-none focus:border-[#6E1E2A]"
                        />
                      </div>
                    </div>

                    {authError && (
                      <div
                        role="alert"
                        className="rounded-xl bg-[#6E1E2A]/10 border border-[#6E1E2A]/30 px-4 py-2.5 text-xs font-medium text-[#6E1E2A]"
                      >
                        {authError}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={authLoading}
                      className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-[#FAF6F0] bg-[#6E1E2A] hover:bg-[#541520] rounded-full shadow-md cursor-pointer disabled:opacity-60"
                    >
                      <KeyRound className="w-4 h-4" />
                      <span>{authLoading ? 'Signing In...' : 'Sign In to Owner Desk'}</span>
                    </button>

                    {envManaged && (
                      <p className="text-[11px] text-[#5B4245] text-center">
                        Credentials are managed via project environment secrets.
                      </p>
                    )}
                  </form>
                )}
              </div>
            ) : (
              /* AUTHENTICATED OWNER WORKSPACE */
              <div className="p-6 sm:p-8 space-y-6">
                {/* Summary KPI Strip */}
                {dashboard && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                    <div className="rounded-2xl bg-[#FFFDF8] border border-[#6E1E2A]/14 p-4">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#5B4245]">
                        New Enquiries
                      </div>
                      <div className="mt-1 font-serif text-2xl font-semibold text-[#6E1E2A] tabular-nums">
                        {dashboard.stats.newEnquiries}
                      </div>
                    </div>
                    <div className="rounded-2xl bg-[#FFFDF8] border border-[#6E1E2A]/14 p-4">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#5B4245]">
                        Total Enquiries
                      </div>
                      <div className="mt-1 font-serif text-2xl font-semibold text-[#241315] tabular-nums">
                        {dashboard.stats.totalEnquiries}
                      </div>
                    </div>
                    <div className="rounded-2xl bg-[#FFFDF8] border border-[#6E1E2A]/14 p-4">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#5B4245]">
                        Replied
                      </div>
                      <div className="mt-1 font-serif text-2xl font-semibold text-emerald-800 tabular-nums">
                        {dashboard.stats.repliedEnquiries}
                      </div>
                    </div>
                    <div className="rounded-2xl bg-[#FFFDF8] border border-[#6E1E2A]/14 p-4">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#5B4245]">
                        Owner Additions
                      </div>
                      <div className="mt-1 font-serif text-2xl font-semibold text-[#8A611C] tabular-nums">
                        {dashboard.stats.activeCustomEbooks}
                      </div>
                    </div>
                  </div>
                )}

                {/* Workspace Tab Bar */}
                <div className="flex flex-wrap items-center gap-2 border-b border-[#6E1E2A]/12 pb-3">
                  {(
                    [
                      {
                        id: 'enquiries',
                        label: `Enquiries Inbox (${dashboard?.stats.newEnquiries ?? 0} New)`,
                        icon: Inbox,
                      },
                      { id: 'catalog', label: 'Add / Edit Catalog', icon: BookPlus },
                      { id: 'settings', label: 'Workshops & Site Info', icon: Settings },
                      { id: 'account', label: 'Owner Security', icon: KeyRound },
                    ] as const
                  ).map((t) => {
                    const Icon = t.icon;
                    const active = activeTab === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setActiveTab(t.id)}
                        className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-full transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#6E1E2A] text-[#FAF6F0] shadow-sm'
                            : 'bg-[#F3ECE1] text-[#241315] hover:bg-[#EAE0D0]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{t.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* TAB 1: ENQUIRIES INBOX */}
                {activeTab === 'enquiries' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-2">
                      {(['all', 'new', 'in-progress', 'replied', 'archived'] as EnquiryFilter[]).map(
                        (f) => (
                          <button
                            key={f}
                            type="button"
                            onClick={() => setEnquiryFilter(f)}
                            className={`px-3.5 py-1.5 text-xs font-semibold rounded-full border cursor-pointer transition-colors ${
                              enquiryFilter === f
                                ? 'bg-[#241315] text-[#FAF6F0] border-[#241315]'
                                : 'bg-[#FFFDF8] text-[#5B4245] border-[#6E1E2A]/16 hover:border-[#6E1E2A]'
                            }`}
                          >
                            {f === 'all' ? 'All Enquiries' : STATUS_LABELS[f]}
                          </button>
                        )
                      )}
                    </div>

                    {visibleEnquiries.length === 0 ? (
                      <div className="rounded-2xl bg-[#FFFDF8] border border-[#6E1E2A]/14 p-10 text-center space-y-2">
                        <Inbox className="w-8 h-8 text-[#C59B43] mx-auto" />
                        <p className="font-serif text-lg font-semibold text-[#241315]">
                          No enquiries in this view yet
                        </p>
                        <p className="text-xs text-[#5B4245]">
                          Any enquiry submitted through the website Enquiry Form appears
                          here immediately.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {visibleEnquiries.map((enq) => {
                          const cleanPhone = enq.phone.replace(/[^\d+]/g, '');
                          const waReplyHref = cleanPhone
                            ? `https://wa.me/${cleanPhone.replace(/^\+/, '')}?text=${encodeURIComponent(
                                `Hi ${enq.name}, thank you for contacting Crumb Theory regarding ${enq.topic} (Ref ${enq.id}).`
                              )}`
                            : null;

                          return (
                            <div
                              key={enq.id}
                              className="rounded-2xl bg-[#FFFDF8] border border-[#6E1E2A]/16 p-5 space-y-3.5 shadow-sm"
                            >
                              <div className="flex flex-wrap items-start justify-between gap-3">
                                <div className="space-y-1">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span
                                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${STATUS_STYLES[enq.status]}`}
                                    >
                                      {STATUS_LABELS[enq.status]}
                                    </span>
                                    <span className="font-mono text-xs font-semibold text-[#6E1E2A]">
                                      {enq.id}
                                    </span>
                                    <span className="text-xs text-[#5B4245]">
                                      {new Date(enq.createdAt).toLocaleString()}
                                    </span>
                                  </div>
                                  <h4 className="font-serif text-lg font-semibold text-[#241315]">
                                    {enq.name}{' '}
                                    <span className="font-sans text-xs font-medium text-[#6E1E2A]">
                                      · {enq.topic}
                                    </span>
                                  </h4>
                                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5B4245]">
                                    <span>{enq.email}</span>
                                    {enq.phone && <span>WhatsApp: {enq.phone}</span>}
                                    {enq.itemRef && (
                                      <span className="font-medium text-[#241315]">
                                        Item: {enq.itemRef}
                                      </span>
                                    )}
                                    {enq.preferredDate && (
                                      <span>Preferred: {enq.preferredDate}</span>
                                    )}
                                  </div>
                                </div>

                                <div className="flex items-center gap-2">
                                  <select
                                    aria-label={`Status for ${enq.id}`}
                                    value={enq.status}
                                    onChange={(e) =>
                                      void handleUpdateEnquiry(
                                        enq,
                                        e.target.value as EnquiryStatus,
                                        noteDrafts[enq.id] ?? enq.ownerNote
                                      )
                                    }
                                    className="px-3 py-1.5 text-xs font-semibold rounded-full bg-[#F3ECE1] border border-[#6E1E2A]/20 text-[#241315] cursor-pointer"
                                  >
                                    <option value="new">New</option>
                                    <option value="in-progress">In Progress</option>
                                    <option value="replied">Replied</option>
                                    <option value="archived">Archived</option>
                                  </select>

                                  <button
                                    type="button"
                                    onClick={() => void handleDeleteEnquiry(enq.id)}
                                    aria-label={`Delete enquiry ${enq.id}`}
                                    className="p-2 rounded-full text-[#6E1E2A] hover:bg-[#6E1E2A]/10 cursor-pointer"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>

                              <p className="rounded-xl bg-[#FAF6F0] border border-[#6E1E2A]/10 p-3.5 text-sm text-[#241315] leading-relaxed whitespace-pre-wrap">
                                {enq.message}
                              </p>

                              {/* Owner Internal Note + Quick Reply Buttons */}
                              <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 pt-1">
                                <input
                                  type="text"
                                  value={noteDrafts[enq.id] ?? ''}
                                  onChange={(e) =>
                                    setNoteDrafts((prev) => ({
                                      ...prev,
                                      [enq.id]: e.target.value,
                                    }))
                                  }
                                  placeholder="Add internal owner note (e.g. Sent PDF / Batch link)..."
                                  className="flex-1 px-3.5 py-2 text-xs rounded-xl bg-[#FAF6F0] border border-[#6E1E2A]/18 text-[#241315] focus:outline-none focus:border-[#6E1E2A]"
                                />

                                <div className="flex flex-wrap items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void handleUpdateEnquiry(
                                        enq,
                                        enq.status,
                                        noteDrafts[enq.id] ?? ''
                                      )
                                    }
                                    className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold rounded-full bg-[#6E1E2A] text-[#FAF6F0] hover:bg-[#541520] cursor-pointer"
                                  >
                                    <Save className="w-3.5 h-3.5" />
                                    <span>Save Note</span>
                                  </button>

                                  <a
                                    href={`mailto:${enq.email}?subject=${encodeURIComponent(
                                      `Re: Crumb Theory Enquiry (${enq.id})`
                                    )}`}
                                    className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold rounded-full bg-[#F3ECE1] text-[#241315] hover:bg-[#EAE0D0]"
                                  >
                                    <Mail className="w-3.5 h-3.5 text-[#6E1E2A]" />
                                    <span>Email</span>
                                  </a>

                                  {waReplyHref && (
                                    <a
                                      href={waReplyHref}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold rounded-full bg-[#F3ECE1] text-[#6E1E2A] hover:bg-[#EAE0D0]"
                                    >
                                      <MessageCircle className="w-3.5 h-3.5" />
                                      <span>WhatsApp</span>
                                    </a>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 2: ADD / CHANGE / DELETE CATALOG ITEMS */}
                {activeTab === 'catalog' && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <form
                      onSubmit={handleSaveEbook}
                      className="lg:col-span-6 rounded-2xl bg-[#FFFDF8] border border-[#6E1E2A]/16 p-5 space-y-3.5"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-serif text-lg font-semibold text-[#241315]">
                          {editingEbookId
                            ? 'Edit Storefront Offering'
                            : 'Add New eBook / Guide Live'}
                        </h3>
                        {editingEbookId && (
                          <button
                            type="button"
                            onClick={resetCatalogForm}
                            className="text-xs font-semibold text-[#6E1E2A] hover:underline cursor-pointer"
                          >
                            Cancel Edit
                          </button>
                        )}
                      </div>

                      <input
                        type="text"
                        required
                        value={ebTitle}
                        onChange={(e) => setEbTitle(e.target.value)}
                        placeholder="Title (e.g. Festive Eggless Tart Collection)"
                        className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#FAF6F0] border border-[#6E1E2A]/20 text-[#241315]"
                      />

                      <input
                        type="text"
                        value={ebSubtitle}
                        onChange={(e) => setEbSubtitle(e.target.value)}
                        placeholder="Subtitle / Tagline"
                        className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#FAF6F0] border border-[#6E1E2A]/20 text-[#241315]"
                      />

                      <div className="grid grid-cols-2 gap-3">
                        <select
                          value={ebCategory}
                          onChange={(e) => setEbCategory(e.target.value)}
                          className="px-3.5 py-2.5 text-sm rounded-xl bg-[#FAF6F0] border border-[#6E1E2A]/20 text-[#241315]"
                        >
                          {EBOOK_CATEGORY_OPTIONS.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          value={ebBadge}
                          onChange={(e) => setEbBadge(e.target.value)}
                          placeholder="Badge (e.g. New Release)"
                          className="px-3.5 py-2.5 text-sm rounded-xl bg-[#FAF6F0] border border-[#6E1E2A]/20 text-[#241315]"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <input
                          type="number"
                          min={0}
                          value={ebPriceInr}
                          onChange={(e) => setEbPriceInr(e.target.value)}
                          placeholder="Price INR (0 for FREE)"
                          className="px-3.5 py-2.5 text-sm rounded-xl bg-[#FAF6F0] border border-[#6E1E2A]/20 text-[#241315]"
                        />
                        <input
                          type="text"
                          value={ebPriceUsd}
                          onChange={(e) => setEbPriceUsd(e.target.value)}
                          placeholder="Price USD (e.g. $4)"
                          className="px-3.5 py-2.5 text-sm rounded-xl bg-[#FAF6F0] border border-[#6E1E2A]/20 text-[#241315]"
                        />
                      </div>

                      <textarea
                        required
                        rows={3}
                        value={ebDescription}
                        onChange={(e) => setEbDescription(e.target.value)}
                        placeholder="Description shown on the Golden Detail Page and Library..."
                        className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#FAF6F0] border border-[#6E1E2A]/20 text-[#241315]"
                      />

                      <textarea
                        rows={3}
                        value={ebHighlights}
                        onChange={(e) => setEbHighlights(e.target.value)}
                        placeholder="Key Chapters / Highlights (one per line or comma-separated)"
                        className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#FAF6F0] border border-[#6E1E2A]/20 text-[#241315]"
                      />

                      <label className="flex items-center gap-2 text-xs font-medium text-[#241315] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={ebActive}
                          onChange={(e) => setEbActive(e.target.checked)}
                          className="accent-[#6E1E2A]"
                        />
                        <span>Published &amp; visible on public storefront</span>
                      </label>

                      <button
                        type="submit"
                        className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-full bg-[#6E1E2A] text-[#FAF6F0] hover:bg-[#541520] cursor-pointer"
                      >
                        <Save className="w-4 h-4" />
                        <span>
                          {editingEbookId ? 'Save Changes' : 'Publish to Storefront'}
                        </span>
                      </button>
                    </form>

                    <div className="lg:col-span-6 space-y-3">
                      <h3 className="font-serif text-lg font-semibold text-[#241315]">
                        Owner-Added Editions ({dashboard?.customEbooks.length ?? 0})
                      </h3>
                      {(dashboard?.customEbooks.length ?? 0) === 0 ? (
                        <div className="rounded-2xl bg-[#FFFDF8] border border-[#6E1E2A]/14 p-6 text-xs text-[#5B4245]">
                          No custom additions yet. Add a new eBook or special baking guide
                          using the form on the left and it will appear live in the
                          Recipe Library with its own Golden Detail Page.
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {dashboard?.customEbooks.map((item) => (
                            <div
                              key={item.id}
                              className="rounded-2xl bg-[#FFFDF8] border border-[#6E1E2A]/16 p-4 flex items-start justify-between gap-3"
                            >
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#C59B43]/25 text-[#6C4A0E]">
                                    {item.badge}
                                  </span>
                                  {!item.active && (
                                    <span className="text-[10px] font-semibold uppercase text-[#5B4245]">
                                      (Hidden)
                                    </span>
                                  )}
                                </div>
                                <h4 className="font-serif text-base font-semibold text-[#241315]">
                                  {item.title}
                                </h4>
                                <p className="text-xs text-[#5B4245]">
                                  {item.category} ·{' '}
                                  {item.priceInr === 0 ? 'FREE' : `₹${item.priceInr}`} (
                                  {item.priceUsd})
                                </p>
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => startEditEbook(item)}
                                  aria-label={`Edit ${item.title}`}
                                  className="p-2 rounded-full bg-[#F3ECE1] text-[#6E1E2A] hover:bg-[#EAE0D0] cursor-pointer"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteEbook(item.id)}
                                  aria-label={`Delete ${item.title}`}
                                  className="p-2 rounded-full bg-[#F3ECE1] text-[#6E1E2A] hover:bg-[#6E1E2A] hover:text-[#FAF6F0] cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* TAB 3: LIVE SITE ANNOUNCEMENTS & WORKSHOP STATUSES */}
                {activeTab === 'settings' && (
                  <form
                    onSubmit={handleSaveSettings}
                    className="rounded-2xl bg-[#FFFDF8] border border-[#6E1E2A]/16 p-6 space-y-4 max-w-2xl"
                  >
                    <h3 className="font-serif text-xl font-semibold text-[#241315]">
                      Live Storefront &amp; Workshop Details
                    </h3>
                    <div className="space-y-1">
                      <label className="block text-xs font-semibold text-[#241315]">
                        Top Announcement Banner
                      </label>
                      <input
                        type="text"
                        value={settingsDraft.announcement}
                        onChange={(e) =>
                          setSettingsDraft((s) => ({ ...s, announcement: e.target.value }))
                        }
                        className="w-full px-4 py-2.5 text-sm rounded-xl bg-[#FAF6F0] border border-[#6E1E2A]/20 text-[#241315]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="block text-xs font-semibold text-[#241315]">
                          Online Workshop Status
                        </label>
                        <input
                          type="text"
                          value={settingsDraft.onlineBatchStatus}
                          onChange={(e) =>
                            setSettingsDraft((s) => ({
                              ...s,
                              onlineBatchStatus: e.target.value,
                            }))
                          }
                          className="w-full px-4 py-2.5 text-sm rounded-xl bg-[#FAF6F0] border border-[#6E1E2A]/20 text-[#241315]"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-xs font-semibold text-[#241315]">
                          Offline Studio Batch Status
                        </label>
                        <input
                          type="text"
                          value={settingsDraft.offlineBatchStatus}
                          onChange={(e) =>
                            setSettingsDraft((s) => ({
                              ...s,
                              offlineBatchStatus: e.target.value,
                            }))
                          }
                          className="w-full px-4 py-2.5 text-sm rounded-xl bg-[#FAF6F0] border border-[#6E1E2A]/20 text-[#241315]"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-xs font-semibold text-[#241315]">
                        Next Workshop Date / Cohort Label
                      </label>
                      <input
                        type="text"
                        value={settingsDraft.nextWorkshopDate}
                        onChange={(e) =>
                          setSettingsDraft((s) => ({
                            ...s,
                            nextWorkshopDate: e.target.value,
                          }))
                        }
                        className="w-full px-4 py-2.5 text-sm rounded-xl bg-[#FAF6F0] border border-[#6E1E2A]/20 text-[#241315]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block text-xs font-semibold text-[#241315]">
                        Enquiry Desk Intro Note
                      </label>
                      <textarea
                        rows={3}
                        value={settingsDraft.contactNote}
                        onChange={(e) =>
                          setSettingsDraft((s) => ({ ...s, contactNote: e.target.value }))
                        }
                        className="w-full px-4 py-2.5 text-sm rounded-xl bg-[#FAF6F0] border border-[#6E1E2A]/20 text-[#241315]"
                      />
                    </div>

                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold rounded-full bg-[#6E1E2A] text-[#FAF6F0] hover:bg-[#541520] cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      <span>Save Live Storefront Settings</span>
                    </button>
                  </form>
                )}

                {/* TAB 4: OWNER CREDENTIALS */}
                {activeTab === 'account' && (
                  <div className="rounded-2xl bg-[#FFFDF8] border border-[#6E1E2A]/16 p-6 space-y-4 max-w-xl">
                    <h3 className="font-serif text-xl font-semibold text-[#241315]">
                      Owner Special ID &amp; Password
                    </h3>
                    {dashboard?.envManaged ? (
                      <p className="text-sm text-[#5B4245] leading-relaxed">
                        Your Owner Special ID and Password are locked via environment
                        secrets (<code className="font-mono">OWNER_SPECIAL_ID</code> and{' '}
                        <code className="font-mono">OWNER_PASSWORD</code>). Update them in
                        Settings → Secrets to rotate credentials.
                      </p>
                    ) : (
                      <form onSubmit={handleUpdateCredentials} className="space-y-3.5">
                        <div className="space-y-1">
                          <label className="block text-xs font-semibold text-[#241315]">
                            Current Password *
                          </label>
                          <input
                            type="password"
                            required
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            className="w-full px-4 py-2.5 text-sm rounded-xl bg-[#FAF6F0] border border-[#6E1E2A]/20 text-[#241315]"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="block text-xs font-semibold text-[#241315]">
                            Special Owner ID
                          </label>
                          <input
                            type="text"
                            required
                            value={newSpecialId}
                            onChange={(e) => setNewSpecialId(e.target.value)}
                            className="w-full px-4 py-2.5 text-sm rounded-xl bg-[#FAF6F0] border border-[#6E1E2A]/20 text-[#241315]"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="block text-xs font-semibold text-[#241315]">
                            New Password (leave blank to keep current)
                          </label>
                          <input
                            type="password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="Min 6 characters"
                            className="w-full px-4 py-2.5 text-sm rounded-xl bg-[#FAF6F0] border border-[#6E1E2A]/20 text-[#241315]"
                          />
                        </div>

                        <button
                          type="submit"
                          className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold rounded-full bg-[#6E1E2A] text-[#FAF6F0] hover:bg-[#541520] cursor-pointer"
                        >
                          <KeyRound className="w-4 h-4" />
                          <span>Update Owner Credentials</span>
                        </button>
                      </form>
                    )}
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
