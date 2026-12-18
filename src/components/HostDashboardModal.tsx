import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FileSpreadsheet,
  KeyRound,
  Link2,
  Loader2,
  LogOut,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  assignWeddingHost,
  checkIsOwner,
  checkIsWeddingHost,
  clearCachedGoogleAccessToken,
  createClientAccountAsOwner,
  createOrUpdateWedding,
  deleteRsvpRecord,
  fetchAllWeddings,
  fetchLegacyRsvps,
  fetchRsvps,
  fetchSheetConfig,
  fetchWeddingHosts,
  getCachedGoogleAccessToken,
  importLegacyRsvpsToWedding,
  removeWeddingHost,
  saveSheetConfig,
  signInClientWithPassword,
  signInHostWithGoogle,
  signOutHost,
  subscribeToAuth,
  usernameToAuthEmail,
  type RsvpRecord,
  type SheetConfig,
  type WeddingEvent,
  type WeddingHostRecord,
} from '../lib/firebase';
import {
  createRsvpSpreadsheet,
  extractSpreadsheetId,
  getSpreadsheetMetadata,
  syncRsvpsToSpreadsheet,
  type SheetApiError,
} from '../lib/googleSheets';
import type { TranslationDict } from '../lib/i18n';
import {
  buildWeddingShareUrl,
  DEFAULT_WEDDING_SLUG,
  RSVP_CONSTRAINTS,
  WEDDING,
} from '../lib/weddingConfig';

interface HostDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  t: TranslationDict;
  activeWeddingSlug: string;
}

type StatusFilter = 'all' | 'yes' | 'unspecified' | 'no';
type LoginTab = 'client' | 'owner';
type AccessRole = 'none' | 'client' | 'owner';

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (str.includes('"') || str.includes(',') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function HostDashboardModal({
  isOpen,
  onClose,
  t,
  activeWeddingSlug,
}: HostDashboardModalProps) {
  const m = t.hostModal;
  const s = m.sheets;

  const [loginTab, setLoginTab] = useState<LoginTab>('client');
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<AccessRole>('none');
  const [accessToken, setAccessToken] = useState<string | null>(() => getCachedGoogleAccessToken());
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [authNoticeSwitchOwner, setAuthNoticeSwitchOwner] = useState(false);

  // Client username/password fields
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  // Active wedding context inside modal (Owner can switch between clients)
  const [selectedSlug, setSelectedSlug] = useState<string>(activeWeddingSlug);
  const [weddings, setWeddings] = useState<WeddingEvent[]>([]);
  const [hosts, setHosts] = useState<WeddingHostRecord[]>([]);
  const [legacyRsvps, setLegacyRsvps] = useState<RsvpRecord[]>([]);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedUid, setCopiedUid] = useState(false);

  // Create new client wedding form state
  const [showAddWedding, setShowAddWedding] = useState(false);
  const [newSlug, setNewSlug] = useState('');
  const [newCoupleMy, setNewCoupleMy] = useState('');
  const [newCoupleEn, setNewCoupleEn] = useState('');
  const [newDateMy, setNewDateMy] = useState('');
  const [newDateEn, setNewDateEn] = useState('');
  const [weddingNotice, setWeddingNotice] = useState<string | null>(null);

  // Create client login (username + password) & optional manual UID linking state
  const [newClientUsername, setNewClientUsername] = useState('');
  const [newClientPassword, setNewClientPassword] = useState('');
  const [newClientLabel, setNewClientLabel] = useState('');
  const [showManualUid, setShowManualUid] = useState(false);
  const [hostUid, setHostUid] = useState('');
  const [hostUsername, setHostUsername] = useState('');
  const [hostLabel, setHostLabel] = useState('');
  const [hostNotice, setHostNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );
  const [isHostBusy, setIsHostBusy] = useState(false);

  // RSVPs & Sheets state
  const [rsvps, setRsvps] = useState<RsvpRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [sheetConfig, setSheetConfig] = useState<SheetConfig | null>(null);
  const [sheetInput, setSheetInput] = useState('');
  const [isSheetBusy, setIsSheetBusy] = useState(false);
  const [sheetNotice, setSheetNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );
  const [needsSheetReauth, setNeedsSheetReauth] = useState(false);
  const [pendingSyncConfirm, setPendingSyncConfirm] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [pendingDelete, setPendingDelete] = useState<RsvpRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    setSelectedSlug(activeWeddingSlug);
  }, [activeWeddingSlug]);

  const loadWeddingData = useCallback(
    async (slug: string, currentRole: AccessRole) => {
      setIsLoading(true);
      setLoadError(null);
      try {
        if (currentRole === 'owner') {
          const [records, savedSheet, allWeddings, hostList, legacy] = await Promise.all([
            fetchRsvps(slug),
            fetchSheetConfig(slug),
            fetchAllWeddings(),
            fetchWeddingHosts(slug),
            slug === DEFAULT_WEDDING_SLUG ? fetchLegacyRsvps() : Promise.resolve([]),
          ]);
          setRsvps(records);
          setSheetConfig(savedSheet);
          setWeddings(allWeddings);
          setHosts(hostList);
          setLegacyRsvps(legacy);
        } else if (currentRole === 'client') {
          const records = await fetchRsvps(slug);
          setRsvps(records);
          setSheetConfig(null);
          setHosts([]);
          setLegacyRsvps([]);
        }
      } catch (error) {
        console.error('Failed to load RSVP records:', error);
        setLoadError(m.loadError);
      } finally {
        setIsLoading(false);
      }
    },
    [m.loadError]
  );

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (pendingDelete) {
          setPendingDelete(null);
        } else if (pendingSyncConfirm) {
          setPendingSyncConfirm(false);
        } else {
          onClose();
        }
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, onClose, pendingDelete, pendingSyncConfirm]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    let cancelled = false;
    setIsCheckingAuth(true);
    const unsubscribe = subscribeToAuth(async (currentUser) => {
      if (cancelled) return;
      setUser(currentUser);
      setAccessToken(getCachedGoogleAccessToken());
      if (!currentUser) {
        setRole('none');
        setRsvps([]);
        setSheetConfig(null);
        setHosts([]);
        setLegacyRsvps([]);
        setNeedsSheetReauth(false);
        setIsCheckingAuth(false);
        return;
      }

      const ownerOk = await checkIsOwner(currentUser);
      if (cancelled) return;
      if (ownerOk) {
        setRole('owner');
        setNeedsSheetReauth(!getCachedGoogleAccessToken());
        setIsCheckingAuth(false);
        return;
      }

      const clientOk = await checkIsWeddingHost(currentUser, activeWeddingSlug);
      if (cancelled) return;
      if (clientOk) {
        setSelectedSlug(activeWeddingSlug);
        setRole('client');
        setNeedsSheetReauth(false);
        setIsCheckingAuth(false);
        return;
      }

      setRole('none');
      setRsvps([]);
      setSheetConfig(null);
      setIsCheckingAuth(false);
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [isOpen, activeWeddingSlug]);

  useEffect(() => {
    if (!isOpen || isCheckingAuth || role === 'none') {
      return;
    }
    const slugToLoad = role === 'client' ? activeWeddingSlug : selectedSlug;
    void loadWeddingData(slugToLoad, role);
  }, [isOpen, isCheckingAuth, role, selectedSlug, activeWeddingSlug, loadWeddingData]);

  const handleClientLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAuthNotice(null);
    setAuthNoticeSwitchOwner(false);
    const trimmedUser = username.trim();
    if (!trimmedUser || !password) {
      setAuthNotice(m.clientAuthError);
      return;
    }

    if (trimmedUser.toLowerCase() === WEDDING.hostEmail.toLowerCase()) {
      setAuthNotice(m.ownerEmailInClientHint);
      setAuthNoticeSwitchOwner(true);
      return;
    }

    setIsSigningIn(true);
    try {
      await signInClientWithPassword(trimmedUser, password);
      setPassword('');
    } catch (error: unknown) {
      const code = (error as { code?: string })?.code || '';
      if (code === 'auth/operation-not-allowed') {
        setAuthNotice(m.emailPasswordDisabledHint);
      } else if (code === 'auth/too-many-requests') {
        setAuthNotice(m.clientTooManyAttempts);
      } else if (
        code === 'auth/invalid-credential' ||
        code === 'auth/wrong-password' ||
        code === 'auth/user-not-found' ||
        code === 'auth/invalid-email'
      ) {
        const resolvedEmail = usernameToAuthEmail(trimmedUser);
        setAuthNotice(`${m.clientAuthError} (${resolvedEmail})`);
      } else {
        console.warn('Client sign-in warning:', code || error);
        setAuthNotice(m.clientAuthError);
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleOwnerGoogleLogin = async () => {
    setIsSigningIn(true);
    setAuthNotice(null);
    setAuthNoticeSwitchOwner(false);
    setSheetNotice(null);
    try {
      const result = await signInHostWithGoogle();
      setAccessToken(result.accessToken);
      setNeedsSheetReauth(!result.accessToken);
    } catch (error) {
      console.error('Google sign-in failed:', error);
      setAuthNotice(m.authError);
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    setAuthNotice(null);
    setAuthNoticeSwitchOwner(false);
    setSheetNotice(null);
    setHostNotice(null);
    setWeddingNotice(null);
    await signOutHost();
    setAccessToken(null);
    setPassword('');
    setNewClientPassword('');
    setRsvps([]);
    setSheetConfig(null);
    setHosts([]);
    setLegacyRsvps([]);
    setRole('none');
  };

  const handleCopyShareLink = async () => {
    const shareUrl = buildWeddingShareUrl(selectedSlug);
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Fallback ignored cleanly
    }
  };

  const handleCopyCurrentUid = async () => {
    if (!user?.uid) return;
    try {
      await navigator.clipboard.writeText(user.uid);
      setCopiedUid(true);
      window.setTimeout(() => setCopiedUid(false), 2000);
    } catch {
      // Fallback ignored cleanly
    }
  };

  const handleCreateWedding = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setWeddingNotice(null);
    const cleanSlug = newSlug.trim().toLowerCase().replace(/[^a-z0-9\-]/g, '');
    if (!RSVP_CONSTRAINTS.slugPattern.test(cleanSlug)) {
      setWeddingNotice(m.slugLabel);
      return;
    }
    if (!newCoupleMy.trim() || !newCoupleEn.trim()) {
      return;
    }

    setIsHostBusy(true);
    try {
      await createOrUpdateWedding({
        slug: cleanSlug,
        coupleNameMy: newCoupleMy,
        coupleNameEn: newCoupleEn,
        dateDisplayMy: newDateMy || WEDDING.dateDisplay,
        dateDisplayEn: newDateEn || WEDDING.dateDisplay,
        active: true,
      });
      setSelectedSlug(cleanSlug);
      setNewSlug('');
      setNewCoupleMy('');
      setNewCoupleEn('');
      setNewDateMy('');
      setNewDateEn('');
      setShowAddWedding(false);
      setWeddingNotice(m.weddingSavedNotice);
      await loadWeddingData(cleanSlug, 'owner');
    } catch (error) {
      console.error('Failed to save wedding:', error);
      setLoadError(m.loadError);
    } finally {
      setIsHostBusy(false);
    }
  };

  const handleCreateClientAccount = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setHostNotice(null);

    const trimmedUsername = newClientUsername.trim();
    if (!trimmedUsername) {
      setHostNotice({ type: 'error', text: m.clientInvalidUsername });
      return;
    }
    if (newClientPassword.length < 6) {
      setHostNotice({ type: 'error', text: m.clientPasswordTooShort });
      return;
    }

    setIsHostBusy(true);
    try {
      const created = await createClientAccountAsOwner(selectedSlug, {
        username: trimmedUsername,
        password: newClientPassword,
        label: newClientLabel,
      });
      setNewClientUsername('');
      setNewClientPassword('');
      setNewClientLabel('');
      setHostNotice({ type: 'success', text: m.clientCreatedNotice(created.username) });
      const updated = await fetchWeddingHosts(selectedSlug);
      setHosts(updated);
    } catch (error: unknown) {
      const code = (error as { code?: string })?.code || '';
      if (code === 'auth/operation-not-allowed') {
        setHostNotice({ type: 'error', text: m.emailPasswordDisabledHint });
      } else if (code === 'auth/email-already-in-use') {
        setHostNotice({ type: 'error', text: m.clientUsernameTaken });
      } else if (code === 'auth/weak-password') {
        setHostNotice({ type: 'error', text: m.clientPasswordTooShort });
      } else if (code === 'auth/invalid-email') {
        setHostNotice({ type: 'error', text: m.clientInvalidUsername });
      } else if (code === 'auth/owner-email-conflict') {
        setHostNotice({ type: 'error', text: m.ownerEmailInClientHint });
      } else {
        console.warn('Create client account warning:', code || error);
        setHostNotice({ type: 'error', text: m.clientCreateError });
      }
    } finally {
      setIsHostBusy(false);
    }
  };

  const handleAssignHost = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setHostNotice(null);
    const cleanUid = hostUid.trim();
    if (!RSVP_CONSTRAINTS.uidPattern.test(cleanUid)) {
      setHostNotice({ type: 'error', text: m.hostInvalidUid });
      return;
    }

    setIsHostBusy(true);
    try {
      await assignWeddingHost(selectedSlug, {
        uid: cleanUid,
        username: hostUsername.trim() || selectedSlug,
        label: hostLabel.trim() || 'Client Couple',
      });
      setHostUid('');
      setHostUsername('');
      setHostLabel('');
      setHostNotice({ type: 'success', text: m.hostAssignedNotice });
      const updated = await fetchWeddingHosts(selectedSlug);
      setHosts(updated);
    } catch (error) {
      console.error('Failed to assign host UID:', error);
      setHostNotice({ type: 'error', text: m.hostInvalidUid });
    } finally {
      setIsHostBusy(false);
    }
  };

  const handleRemoveHost = async (uid: string) => {
    setIsHostBusy(true);
    try {
      await removeWeddingHost(selectedSlug, uid);
      setHosts((prev) => prev.filter((h) => h.uid !== uid));
    } catch (error) {
      console.error('Failed to remove host UID:', error);
    } finally {
      setIsHostBusy(false);
    }
  };

  const handleImportLegacy = async () => {
    if (legacyRsvps.length === 0) return;
    setIsLoading(true);
    try {
      const count = await importLegacyRsvpsToWedding(selectedSlug, legacyRsvps);
      setWeddingNotice(m.legacyImported(count));
      setLegacyRsvps([]);
      await loadWeddingData(selectedSlug, 'owner');
    } catch (error) {
      console.error('Legacy RSVP import failed:', error);
      setLoadError(m.loadError);
    } finally {
      setIsLoading(false);
    }
  };

  const ensureFreshToken = async (): Promise<string | null> => {
    const existing = accessToken || getCachedGoogleAccessToken();
    if (existing) {
      return existing;
    }
    try {
      const result = await signInHostWithGoogle();
      setAccessToken(result.accessToken);
      setNeedsSheetReauth(!result.accessToken);
      return result.accessToken;
    } catch (error) {
      console.error('Google Sheets reconnect failed:', error);
      setSheetNotice({ type: 'error', text: m.authError });
      return null;
    }
  };

  const handleSheetsApiError = (error: unknown) => {
    const sheetErr = error as SheetApiError;
    console.error('Google Sheets error:', error);
    if (sheetErr?.status === 401 || sheetErr?.status === 403) {
      clearCachedGoogleAccessToken();
      setAccessToken(null);
      setNeedsSheetReauth(true);
      setSheetNotice({ type: 'error', text: s.reauthNotice });
      return;
    }
    setSheetNotice({ type: 'error', text: s.apiError });
  };

  const handleCreateSheet = async () => {
    setSheetNotice(null);
    const token = await ensureFreshToken();
    if (!token) return;

    setIsSheetBusy(true);
    try {
      const created = await createRsvpSpreadsheet(token, `${selectedSlug} — Wedding RSVPs`);
      await syncRsvpsToSpreadsheet(token, created.spreadsheetId, rsvps);
      await saveSheetConfig(selectedSlug, {
        spreadsheetId: created.spreadsheetId,
        spreadsheetUrl: created.spreadsheetUrl,
        sheetTitle: created.sheetTitle,
      });
      setSheetConfig({ ...created, updatedAt: new Date() });
      setNeedsSheetReauth(false);
      setSheetNotice({ type: 'success', text: s.createSuccess });
    } catch (error) {
      handleSheetsApiError(error);
    } finally {
      setIsSheetBusy(false);
    }
  };

  const handleLinkExistingSheet = async () => {
    setSheetNotice(null);
    const id = extractSpreadsheetId(sheetInput);
    if (!id) {
      setSheetNotice({ type: 'error', text: s.invalidLink });
      return;
    }

    const token = await ensureFreshToken();
    if (!token) return;

    setIsSheetBusy(true);
    try {
      const meta = await getSpreadsheetMetadata(token, id);
      const nextConfig = {
        spreadsheetId: id,
        spreadsheetUrl: meta.spreadsheetUrl,
        sheetTitle: meta.spreadsheetTitle,
      };
      await saveSheetConfig(selectedSlug, nextConfig);
      setSheetConfig({ ...nextConfig, updatedAt: new Date() });
      setSheetInput('');
      setNeedsSheetReauth(false);
      setSheetNotice({ type: 'success', text: s.linkSuccess });
    } catch (error) {
      handleSheetsApiError(error);
    } finally {
      setIsSheetBusy(false);
    }
  };

  const handleConfirmSync = async () => {
    setPendingSyncConfirm(false);
    if (!sheetConfig) return;
    setSheetNotice(null);
    const token = await ensureFreshToken();
    if (!token) return;

    setIsSheetBusy(true);
    try {
      const result = await syncRsvpsToSpreadsheet(token, sheetConfig.spreadsheetId, rsvps);
      const updated = {
        spreadsheetId: sheetConfig.spreadsheetId,
        spreadsheetUrl: result.spreadsheetUrl,
        sheetTitle: result.sheetTitle,
      };
      await saveSheetConfig(selectedSlug, updated);
      setSheetConfig({ ...updated, updatedAt: new Date() });
      setNeedsSheetReauth(false);
      setSheetNotice({ type: 'success', text: s.syncSuccess(result.rowCount) });
    } catch (error) {
      handleSheetsApiError(error);
    } finally {
      setIsSheetBusy(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete || role !== 'owner') return;
    setIsDeleting(true);
    try {
      await deleteRsvpRecord(selectedSlug, pendingDelete.id);
      setRsvps((prev) => prev.filter((item) => item.id !== pendingDelete.id));
      setPendingDelete(null);
    } catch (error) {
      console.error('Delete RSVP failed:', error);
      setLoadError(m.deleteError);
      setPendingDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleExportCsv = () => {
    const header = ['Full Name', 'Email', 'Attending', 'Guest Count', 'Notes', 'Submitted At'];
    const rows = rsvps.map((r) => [
      escapeCsvCell(r.fullName),
      escapeCsvCell(r.email),
      escapeCsvCell(
        r.attending === 'yes'
          ? 'Attending'
          : r.attending === 'no'
          ? 'Declined'
          : 'Not Specified'
      ),
      escapeCsvCell(r.guestCount),
      escapeCsvCell(r.notes),
      escapeCsvCell(r.submittedAt ? r.submittedAt.toISOString() : ''),
    ]);
    const csv = [header.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${selectedSlug}-rsvps.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const weddingOptions = useMemo(() => {
    const map = new Map<string, string>();
    map.set(DEFAULT_WEDDING_SLUG, WEDDING.couple);
    for (const w of weddings) {
      map.set(w.slug, w.coupleNameEn || w.coupleNameMy || w.slug);
    }
    if (!map.has(selectedSlug)) {
      map.set(selectedSlug, selectedSlug);
    }
    return Array.from(map.entries()).map(([slug, label]) => ({ slug, label }));
  }, [weddings, selectedSlug]);

  const stats = useMemo(() => {
    const totalResponses = rsvps.length;
    const attendingParties = rsvps.filter((r) => r.attending === 'yes').length;
    const declinedParties = rsvps.filter((r) => r.attending === 'no').length;
    const undecidedParties = rsvps.filter((r) => r.attending === 'unspecified').length;
    const totalHeadcount = rsvps.reduce(
      (sum, r) => sum + (r.attending === 'yes' ? r.guestCount : 0),
      0
    );
    return {
      totalResponses,
      attendingParties,
      declinedParties,
      undecidedParties,
      totalHeadcount,
    };
  }, [rsvps]);

  const filteredRsvps = useMemo(() => {
    const needle = searchTerm.trim().toLowerCase();
    return rsvps.filter((item) => {
      if (statusFilter !== 'all' && item.attending !== statusFilter) return false;
      if (!needle) return true;
      return (
        item.fullName.toLowerCase().includes(needle) ||
        item.email.toLowerCase().includes(needle) ||
        item.notes.toLowerCase().includes(needle)
      );
    });
  }, [rsvps, searchTerm, statusFilter]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={m.title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C201C]/70 p-4 backdrop-blur-xs sm:p-6"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden border border-[#DDD7C9] bg-[#FAF8F3] shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[#DDD7C9] bg-white px-6 py-4 sm:px-8">
          <div>
            <p className="text-xs tracking-[0.14em] text-[#5A625A] uppercase">
              {role === 'owner'
                ? m.ownerRoleBadge
                : role === 'client'
                ? m.clientReadOnlyBadge
                : m.kicker}
            </p>
            <h2 className="font-display text-2xl font-medium text-[#222622]">{m.title}</h2>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {user && (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex h-10 items-center gap-1.5 border border-[#DDD7C9] px-3 text-xs font-medium text-[#222622] transition-colors hover:border-[#4F6352] hover:text-[#4F6352] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#4F6352]"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{m.signOut}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="flex h-10 w-10 items-center justify-center text-[#222622] transition-colors hover:bg-[#F2EFE7] focus-visible:outline-2 focus-visible:outline-[#4F6352]"
              aria-label={m.closeAria}
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-8 sm:px-8">
          {isCheckingAuth ? (
            <div className="flex flex-col items-center justify-center py-20 text-[#5A625A]">
              <Loader2 className="h-6 w-6 animate-spin text-[#4F6352]" />
              <p className="mt-3 text-sm">{m.checkingAuth}</p>
            </div>
          ) : !user ? (
            <div className="mx-auto max-w-md py-6">
              {/* Dual sign-in selector */}
              <div
                role="tablist"
                aria-label="Sign-in method"
                className="grid grid-cols-2 border border-[#DDD7C9] bg-white p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={loginTab === 'client'}
                  onClick={() => {
                    setLoginTab('client');
                    setAuthNotice(null);
                    setAuthNoticeSwitchOwner(false);
                  }}
                  className={`py-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    loginTab === 'client'
                      ? 'bg-[#4F6352] text-white'
                      : 'text-[#5A625A] hover:text-[#222622]'
                  }`}
                >
                  {m.tabClient}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={loginTab === 'owner'}
                  onClick={() => {
                    setLoginTab('owner');
                    setAuthNotice(null);
                    setAuthNoticeSwitchOwner(false);
                  }}
                  className={`py-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    loginTab === 'owner'
                      ? 'bg-[#4F6352] text-white'
                      : 'text-[#5A625A] hover:text-[#222622]'
                  }`}
                >
                  {m.tabOwner}
                </button>
              </div>

              {loginTab === 'client' ? (
                <form onSubmit={handleClientLogin} className="mt-8 space-y-5">
                  <div className="text-center">
                    <h3 className="font-display text-3xl font-medium text-[#222622]">
                      {m.clientSignInHeading}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#5A625A]">
                      {m.clientSignInDesc}
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="client-username"
                      className="block text-xs font-medium tracking-[0.08em] text-[#222622] uppercase"
                    >
                      {m.usernameLabel}
                    </label>
                    <input
                      id="client-username"
                      type="text"
                      autoComplete="username"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder={m.usernamePlaceholder}
                      className="mt-2 block w-full border border-[#DDD7C9] bg-white px-4 py-3 text-sm text-[#222622] placeholder:text-[#5A625A]/60 focus:border-[#4F6352] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="client-password"
                      className="block text-xs font-medium tracking-[0.08em] text-[#222622] uppercase"
                    >
                      {m.passwordLabel}
                    </label>
                    <input
                      id="client-password"
                      type="password"
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={m.passwordPlaceholder}
                      className="mt-2 block w-full border border-[#DDD7C9] bg-white px-4 py-3 text-sm text-[#222622] placeholder:text-[#5A625A]/60 focus:border-[#4F6352] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSigningIn}
                    className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 bg-[#4F6352] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#3D4E40] disabled:opacity-65"
                  >
                    {isSigningIn ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <KeyRound className="h-4 w-4" />
                    )}
                    <span>{isSigningIn ? m.signingInBtn : m.clientSignInBtn}</span>
                  </button>

                  <p className="text-center text-xs leading-relaxed text-[#5A625A]">
                    {m.clientSetupHintPrefix}
                    <button
                      type="button"
                      onClick={() => {
                        setLoginTab('owner');
                        setAuthNotice(null);
                        setAuthNoticeSwitchOwner(false);
                      }}
                      className="font-medium text-[#4F6352] underline underline-offset-4 hover:text-[#3D4E40]"
                    >
                      {m.clientSetupHintLink}
                    </button>
                  </p>
                </form>
              ) : (
                <div className="mt-8 text-center">
                  <h3 className="font-display text-3xl font-medium text-[#222622]">
                    {m.signInHeading}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#5A625A]">{m.signInDesc}</p>

                  <div className="mt-8 flex justify-center">
                    <button
                      type="button"
                      onClick={handleOwnerGoogleLogin}
                      disabled={isSigningIn}
                      className="gsi-material-button inline-flex items-center gap-3"
                    >
                      <svg
                        version="1.1"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 48 48"
                        className="h-[18px] w-[18px] shrink-0"
                        aria-hidden="true"
                      >
                        <path
                          fill="#EA4335"
                          d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                        />
                        <path
                          fill="#4285F4"
                          d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                        />
                        <path
                          fill="#34A853"
                          d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                        />
                      </svg>
                      <span>{isSigningIn ? m.signingInBtn : m.signInBtn}</span>
                    </button>
                  </div>
                </div>
              )}

              {authNotice && (
                <div
                  className="mt-5 border border-[#8C2F2B]/30 bg-[#FDF3F2] px-4 py-3 text-center text-xs text-[#7A2320]"
                  role="alert"
                >
                  <p>{authNotice}</p>
                  {authNoticeSwitchOwner && (
                    <button
                      type="button"
                      onClick={() => {
                        setLoginTab('owner');
                        setAuthNotice(null);
                        setAuthNoticeSwitchOwner(false);
                      }}
                      className="mt-2.5 inline-flex h-8 items-center justify-center bg-[#4F6352] px-3.5 text-xs font-medium text-white hover:bg-[#3D4E40]"
                    >
                      {m.switchToOwnerBtn}
                    </button>
                  )}
                </div>
              )}
            </div>
          ) : role === 'none' ? (
            <div className="mx-auto max-w-md py-12 text-center">
              <h3 className="font-display text-3xl font-medium text-[#222622]">
                {m.unauthorizedHeading}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#5A625A]">
                {m.unauthorizedPrefix}
                <span className="font-medium text-[#222622]">{user.email}</span>
                {m.unauthorizedSuffix}
              </p>

              <div className="mt-5 border border-[#DDD7C9] bg-white p-4 text-left">
                <p className="text-[11px] font-medium tracking-[0.08em] text-[#5A625A] uppercase">
                  {m.unauthorizedUidLabel}
                </p>
                <div className="mt-1.5 flex items-center gap-2">
                  <code className="min-w-0 flex-1 truncate bg-[#FAF8F3] px-2.5 py-1.5 font-mono text-xs text-[#222622]">
                    {user.uid}
                  </code>
                  <button
                    type="button"
                    onClick={() => void handleCopyCurrentUid()}
                    className="inline-flex h-8 shrink-0 items-center gap-1 border border-[#DDD7C9] px-2.5 text-xs font-medium text-[#222622] hover:border-[#4F6352] hover:text-[#4F6352]"
                  >
                    {copiedUid ? (
                      <Check className="h-3.5 w-3.5 text-[#4F6352]" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>{copiedUid ? m.copiedUid : m.copyUidBtn}</span>
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSignOut}
                className="mt-6 inline-flex min-h-[44px] items-center justify-center bg-[#4F6352] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#3D4E40]"
              >
                {m.switchAccount}
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* OWNER MAINTENANCE PANEL */}
              {role === 'owner' && (
                <>
                  <div className="border border-[#DDD7C9] bg-white p-5 sm:p-6">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex flex-wrap items-center gap-3">
                        <label
                          htmlFor="owner-wedding-select"
                          className="text-xs font-medium tracking-[0.08em] text-[#5A625A] uppercase"
                        >
                          {m.ownerWeddingLabel}
                        </label>
                        <select
                          id="owner-wedding-select"
                          value={selectedSlug}
                          onChange={(e) => {
                            const next = e.target.value;
                            setSelectedSlug(next);
                            setSheetNotice(null);
                            setHostNotice(null);
                          }}
                          className="h-9 border border-[#DDD7C9] bg-[#FAF8F3]/60 px-3 text-sm font-medium text-[#222622] focus:border-[#4F6352] focus:outline-none"
                        >
                          {weddingOptions.map((opt) => (
                            <option key={opt.slug} value={opt.slug}>
                              {opt.label} ({opt.slug})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => void handleCopyShareLink()}
                          className="inline-flex h-9 items-center gap-1.5 border border-[#DDD7C9] px-3 text-xs font-medium text-[#222622] hover:border-[#4F6352] hover:text-[#4F6352] whitespace-nowrap"
                        >
                          {copiedLink ? (
                            <Check className="h-3.5 w-3.5 text-[#4F6352]" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          <span>{copiedLink ? m.copiedLink : m.copyLinkBtn}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowAddWedding((prev) => !prev)}
                          className="inline-flex h-9 items-center gap-1.5 bg-[#4F6352] px-3.5 text-xs font-medium text-white hover:bg-[#3D4E40] whitespace-nowrap"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>{m.addWeddingBtn}</span>
                        </button>
                      </div>
                    </div>

                    {showAddWedding && (
                      <form
                        onSubmit={handleCreateWedding}
                        className="mt-5 grid grid-cols-1 gap-3 border-t border-[#DDD7C9]/70 pt-5 sm:grid-cols-2"
                      >
                        <p className="sm:col-span-2 font-display text-lg font-medium text-[#222622]">
                          {m.createWeddingTitle}
                        </p>
                        <input
                          type="text"
                          required
                          value={newSlug}
                          onChange={(e) => setNewSlug(e.target.value)}
                          placeholder={m.slugLabel}
                          className="h-9 border border-[#DDD7C9] bg-[#FAF8F3]/60 px-3 text-xs focus:border-[#4F6352] focus:outline-none"
                        />
                        <div className="hidden sm:block" />
                        <input
                          type="text"
                          required
                          value={newCoupleMy}
                          onChange={(e) => setNewCoupleMy(e.target.value)}
                          placeholder={m.coupleMyLabel}
                          className="h-9 border border-[#DDD7C9] bg-[#FAF8F3]/60 px-3 text-xs focus:border-[#4F6352] focus:outline-none"
                        />
                        <input
                          type="text"
                          required
                          value={newCoupleEn}
                          onChange={(e) => setNewCoupleEn(e.target.value)}
                          placeholder={m.coupleEnLabel}
                          className="h-9 border border-[#DDD7C9] bg-[#FAF8F3]/60 px-3 text-xs focus:border-[#4F6352] focus:outline-none"
                        />
                        <input
                          type="text"
                          value={newDateMy}
                          onChange={(e) => setNewDateMy(e.target.value)}
                          placeholder={m.dateMyLabel}
                          className="h-9 border border-[#DDD7C9] bg-[#FAF8F3]/60 px-3 text-xs focus:border-[#4F6352] focus:outline-none"
                        />
                        <input
                          type="text"
                          value={newDateEn}
                          onChange={(e) => setNewDateEn(e.target.value)}
                          placeholder={m.dateEnLabel}
                          className="h-9 border border-[#DDD7C9] bg-[#FAF8F3]/60 px-3 text-xs focus:border-[#4F6352] focus:outline-none"
                        />
                        <div className="sm:col-span-2 flex justify-end gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setShowAddWedding(false)}
                            className="h-9 border border-[#DDD7C9] px-4 text-xs font-medium text-[#222622]"
                          >
                            {m.cancel}
                          </button>
                          <button
                            type="submit"
                            disabled={isHostBusy}
                            className="h-9 bg-[#4F6352] px-4 text-xs font-medium text-white disabled:opacity-60"
                          >
                            {m.saveWeddingBtn}
                          </button>
                        </div>
                      </form>
                    )}

                    {weddingNotice && (
                      <p className="mt-3 text-xs text-[#4F6352]" role="status">
                        {weddingNotice}
                      </p>
                    )}

                    {legacyRsvps.length > 0 && (
                      <div className="mt-4 flex flex-col gap-2 border-t border-[#DDD7C9]/70 pt-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-xs text-[#5A625A]">
                          {m.legacyBanner(legacyRsvps.length)}
                        </p>
                        <button
                          type="button"
                          onClick={() => void handleImportLegacy()}
                          className="h-8 border border-[#4F6352] px-3 text-xs font-medium text-[#4F6352] hover:bg-[#4F6352] hover:text-white whitespace-nowrap"
                        >
                          {m.importLegacyBtn}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Client UID Access Assignment */}
                  <div className="border border-[#DDD7C9] bg-white p-5 sm:p-6">
                    <div className="flex items-start gap-3">
                      <UserPlus
                        className="mt-0.5 h-5 w-5 shrink-0 text-[#4F6352]"
                        aria-hidden="true"
                      />
                      <div className="flex-1">
                        <h3 className="font-display text-xl font-medium text-[#222622]">
                          {m.clientAccessTitle}
                        </h3>
                        <p className="mt-0.5 text-xs leading-relaxed text-[#5A625A]">
                          {m.clientAccessDesc}
                        </p>

                        <form
                          onSubmit={handleCreateClientAccount}
                          className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-12"
                        >
                          <input
                            type="text"
                            required
                            value={newClientUsername}
                            onChange={(e) => setNewClientUsername(e.target.value)}
                            placeholder={m.createClientUsernamePlaceholder}
                            className="h-9 border border-[#DDD7C9] bg-[#FAF8F3]/60 px-3 text-xs focus:border-[#4F6352] focus:outline-none sm:col-span-4"
                          />
                          <input
                            type="password"
                            required
                            minLength={6}
                            autoComplete="new-password"
                            value={newClientPassword}
                            onChange={(e) => setNewClientPassword(e.target.value)}
                            placeholder={m.createClientPasswordPlaceholder}
                            className="h-9 border border-[#DDD7C9] bg-[#FAF8F3]/60 px-3 text-xs focus:border-[#4F6352] focus:outline-none sm:col-span-3"
                          />
                          <input
                            type="text"
                            value={newClientLabel}
                            onChange={(e) => setNewClientLabel(e.target.value)}
                            placeholder={m.createClientLabelPlaceholder}
                            className="h-9 border border-[#DDD7C9] bg-[#FAF8F3]/60 px-3 text-xs focus:border-[#4F6352] focus:outline-none sm:col-span-3"
                          />
                          <button
                            type="submit"
                            disabled={isHostBusy}
                            className="inline-flex h-9 items-center justify-center gap-1.5 bg-[#4F6352] px-3 text-xs font-medium text-white hover:bg-[#3D4E40] whitespace-nowrap disabled:opacity-60 sm:col-span-2"
                          >
                            {isHostBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                            <span>{isHostBusy ? m.creatingClientBtn : m.createClientBtn}</span>
                          </button>
                        </form>

                        {newClientUsername.trim() && (
                          <p className="mt-1.5 text-[11px] text-[#5A625A]">
                            {m.clientEmailPreviewPrefix}
                            <span className="font-mono text-[#222622]">
                              {usernameToAuthEmail(newClientUsername)}
                            </span>
                          </p>
                        )}

                        <div className="mt-3">
                          <button
                            type="button"
                            onClick={() => setShowManualUid((prev) => !prev)}
                            className="text-[11px] font-medium text-[#4F6352] underline underline-offset-4 hover:text-[#3D4E40]"
                          >
                            {showManualUid ? m.hideManualUidLink : m.toggleManualUidLink}
                          </button>
                        </div>

                        {showManualUid && (
                          <form
                            onSubmit={handleAssignHost}
                            className="mt-3 grid grid-cols-1 gap-2 border-t border-[#DDD7C9]/60 pt-3 sm:grid-cols-12"
                          >
                            <input
                              type="text"
                              required
                              value={hostUid}
                              onChange={(e) => setHostUid(e.target.value)}
                              placeholder={m.hostUidPlaceholder}
                              className="h-9 border border-[#DDD7C9] bg-[#FAF8F3]/60 px-3 text-xs focus:border-[#4F6352] focus:outline-none sm:col-span-5"
                            />
                            <input
                              type="text"
                              value={hostUsername}
                              onChange={(e) => setHostUsername(e.target.value)}
                              placeholder={m.hostUsernamePlaceholder}
                              className="h-9 border border-[#DDD7C9] bg-[#FAF8F3]/60 px-3 text-xs focus:border-[#4F6352] focus:outline-none sm:col-span-3"
                            />
                            <input
                              type="text"
                              value={hostLabel}
                              onChange={(e) => setHostLabel(e.target.value)}
                              placeholder={m.hostLabelPlaceholder}
                              className="h-9 border border-[#DDD7C9] bg-[#FAF8F3]/60 px-3 text-xs focus:border-[#4F6352] focus:outline-none sm:col-span-2"
                            />
                            <button
                              type="submit"
                              disabled={isHostBusy}
                              className="h-9 border border-[#4F6352] px-3 text-xs font-medium text-[#4F6352] hover:bg-[#4F6352] hover:text-white whitespace-nowrap disabled:opacity-60 sm:col-span-2"
                            >
                              {m.assignHostBtn}
                            </button>
                          </form>
                        )}

                        {hostNotice && (
                          <p
                            role="status"
                            className={`mt-2.5 text-xs ${
                              hostNotice.type === 'success' ? 'text-[#4F6352]' : 'text-[#8C2F2B]'
                            }`}
                          >
                            {hostNotice.text}
                          </p>
                        )}

                        <div className="mt-4 divide-y divide-[#DDD7C9]/70 border-t border-[#DDD7C9]/70">
                          {hosts.length === 0 ? (
                            <p className="pt-3 text-xs text-[#5A625A]">{m.noHostsYet}</p>
                          ) : (
                            hosts.map((h) => (
                              <div
                                key={h.uid}
                                className="flex items-center justify-between gap-4 py-2.5 text-xs"
                              >
                                <div className="min-w-0">
                                  <span className="font-medium text-[#222622]">{h.username}</span>
                                  {h.label && (
                                    <span className="ml-2 text-[#5A625A]">· {h.label}</span>
                                  )}
                                  <p className="truncate font-mono text-[11px] text-[#5A625A]">
                                    {h.uid}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => void handleRemoveHost(h.uid)}
                                  className="shrink-0 text-xs font-medium text-[#8C2F2B] hover:underline"
                                >
                                  {m.removeHostBtn}
                                </button>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Google Sheets Integration Panel (Owner Only) */}
                  <div className="border border-[#DDD7C9] bg-white p-5 sm:p-6">
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                      <div className="flex items-start gap-3">
                        <FileSpreadsheet
                          className="mt-0.5 h-5 w-5 shrink-0 text-[#4F6352]"
                          aria-hidden="true"
                        />
                        <div>
                          <h3 className="font-display text-xl font-medium text-[#222622]">
                            {s.heading}
                          </h3>
                          <p className="mt-0.5 text-xs text-[#5A625A]">
                            {sheetConfig ? (
                              <>
                                {s.connectedPrefix}
                                <span className="font-medium text-[#222622]">
                                  {sheetConfig.sheetTitle}
                                </span>
                              </>
                            ) : (
                              s.notConnected
                            )}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {sheetConfig ? (
                          <>
                            <button
                              type="button"
                              onClick={() => setPendingSyncConfirm(true)}
                              disabled={isSheetBusy}
                              className="inline-flex h-10 items-center gap-1.5 bg-[#4F6352] px-4 text-xs font-medium text-white transition-colors hover:bg-[#3D4E40] whitespace-nowrap disabled:opacity-60"
                            >
                              {isSheetBusy ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <RefreshCw className="h-3.5 w-3.5" />
                              )}
                              <span>{isSheetBusy ? s.syncingBtn : s.syncBtn}</span>
                            </button>
                            <a
                              href={sheetConfig.spreadsheetUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex h-10 items-center gap-1.5 border border-[#DDD7C9] px-3.5 text-xs font-medium text-[#222622] transition-colors hover:border-[#4F6352] hover:text-[#4F6352] whitespace-nowrap"
                            >
                              <span>{s.openBtn}</span>
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => void handleCreateSheet()}
                            disabled={isSheetBusy}
                            className="inline-flex h-10 items-center gap-1.5 bg-[#4F6352] px-4 text-xs font-medium text-white transition-colors hover:bg-[#3D4E40] whitespace-nowrap disabled:opacity-60"
                          >
                            {isSheetBusy ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Plus className="h-3.5 w-3.5" />
                            )}
                            <span>{isSheetBusy ? s.creatingBtn : s.createBtn}</span>
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 flex flex-col gap-2 border-t border-[#DDD7C9]/70 pt-4 sm:flex-row">
                      <div className="relative flex-1">
                        <Link2
                          className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#5A625A]"
                          aria-hidden="true"
                        />
                        <input
                          type="text"
                          value={sheetInput}
                          onChange={(e) => setSheetInput(e.target.value)}
                          placeholder={s.linkPlaceholder}
                          className="h-9 w-full border border-[#DDD7C9] bg-[#FAF8F3]/60 pl-9 pr-3 text-xs text-[#222622] placeholder:text-[#5A625A]/70 focus:border-[#4F6352] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleLinkExistingSheet()}
                        disabled={isSheetBusy || !sheetInput.trim()}
                        className="inline-flex h-9 items-center justify-center border border-[#DDD7C9] px-4 text-xs font-medium text-[#222622] transition-colors hover:border-[#4F6352] hover:text-[#4F6352] whitespace-nowrap disabled:opacity-50"
                      >
                        {s.linkBtn}
                      </button>
                      {needsSheetReauth && (
                        <button
                          type="button"
                          onClick={() => void handleOwnerGoogleLogin()}
                          disabled={isSigningIn}
                          className="inline-flex h-9 items-center justify-center border border-[#B59352] px-4 text-xs font-medium text-[#222622] transition-colors hover:bg-[#FAF8F3] whitespace-nowrap"
                        >
                          {s.reconnectBtn}
                        </button>
                      )}
                    </div>

                    {sheetNotice && (
                      <p
                        role="status"
                        className={`mt-3 text-xs ${
                          sheetNotice.type === 'success' ? 'text-[#4F6352]' : 'text-[#8C2F2B]'
                        }`}
                      >
                        {sheetNotice.text}
                      </p>
                    )}
                  </div>
                </>
              )}

              {/* Summary KPIs (Shared for Client & Owner) */}
              <div className="grid grid-cols-2 divide-x divide-[#DDD7C9] border border-[#DDD7C9] bg-white lg:grid-cols-5">
                <div className="p-4">
                  <p className="text-xs tracking-[0.08em] text-[#5A625A] uppercase">
                    {m.kpiResponses}
                  </p>
                  <p className="mt-1 font-display text-3xl font-medium text-[#222622] tabular-nums">
                    {stats.totalResponses}
                  </p>
                </div>
                <div className="p-4">
                  <p className="text-xs tracking-[0.08em] text-[#5A625A] uppercase">
                    {m.kpiTotalGuests}
                  </p>
                  <p className="mt-1 font-display text-3xl font-medium text-[#4F6352] tabular-nums">
                    {stats.totalHeadcount}
                  </p>
                </div>
                <div className="border-t border-[#DDD7C9] p-4 lg:border-t-0">
                  <p className="text-xs tracking-[0.08em] text-[#5A625A] uppercase">
                    {m.kpiAttending}
                  </p>
                  <p className="mt-1 font-display text-3xl font-medium text-[#222622] tabular-nums">
                    {stats.attendingParties}
                  </p>
                </div>
                <div className="border-t border-[#DDD7C9] p-4 lg:border-t-0">
                  <p className="text-xs tracking-[0.08em] text-[#5A625A] uppercase">
                    {m.kpiPending}
                  </p>
                  <p className="mt-1 font-display text-3xl font-medium text-[#B59352] tabular-nums">
                    {stats.undecidedParties}
                  </p>
                </div>
                <div className="col-span-2 border-t border-[#DDD7C9] p-4 lg:col-span-1 lg:border-t-0">
                  <p className="text-xs tracking-[0.08em] text-[#5A625A] uppercase">
                    {m.kpiDeclined}
                  </p>
                  <p className="mt-1 font-display text-3xl font-medium text-[#5A625A] tabular-nums">
                    {stats.declinedParties}
                  </p>
                </div>
              </div>

              {/* Toolbar */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative">
                    <Search
                      className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#5A625A]"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder={m.searchPlaceholder}
                      className="h-10 w-60 border border-[#DDD7C9] bg-white pl-9 pr-3 text-sm text-[#222622] placeholder:text-[#5A625A]/70 focus:border-[#4F6352] focus:outline-none"
                    />
                  </div>

                  <div
                    role="tablist"
                    aria-label="Filter guests by status"
                    className="inline-flex flex-wrap border border-[#DDD7C9] bg-white p-0.5"
                  >
                    {(
                      [
                        { id: 'all', label: m.filterAll },
                        { id: 'yes', label: m.filterYes },
                        { id: 'unspecified', label: m.filterUnspecified },
                        { id: 'no', label: m.filterNo },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={statusFilter === tab.id}
                        onClick={() => setStatusFilter(tab.id)}
                        className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                          statusFilter === tab.id
                            ? 'bg-[#4F6352] text-white'
                            : 'text-[#5A625A] hover:text-[#222622]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => void loadWeddingData(selectedSlug, role)}
                    disabled={isLoading}
                    className="inline-flex h-10 items-center gap-1.5 border border-[#DDD7C9] bg-white px-3.5 text-xs font-medium text-[#222622] transition-colors hover:border-[#4F6352] hover:text-[#4F6352] whitespace-nowrap disabled:opacity-60"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                    <span>{m.refresh}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    disabled={rsvps.length === 0}
                    className="inline-flex h-10 items-center gap-1.5 border border-[#4F6352] bg-white px-4 text-xs font-medium text-[#4F6352] transition-colors hover:bg-[#4F6352] hover:text-white whitespace-nowrap disabled:opacity-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>{m.exportCsv}</span>
                  </button>
                </div>
              </div>

              {loadError && (
                <div
                  role="alert"
                  className="border border-[#8C2F2B]/30 bg-[#FDF3F2] px-4 py-3 text-sm text-[#7A2320]"
                >
                  {loadError}
                </div>
              )}

              {/* Guest Table */}
              <div className="overflow-x-auto border border-[#DDD7C9] bg-white">
                {isLoading && rsvps.length === 0 ? (
                  <div className="flex items-center justify-center py-16 text-sm text-[#5A625A]">
                    <Loader2 className="mr-2.5 h-4 w-4 animate-spin text-[#4F6352]" />
                    {m.loading}
                  </div>
                ) : filteredRsvps.length === 0 ? (
                  <div className="px-6 py-14 text-center">
                    <p className="font-display text-2xl font-medium text-[#222622]">
                      {rsvps.length === 0 ? m.emptyTitle : m.noMatchTitle}
                    </p>
                    <p className="mt-1.5 text-sm text-[#5A625A]">
                      {rsvps.length === 0 ? m.emptyDesc : m.noMatchDesc}
                    </p>
                  </div>
                ) : (
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#DDD7C9] bg-[#F2EFE7]/60 text-xs font-medium tracking-[0.08em] text-[#5A625A] uppercase">
                        <th className="px-4 py-3">{m.colGuest}</th>
                        <th className="px-4 py-3">{m.colStatus}</th>
                        <th className="px-4 py-3 text-right">{m.colGuests}</th>
                        <th className="px-4 py-3">{m.colNotes}</th>
                        <th className="px-4 py-3">{m.colSubmitted}</th>
                        {role === 'owner' && (
                          <th className="px-4 py-3 text-right">{m.colAction}</th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DDD7C9]/80">
                      {filteredRsvps.map((entry) => (
                        <tr key={entry.id} className="align-top hover:bg-[#FAF8F3]/60">
                          <td className="px-4 py-3.5">
                            <p className="font-medium text-[#222622]">{entry.fullName}</p>
                            {entry.email && (
                              <p className="mt-0.5 text-xs text-[#5A625A] break-all">
                                {entry.email}
                              </p>
                            )}
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <span
                              className={`text-xs font-medium ${
                                entry.attending === 'yes'
                                  ? 'text-[#4F6352]'
                                  : entry.attending === 'unspecified'
                                  ? 'text-[#8C6E2E]'
                                  : 'text-[#5A625A]'
                              }`}
                            >
                              {entry.attending === 'yes'
                                ? m.statusYes
                                : entry.attending === 'no'
                                ? m.statusNo
                                : m.statusUnspecified}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-right font-medium text-[#222622] tabular-nums">
                            {entry.guestCount}
                          </td>
                          <td className="max-w-xs px-4 py-3.5 text-xs leading-relaxed text-[#5A625A]">
                            {entry.notes || '—'}
                          </td>
                          <td className="px-4 py-3.5 text-xs text-[#5A625A] whitespace-nowrap tabular-nums">
                            {entry.submittedAt
                              ? entry.submittedAt.toLocaleDateString(undefined, {
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric',
                                })
                              : m.justNow}
                          </td>
                          {role === 'owner' && (
                            <td className="px-4 py-3.5 text-right">
                              <button
                                type="button"
                                onClick={() => setPendingDelete(entry)}
                                className="inline-flex h-8 w-8 items-center justify-center text-[#5A625A] transition-colors hover:bg-[#FDF3F2] hover:text-[#8C2F2B] focus-visible:outline-2 focus-visible:outline-[#4F6352]"
                                aria-label={`${m.confirmDelete} — ${entry.fullName}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Confirm before overwriting Google Sheet */}
      {pendingSyncConfirm && sheetConfig && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="sync-sheet-title"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#181B18]/60 p-4"
          onClick={() => setPendingSyncConfirm(false)}
        >
          <div
            className="w-full max-w-sm border border-[#DDD7C9] bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="sync-sheet-title" className="font-display text-2xl font-medium text-[#222622]">
              {s.syncConfirmTitle}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#5A625A]">
              {s.syncConfirmDesc(rsvps.length, sheetConfig.sheetTitle)}
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setPendingSyncConfirm(false)}
                className="min-h-[40px] border border-[#DDD7C9] px-4 py-2 text-xs font-medium text-[#222622] hover:border-[#4F6352]"
              >
                {m.cancel}
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmSync()}
                className="min-h-[40px] bg-[#4F6352] px-4 py-2 text-xs font-medium text-white hover:bg-[#3D4E40]"
              >
                {s.syncConfirmBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete RSVP Confirmation (Owner Only) */}
      {pendingDelete && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="delete-rsvp-title"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#181B18]/60 p-4"
          onClick={() => setPendingDelete(null)}
        >
          <div
            className="w-full max-w-sm border border-[#DDD7C9] bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="delete-rsvp-title" className="font-display text-2xl font-medium text-[#222622]">
              {m.deleteTitle}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#5A625A]">
              {m.deleteDescPrefix}
              <span className="font-medium text-[#222622]">{pendingDelete.fullName}</span>
              {m.deleteDescSuffix}
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                disabled={isDeleting}
                className="min-h-[40px] border border-[#DDD7C9] px-4 py-2 text-xs font-medium text-[#222622] hover:border-[#4F6352] disabled:opacity-60"
              >
                {m.cancel}
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmDelete()}
                disabled={isDeleting}
                className="min-h-[40px] bg-[#8C2F2B] px-4 py-2 text-xs font-medium text-white hover:bg-[#732522] disabled:opacity-60"
              >
                {isDeleting ? m.removing : m.confirmDelete}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
