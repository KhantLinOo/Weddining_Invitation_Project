import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Download,
  Loader2,
  LogOut,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  checkIsAuthorizedHost,
  deleteRsvpRecord,
  fetchRsvps,
  signInHostWithGoogle,
  signOutHost,
  subscribeToAuth,
  type RsvpRecord,
} from '../lib/firebase';
import { WEDDING } from '../lib/weddingConfig';

interface HostDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type StatusFilter = 'all' | 'yes' | 'no';

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (str.includes('"') || str.includes(',') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function HostDashboardModal({ isOpen, onClose }: HostDashboardModalProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [rsvps, setRsvps] = useState<RsvpRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [pendingDelete, setPendingDelete] = useState<RsvpRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadGuestList = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const records = await fetchRsvps();
      setRsvps(records);
    } catch (error) {
      console.error('Failed to load RSVP records:', error);
      setLoadError('Unable to load guest responses right now. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (pendingDelete) {
          setPendingDelete(null);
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
  }, [isOpen, onClose, pendingDelete]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    setIsCheckingAuth(true);
    const unsubscribe = subscribeToAuth(async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const hostOk = await checkIsAuthorizedHost(currentUser);
        setIsAuthorized(hostOk);
        setIsCheckingAuth(false);
        if (hostOk) {
          void loadGuestList();
        } else {
          setRsvps([]);
        }
      } else {
        setIsAuthorized(false);
        setRsvps([]);
        setIsCheckingAuth(false);
      }
    });

    return unsubscribe;
  }, [isOpen, loadGuestList]);

  const handleGoogleLogin = async () => {
    setIsSigningIn(true);
    setAuthNotice(null);
    try {
      await signInHostWithGoogle();
    } catch (error) {
      console.error('Google sign-in failed:', error);
      setAuthNotice('Sign-in was cancelled or blocked. Please allow pop-ups and try again.');
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    setAuthNotice(null);
    await signOutHost();
    setRsvps([]);
    setIsAuthorized(false);
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) {
      return;
    }
    setIsDeleting(true);
    try {
      await deleteRsvpRecord(pendingDelete.id);
      setRsvps((prev) => prev.filter((item) => item.id !== pendingDelete.id));
      setPendingDelete(null);
    } catch (error) {
      console.error('Delete RSVP failed:', error);
      setLoadError('Could not delete this RSVP entry. Please try again.');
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
      escapeCsvCell(r.attending === 'yes' ? 'Attending' : 'Declined'),
      escapeCsvCell(r.guestCount),
      escapeCsvCell(r.notes),
      escapeCsvCell(r.submittedAt ? r.submittedAt.toISOString() : ''),
    ]);
    const csv = [header.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'htin-lin-and-hnin-rsvps.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const stats = useMemo(() => {
    const totalResponses = rsvps.length;
    const attendingParties = rsvps.filter((r) => r.attending === 'yes').length;
    const declinedParties = totalResponses - attendingParties;
    const totalHeadcount = rsvps.reduce((sum, r) => sum + (r.attending === 'yes' ? r.guestCount : 0), 0);
    return { totalResponses, attendingParties, declinedParties, totalHeadcount };
  }, [rsvps]);

  const filteredRsvps = useMemo(() => {
    const needle = searchTerm.trim().toLowerCase();
    return rsvps.filter((item) => {
      if (statusFilter !== 'all' && item.attending !== statusFilter) {
        return false;
      }
      if (!needle) {
        return true;
      }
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
      aria-label="Host RSVP Attendance Dashboard"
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
            <p className="text-xs tracking-[0.16em] text-[#5A625A] uppercase">
              Host Attendance
            </p>
            <h2 className="font-display text-2xl font-medium text-[#222622]">
              {WEDDING.couple} Guest List
            </h2>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {user && (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex h-10 items-center gap-1.5 border border-[#DDD7C9] px-3 text-xs font-medium text-[#222622] transition-colors hover:border-[#4F6352] hover:text-[#4F6352] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#4F6352]"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="flex h-10 w-10 items-center justify-center text-[#222622] transition-colors hover:bg-[#F2EFE7] focus-visible:outline-2 focus-visible:outline-[#4F6352]"
              aria-label="Close host dashboard"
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
              <p className="mt-3 text-sm">Checking Google sign-in...</p>
            </div>
          ) : !user ? (
            <div className="mx-auto max-w-md py-12 text-center">
              <h3 className="font-display text-3xl font-medium text-[#222622]">
                Sign in to manage RSVPs
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#5A625A]">
                Guest names, email addresses, and notes are kept private. Sign in with the
                authorized host Google account to review attendance and export your guest list for
                Google Sheets.
              </p>

              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={handleGoogleLogin}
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
                  <span>{isSigningIn ? 'Signing in...' : 'Sign in with Google'}</span>
                </button>
              </div>

              {authNotice && (
                <p className="mt-4 text-xs text-[#8C2F2B]" role="alert">
                  {authNotice}
                </p>
              )}
            </div>
          ) : !isAuthorized ? (
            <div className="mx-auto max-w-md py-12 text-center">
              <h3 className="font-display text-3xl font-medium text-[#222622]">
                Host access required
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#5A625A]">
                You are signed in as <span className="font-medium text-[#222622]">{user.email}</span>,
                which does not have host permission to view guest RSVP details.
              </p>
              <button
                type="button"
                onClick={handleSignOut}
                className="mt-6 inline-flex min-h-[44px] items-center justify-center bg-[#4F6352] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#3D4E40] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F6352]"
              >
                Switch Google Account
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Summary KPIs */}
              <div className="grid grid-cols-2 divide-x divide-[#DDD7C9] border border-[#DDD7C9] bg-white lg:grid-cols-4">
                <div className="p-5">
                  <p className="text-xs tracking-[0.12em] text-[#5A625A] uppercase">
                    Responses
                  </p>
                  <p className="mt-1 font-display text-3xl font-medium text-[#222622] tabular-nums">
                    {stats.totalResponses}
                  </p>
                </div>
                <div className="p-5">
                  <p className="text-xs tracking-[0.12em] text-[#5A625A] uppercase">
                    Total Guests
                  </p>
                  <p className="mt-1 font-display text-3xl font-medium text-[#4F6352] tabular-nums">
                    {stats.totalHeadcount}
                  </p>
                </div>
                <div className="border-t border-[#DDD7C9] p-5 lg:border-t-0">
                  <p className="text-xs tracking-[0.12em] text-[#5A625A] uppercase">
                    Attending
                  </p>
                  <p className="mt-1 font-display text-3xl font-medium text-[#222622] tabular-nums">
                    {stats.attendingParties}
                  </p>
                </div>
                <div className="border-t border-[#DDD7C9] p-5 lg:border-t-0">
                  <p className="text-xs tracking-[0.12em] text-[#5A625A] uppercase">
                    Declined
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
                      placeholder="Search guest or email..."
                      className="h-10 w-60 border border-[#DDD7C9] bg-white pl-9 pr-3 text-sm text-[#222622] placeholder:text-[#5A625A]/70 focus:border-[#4F6352] focus:outline-none"
                    />
                  </div>

                  <div
                    role="tablist"
                    aria-label="Filter guests by status"
                    className="inline-flex border border-[#DDD7C9] bg-white p-0.5"
                  >
                    {(
                      [
                        { id: 'all', label: 'All' },
                        { id: 'yes', label: 'Attending' },
                        { id: 'no', label: 'Declined' },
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
                    onClick={() => void loadGuestList()}
                    disabled={isLoading}
                    className="inline-flex h-10 items-center gap-1.5 border border-[#DDD7C9] bg-white px-3.5 text-xs font-medium text-[#222622] transition-colors hover:border-[#4F6352] hover:text-[#4F6352] whitespace-nowrap disabled:opacity-60"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                    <span>Refresh</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    disabled={rsvps.length === 0}
                    className="inline-flex h-10 items-center gap-1.5 bg-[#4F6352] px-4 text-xs font-medium text-white transition-colors hover:bg-[#3D4E40] whitespace-nowrap disabled:opacity-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Export CSV</span>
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

              {/* Table */}
              <div className="overflow-x-auto border border-[#DDD7C9] bg-white">
                {isLoading && rsvps.length === 0 ? (
                  <div className="flex items-center justify-center py-16 text-sm text-[#5A625A]">
                    <Loader2 className="mr-2.5 h-4 w-4 animate-spin text-[#4F6352]" />
                    Loading guest responses...
                  </div>
                ) : filteredRsvps.length === 0 ? (
                  <div className="px-6 py-14 text-center">
                    <p className="font-display text-2xl font-medium text-[#222622]">
                      {rsvps.length === 0 ? 'No RSVPs yet' : 'No matching guests'}
                    </p>
                    <p className="mt-1.5 text-sm text-[#5A625A]">
                      {rsvps.length === 0
                        ? 'Guest submissions will appear here as soon as invitations are answered.'
                        : 'Try clearing your search term or switching the status filter.'}
                    </p>
                  </div>
                ) : (
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#DDD7C9] bg-[#F2EFE7]/60 text-xs font-medium tracking-[0.1em] text-[#5A625A] uppercase">
                        <th className="px-4 py-3">Guest</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Guests</th>
                        <th className="px-4 py-3">Notes</th>
                        <th className="px-4 py-3">Submitted</th>
                        <th className="px-4 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DDD7C9]/80">
                      {filteredRsvps.map((entry) => (
                        <tr key={entry.id} className="align-top hover:bg-[#FAF8F3]/60">
                          <td className="px-4 py-3.5">
                            <p className="font-medium text-[#222622]">{entry.fullName}</p>
                            <p className="mt-0.5 text-xs text-[#5A625A] break-all">
                              {entry.email}
                            </p>
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <span
                              className={`text-xs font-medium ${
                                entry.attending === 'yes' ? 'text-[#4F6352]' : 'text-[#5A625A]'
                              }`}
                            >
                              {entry.attending === 'yes' ? 'Attending' : 'Declined'}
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
                              : 'Just now'}
                          </td>
                          <td className="px-4 py-3.5 text-right">
                            <button
                              type="button"
                              onClick={() => setPendingDelete(entry)}
                              className="inline-flex h-8 w-8 items-center justify-center text-[#5A625A] transition-colors hover:bg-[#FDF3F2] hover:text-[#8C2F2B] focus-visible:outline-2 focus-visible:outline-[#4F6352]"
                              aria-label={`Remove RSVP from ${entry.fullName}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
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

      {/* Explicit delete confirmation modal */}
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
              Remove this RSVP?
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#5A625A]">
              This will permanently remove the attendance response from{' '}
              <span className="font-medium text-[#222622]">{pendingDelete.fullName}</span>. This
              action cannot be undone.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                disabled={isDeleting}
                className="min-h-[40px] border border-[#DDD7C9] px-4 py-2 text-xs font-medium text-[#222622] hover:border-[#4F6352] disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmDelete()}
                disabled={isDeleting}
                className="min-h-[40px] bg-[#8C2F2B] px-4 py-2 text-xs font-medium text-white hover:bg-[#732522] disabled:opacity-60"
              >
                {isDeleting ? 'Removing...' : 'Remove RSVP'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
