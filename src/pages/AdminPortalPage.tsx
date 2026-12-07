import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Check,
  Clock,
  LogOut,
  Plus,
  Search,
  Shield,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import {
  deleteFaqEntry,
  deleteHaircutDesign,
  deleteReviewEntry,
  deleteServiceItem,
  fetchAllBookingsAdmin,
  fetchContactMessagesAdmin,
  fetchReviews,
  saveFaqEntry,
  saveHaircutDesign,
  saveReviewEntry,
  saveServiceItem,
  saveStudioConfig,
  saveStudioContent,
  updateBookingAdmin,
  updateContactMessageStatus,
} from '../lib/studioApi';
import {
  BookingRecord,
  BookingStatus,
  ContactMessage,
  FaqEntry,
  HaircutCategory,
  HaircutDesign,
  MaintenanceLevel,
  ReviewEntry,
  ServiceCategory,
  ServiceItem,
  StudioConfig,
  StudioContent,
} from '../types/studio';

type AdminTab = 'dashboard' | 'bookings' | 'haircuts' | 'services' | 'availability' | 'content';

const CATEGORIES: HaircutCategory[] = [
  'Fade Haircuts',
  'Classic Haircuts',
  'Modern Haircuts',
  'Short Haircuts',
  'Medium and Long Hair',
  'Trending and Special Styles',
  'Beard and Hair Combinations',
];

const SERVICE_CATEGORIES: ServiceCategory[] = [
  'Haircut',
  'Beard Styling',
  'Hair & Beard Combo',
  'Hair Styling',
  'Grooming',
];

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxWidth = 720;
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unsupported'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Failed reading file'));
    reader.readAsDataURL(file);
  });
}

export const AdminPortalPage: React.FC = () => {
  const {
    user,
    authReady,
    isAdmin,
    signInAdmin,
    signOutAdmin,
    haircuts,
    services,
    config,
    content,
    faqs,
    refreshPublicData,
  } = useStudio();

  const [tab, setTab] = useState<AdminTab>('dashboard');
  const [passcodeMode, setPasscodeMode] = useState<'loading' | 'unclaimed' | 'claimed' | 'env'>('loading');
  const [adminBearerToken, setAdminBearerToken] = useState<string | null>(null);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [passcodeConfirm, setPasscodeConfirm] = useState('');
  const [passcodeError, setPasscodeError] = useState('');
  const [passcodeSubmitting, setPasscodeSubmitting] = useState(false);

  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [allReviews, setAllReviews] = useState<ReviewEntry[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [statusBanner, setStatusBanner] = useState('');
  const [errorBanner, setErrorBanner] = useState('');
  const [busy, setBusy] = useState(false);

  // Bookings filters
  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingDateFilter, setBookingDateFilter] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState<'ALL' | BookingStatus>('ALL');
  const [rescheduleTarget, setRescheduleTarget] = useState<BookingRecord | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleTime, setRescheduleTime] = useState('');

  // Haircuts management
  const [haircutSearch, setHaircutSearch] = useState('');
  const [editingHaircut, setEditingHaircut] = useState<HaircutDesign | null>(null);

  // Services management
  const [editingService, setEditingService] = useState<ServiceItem | null>(null);

  // Availability draft
  const [configDraft, setConfigDraft] = useState<StudioConfig>(config);
  const [newBarberName, setNewBarberName] = useState('');
  const [newBlockedDate, setNewBlockedDate] = useState('');

  // Content, FAQ & Review drafts
  const [contentDraft, setContentDraft] = useState<StudioContent>(content);
  const [newMilestone, setNewMilestone] = useState({ year: '', title: '', detail: '' });
  const [newTeamMember, setNewTeamMember] = useState({ name: '', role: '', specialty: '' });
  const [newFaq, setNewFaq] = useState({ question: '', answer: '', category: 'Booking' });
  const [newReview, setNewReview] = useState({
    authorName: '',
    serviceLabel: '',
    rating: 5,
    comment: '',
    published: true,
  });

  useEffect(() => {
    setConfigDraft(config);
  }, [config]);

  useEffect(() => {
    setContentDraft(content);
  }, [content]);

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const [bks, revs, msgs] = await Promise.all([
        fetchAllBookingsAdmin(),
        fetchReviews(true),
        fetchContactMessagesAdmin(),
      ]);
      setBookings(bks);
      setAllReviews(revs);
      setMessages(msgs);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to load admin records.');
    }
  }, [isAdmin]);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData]);

  const notify = (msg: string) => {
    setErrorBanner('');
    setStatusBanner(msg);
    setTimeout(() => setStatusBanner(''), 4000);
  };

  // KPI Metrics
  const todayStr = new Date().toISOString().slice(0, 10);
  const kpis = useMemo(() => {
    const total = bookings.length;
    const todays = bookings.filter((b) => b.date === todayStr).length;
    const pending = bookings.filter((b) => b.status === 'Pending').length;
    const confirmed = bookings.filter((b) => b.status === 'Confirmed').length;
    const completed = bookings.filter((b) => b.status === 'Completed').length;
    const cancelled = bookings.filter(
      (b) => b.status === 'Cancelled' || b.status === 'Rejected'
    ).length;
    const upcoming = bookings
      .filter((b) => (b.status === 'Pending' || b.status === 'Confirmed') && b.date >= todayStr)
      .sort((a, b) => `${a.date}${a.timeSlot}`.localeCompare(`${b.date}${b.timeSlot}`))
      .slice(0, 8);
    return { total, todays, pending, confirmed, completed, cancelled, upcoming };
  }, [bookings, todayStr]);

  const filteredBookings = useMemo(() => {
    const q = bookingSearch.trim().toLowerCase();
    return bookings.filter((b) => {
      if (bookingStatusFilter !== 'ALL' && b.status !== bookingStatusFilter) return false;
      if (bookingDateFilter && b.date !== bookingDateFilter) return false;
      if (!q) return true;
      return (
        b.bookingCode.toLowerCase().includes(q) ||
        b.customerName.toLowerCase().includes(q) ||
        b.customerPhone.toLowerCase().includes(q)
      );
    });
  }, [bookings, bookingSearch, bookingDateFilter, bookingStatusFilter]);

  const filteredHaircuts = useMemo(() => {
    const q = haircutSearch.trim().toLowerCase();
    if (!q) return haircuts;
    return haircuts.filter(
      (h) => h.name.toLowerCase().includes(q) || h.category.toLowerCase().includes(q)
    );
  }, [haircuts, haircutSearch]);

  useEffect(() => {
    let cancelled = false;
    async function checkPasscodeMode() {
      try {
        const res = await fetch('/api/admin/passcode-status');
        const data = (await res.json()) as { mode?: 'unclaimed' | 'claimed' | 'env' };
        if (!cancelled && data.mode) {
          setPasscodeMode(data.mode);
        }
      } catch {
        if (!cancelled) setPasscodeMode('env');
      }
    }
    void checkPasscodeMode();
    return () => {
      cancelled = true;
    };
  }, []);

  const handlePasscodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasscodeError('');

    if (passcodeMode === 'unclaimed') {
      if (passcodeInput.trim().length < 6) {
        setPasscodeError('Choose a passcode of at least 6 characters.');
        return;
      }
      if (passcodeInput !== passcodeConfirm) {
        setPasscodeError('Passcodes do not match.');
        return;
      }
      setPasscodeSubmitting(true);
      try {
        const res = await fetch('/api/admin/claim-passcode', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ passcode: passcodeInput.trim() }),
        });
        const data = (await res.json()) as { token?: string; error?: string };
        if (!res.ok || !data.token) {
          setPasscodeError(data.error || 'Could not save passcode.');
          return;
        }
        setAdminBearerToken(data.token);
        setPasscodeMode('claimed');
        setPasscodeInput('');
        setPasscodeConfirm('');
      } catch {
        setPasscodeError('Unable to reach authentication server.');
      } finally {
        setPasscodeSubmitting(false);
      }
      return;
    }

    setPasscodeSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput.trim() }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setPasscodeError(data.error || 'Incorrect admin passcode.');
        return;
      }
      setAdminBearerToken(data.token);
      setPasscodeInput('');
    } catch {
      setPasscodeError('Unable to verify passcode right now.');
    } finally {
      setPasscodeSubmitting(false);
    }
  };

  if (!authReady || passcodeMode === 'loading') {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#101010] text-[#A7A7A7]">
        Verifying session...
      </main>
    );
  }

  if (!adminBearerToken) {
    return (
      <main className="flex min-h-[80vh] items-center justify-center bg-[#101010] px-4 py-16">
        <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#171717] p-8">
          <Shield className="mx-auto h-10 w-10 text-[#C7A46A]" aria-hidden="true" />
          <h1 className="mt-4 text-center font-display text-3xl font-bold text-[#F5F5F5]">
            {passcodeMode === 'unclaimed'
              ? 'Set Admin Passcode'
              : 'SRKDOST Admin Login'}
          </h1>
          <p className="mt-2 text-center text-sm text-[#A7A7A7]">
            {passcodeMode === 'unclaimed'
              ? 'First-run setup: create your studio admin passcode. For production, configure ADMIN_PASSCODE in Settings > Secrets.'
              : 'Enter your server-verified studio admin passcode to unlock the Admin Portal.'}
          </p>

          <form onSubmit={handlePasscodeSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-passcode" className="block text-xs font-medium text-[#A7A7A7]">
                Admin Passcode
              </label>
              <input
                id="admin-passcode"
                type="password"
                required
                autoComplete="current-password"
                value={passcodeInput}
                onChange={(e) => setPasscodeInput(e.target.value)}
                placeholder="Enter passcode"
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#101010] px-3.5 py-2.5 text-sm text-[#F5F5F5] focus:border-[#C7A46A] focus:outline-none"
              />
            </div>

            {passcodeMode === 'unclaimed' && (
              <div>
                <label htmlFor="admin-passcode-confirm" className="block text-xs font-medium text-[#A7A7A7]">
                  Confirm Passcode
                </label>
                <input
                  id="admin-passcode-confirm"
                  type="password"
                  required
                  value={passcodeConfirm}
                  onChange={(e) => setPasscodeConfirm(e.target.value)}
                  placeholder="Re-enter passcode"
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#101010] px-3.5 py-2.5 text-sm text-[#F5F5F5] focus:border-[#C7A46A] focus:outline-none"
                />
              </div>
            )}

            {passcodeError && <p className="text-xs text-red-400">{passcodeError}</p>}

            <button
              type="submit"
              disabled={passcodeSubmitting}
              className="w-full rounded-lg bg-[#C7A46A] px-6 py-3 text-sm font-semibold text-[#101010] hover:bg-[#D4B47E] disabled:opacity-60"
            >
              {passcodeSubmitting
                ? 'Verifying...'
                : passcodeMode === 'unclaimed'
                ? 'Save Passcode & Continue'
                : 'Verify Passcode'}
            </button>
          </form>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="flex min-h-[80vh] items-center justify-center bg-[#101010] px-4 py-16">
        <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#171717] p-8 text-center">
          <Shield className="mx-auto h-10 w-10 text-[#C7A46A]" aria-hidden="true" />
          <h1 className="mt-4 font-display text-3xl font-bold text-[#F5F5F5]">
            Connect Studio Account
          </h1>
          <p className="mt-2 text-sm text-[#A7A7A7]">
            Passcode verified. Now sign in with your authorized studio Google account to unlock Firestore database writes.
          </p>
          <button
            type="button"
            onClick={() => void signInAdmin()}
            className="mt-6 w-full rounded-lg bg-[#C7A46A] px-6 py-3 text-sm font-semibold text-[#101010] hover:bg-[#D4B47E]"
          >
            Sign In with Google
          </button>
        </div>
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="flex min-h-[80vh] items-center justify-center bg-[#101010] px-4 py-16">
        <div className="w-full max-w-md rounded-2xl border border-red-400/30 bg-[#171717] p-8 text-center">
          <Shield className="mx-auto h-10 w-10 text-red-400" aria-hidden="true" />
          <h1 className="mt-4 font-display text-2xl font-bold text-[#F5F5F5]">
            Administrator Access Required
          </h1>
          <p className="mt-2 text-sm text-[#A7A7A7]">
            Signed in as <span className="text-[#F5F5F5]">{user.email}</span>, which is not authorized for SRKDOST Admin Portal access.
          </p>
          <button
            type="button"
            onClick={() => {
              setAdminBearerToken(null);
              void signOutAdmin();
            }}
            className="mt-6 inline-flex items-center gap-2 rounded-lg border border-white/15 px-5 py-2.5 text-sm font-semibold text-[#F5F5F5] hover:border-[#C7A46A]"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </main>
    );
  }

  const handleBookingStatus = async (b: BookingRecord, status: BookingStatus) => {
    setBusy(true);
    try {
      await updateBookingAdmin(b, { status });
      await loadAdminData();
      notify(`Booking ${b.bookingCode} updated to ${status}.`);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmReschedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rescheduleTarget || !rescheduleDate || !rescheduleTime) return;
    setBusy(true);
    try {
      await updateBookingAdmin(rescheduleTarget, {
        date: rescheduleDate,
        timeSlot: rescheduleTime,
        status: 'Confirmed',
      });
      setRescheduleTarget(null);
      await loadAdminData();
      notify(`Booking ${rescheduleTarget.bookingCode} rescheduled to ${rescheduleDate} ${rescheduleTime}.`);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Reschedule failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveHaircut = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingHaircut) return;
    setBusy(true);
    try {
      await saveHaircutDesign(editingHaircut);
      await refreshPublicData();
      setEditingHaircut(null);
      notify(`Saved haircut design "${editingHaircut.name}".`);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed saving haircut.');
    } finally {
      setBusy(false);
    }
  };

  const handleHaircutPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingHaircut) return;
    try {
      const dataUrl = await compressImageFile(file);
      setEditingHaircut({
        ...editingHaircut,
        imageUrl: dataUrl,
        imageIsPlaceholder: false,
      });
    } catch {
      setErrorBanner('Could not process image file. Please select a valid JPG or PNG.');
    }
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingService) return;
    setBusy(true);
    try {
      await saveServiceItem(editingService);
      await refreshPublicData();
      setEditingService(null);
      notify(`Saved service "${editingService.name}".`);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed saving service.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveAvailability = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await saveStudioConfig(configDraft);
      await refreshPublicData();
      notify('Studio availability & scheduling rules updated.');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed saving availability.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveContent = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await saveStudioContent(contentDraft);
      await refreshPublicData();
      notify('Studio content saved.');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed saving content.');
    } finally {
      setBusy(false);
    }
  };

  const handleAddFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFaq.question.trim() || !newFaq.answer.trim()) return;
    setBusy(true);
    try {
      const item: FaqEntry = {
        id: `faq-${Date.now()}`,
        question: newFaq.question.trim(),
        answer: newFaq.answer.trim(),
        category: newFaq.category.trim() || 'General',
        sortOrder: faqs.length + 1,
        active: true,
      };
      await saveFaqEntry(item);
      await refreshPublicData();
      setNewFaq({ question: '', answer: '', category: 'Booking' });
      notify('FAQ entry published.');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed adding FAQ.');
    } finally {
      setBusy(false);
    }
  };

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReview.authorName.trim() || !newReview.comment.trim()) return;
    setBusy(true);
    try {
      await saveReviewEntry({
        id: `rev-${Date.now()}`,
        authorName: newReview.authorName.trim(),
        serviceLabel: newReview.serviceLabel.trim(),
        rating: Number(newReview.rating),
        comment: newReview.comment.trim(),
        published: newReview.published,
      });
      await loadAdminData();
      await refreshPublicData();
      setNewReview({
        authorName: '',
        serviceLabel: '',
        rating: 5,
        comment: '',
        published: true,
      });
      notify('Customer review saved.');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed saving review.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#101010] py-10 text-[#F5F5F5]">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* Admin Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-[#C7A46A] uppercase">
              Studio Operations
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold text-[#F5F5F5]">
              SRKDOST Admin Portal
            </h1>
            <p className="mt-1 text-xs text-[#A7A7A7]">Signed in as {user.email}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setAdminBearerToken(null);
              void signOutAdmin();
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2 text-xs font-semibold text-[#F5F5F5] hover:border-[#C7A46A] self-start sm:self-auto"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Logout
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-6 flex flex-wrap gap-2 border-b border-white/10 pb-4">
          {(
            [
              { id: 'dashboard', label: 'Dashboard' },
              { id: 'bookings', label: `Bookings (${bookings.length})` },
              { id: 'haircuts', label: `Haircuts (${haircuts.filter((h) => h.active).length})` },
              { id: 'services', label: `Services (${services.length})` },
              { id: 'availability', label: 'Availability' },
              { id: 'content', label: 'Content, Reviews & Inbox' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                tab === t.id
                  ? 'bg-[#C7A46A] text-[#101010]'
                  : 'border border-white/10 bg-[#171717] text-[#A7A7A7] hover:text-[#F5F5F5]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {statusBanner && (
          <div className="mt-4 rounded-lg border border-emerald-400/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
            {statusBanner}
          </div>
        )}
        {errorBanner && (
          <div className="mt-4 rounded-lg border border-red-400/40 bg-red-500/10 px-4 py-3 text-xs text-red-300">
            {errorBanner}
          </div>
        )}

        {/* TAB 1: DASHBOARD */}
        {tab === 'dashboard' && (
          <section className="mt-8 space-y-8">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
              {[
                { label: 'Total Bookings', value: kpis.total },
                { label: "Today's Bookings", value: kpis.todays },
                { label: 'Pending', value: kpis.pending },
                { label: 'Confirmed', value: kpis.confirmed },
                { label: 'Completed', value: kpis.completed },
                { label: 'Cancelled / Rejected', value: kpis.cancelled },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-white/10 bg-[#171717] p-5"
                >
                  <p className="text-xs text-[#A7A7A7]">{stat.label}</p>
                  <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-[#F5F5F5]">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#171717] p-6">
              <h2 className="font-display text-xl font-semibold text-[#F5F5F5]">
                Upcoming Appointments
              </h2>
              {kpis.upcoming.length === 0 ? (
                <p className="mt-4 text-sm text-[#A7A7A7]">
                  No upcoming pending or confirmed appointments yet.
                </p>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-white/10 text-[#A7A7A7]">
                      <tr>
                        <th className="py-2.5 pr-4">Booking ID</th>
                        <th className="py-2.5 pr-4">Client</th>
                        <th className="py-2.5 pr-4">Style &amp; Service</th>
                        <th className="py-2.5 pr-4">Date &amp; Time</th>
                        <th className="py-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {kpis.upcoming.map((b) => (
                        <tr key={b.bookingCode}>
                          <td className="py-3 pr-4 font-mono text-[#C7A46A]">{b.bookingCode}</td>
                          <td className="py-3 pr-4 font-medium text-[#F5F5F5]">{b.customerName}</td>
                          <td className="py-3 pr-4 text-[#A7A7A7]">
                            {b.haircutName} · {b.serviceName}
                          </td>
                          <td className="py-3 pr-4 font-mono tabular-nums text-[#F5F5F5]">
                            {b.date} {b.timeSlot}
                          </td>
                          <td className="py-3 font-medium text-[#F5F5F5]">{b.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        )}

        {/* TAB 2: BOOKINGS */}
        {tab === 'bookings' && (
          <section className="mt-8 space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#A7A7A7]" />
                <input
                  type="search"
                  value={bookingSearch}
                  onChange={(e) => setBookingSearch(e.target.value)}
                  placeholder="Search by Booking ID, name, or phone..."
                  className="w-full rounded-lg border border-white/10 bg-[#171717] py-2 pr-3 pl-9 text-xs text-[#F5F5F5] focus:border-[#C7A46A] focus:outline-none"
                />
              </div>
              <input
                type="date"
                value={bookingDateFilter}
                onChange={(e) => setBookingDateFilter(e.target.value)}
                className="rounded-lg border border-white/10 bg-[#171717] px-3 py-2 font-mono text-xs text-[#F5F5F5]"
              />
              <select
                value={bookingStatusFilter}
                onChange={(e) => setBookingStatusFilter(e.target.value as 'ALL' | BookingStatus)}
                className="rounded-lg border border-white/10 bg-[#171717] px-3 py-2 text-xs text-[#F5F5F5]"
              >
                <option value="ALL">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>

            {filteredBookings.length === 0 ? (
              <div className="rounded-xl border border-white/10 bg-[#171717] p-8 text-center text-sm text-[#A7A7A7]">
                No bookings found matching your filters.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredBookings.map((b) => (
                  <div
                    key={b.bookingCode}
                    className="rounded-xl border border-white/10 bg-[#171717] p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-3 text-xs">
                          <span className="font-mono font-semibold text-[#C7A46A]">
                            {b.bookingCode}
                          </span>
                          <span className="text-[#A7A7A7]">·</span>
                          <span className="font-semibold text-[#F5F5F5]">{b.status}</span>
                          {b.cancelRequested && (
                            <span className="text-red-300">· Customer requested cancellation</span>
                          )}
                          {b.rescheduleRequested && (
                            <span className="text-amber-300">
                              · Reschedule note: {b.rescheduleNote || 'Requested'}
                            </span>
                          )}
                        </div>
                        <h3 className="mt-1.5 text-base font-semibold text-[#F5F5F5]">
                          {b.customerName}{' '}
                          <span className="font-mono text-xs font-normal text-[#A7A7A7]">
                            ({b.customerPhone})
                          </span>
                        </h3>
                        <p className="mt-1 text-xs text-[#A7A7A7]">
                          {b.serviceName} · Style: <span className="text-[#F5F5F5]">{b.haircutName}</span> · Barber: {b.barberName}
                        </p>
                        <p className="mt-1 font-mono text-xs tabular-nums text-[#C7A46A]">
                          {b.date} at {b.timeSlot}
                        </p>
                        {b.notes && (
                          <p className="mt-2 text-xs text-[#A7A7A7]">Notes: {b.notes}</p>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {b.status === 'Pending' && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleBookingStatus(b, 'Confirmed')}
                            className="rounded-lg bg-[#C7A46A] px-3 py-1.5 text-xs font-semibold text-[#101010] hover:bg-[#D4B47E]"
                          >
                            Confirm
                          </button>
                        )}
                        {(b.status === 'Pending' || b.status === 'Confirmed') && (
                          <>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => {
                                setRescheduleTarget(b);
                                setRescheduleDate(b.date);
                                setRescheduleTime(b.timeSlot);
                              }}
                              className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-[#F5F5F5] hover:border-[#C7A46A]"
                            >
                              Reschedule
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void handleBookingStatus(b, 'Completed')}
                              className="rounded-lg border border-emerald-400/40 px-3 py-1.5 text-xs font-medium text-emerald-300 hover:bg-emerald-500/15"
                            >
                              Mark Completed
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                void handleBookingStatus(
                                  b,
                                  b.status === 'Pending' ? 'Rejected' : 'Cancelled'
                                )
                              }
                              className="rounded-lg border border-red-400/40 px-3 py-1.5 text-xs font-medium text-red-300 hover:bg-red-500/15"
                            >
                              {b.status === 'Pending' ? 'Reject' : 'Cancel'}
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAB 3: HAIRCUTS (70) */}
        {tab === 'haircuts' && (
          <section className="mt-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#A7A7A7]" />
                <input
                  type="search"
                  value={haircutSearch}
                  onChange={(e) => setHaircutSearch(e.target.value)}
                  placeholder="Search 70 haircut designs..."
                  className="w-full rounded-lg border border-white/10 bg-[#171717] py-2 pr-3 pl-9 text-xs text-[#F5F5F5] focus:border-[#C7A46A] focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={() =>
                  setEditingHaircut({
                    id: `custom-${Date.now()}`,
                    name: '',
                    category: 'Modern Haircuts',
                    description: '',
                    hairType: 'All Hair Types',
                    maintenanceLevel: 'Medium',
                    imageUrl: '',
                    imageIsPlaceholder: true,
                    featured: false,
                    active: true,
                    sortOrder: haircuts.length + 1,
                    silhouetteProfile: {
                      fadeHeight: 0.45,
                      topVolume: 0.6,
                      lengthBack: 0.2,
                      partStyle: 'textured',
                      hasBeard: false,
                      beardThickness: 0,
                      accentAngle: 25,
                    },
                  })
                }
                className="inline-flex items-center gap-2 rounded-lg bg-[#C7A46A] px-4 py-2 text-xs font-semibold text-[#101010] hover:bg-[#D4B47E]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add Haircut Design
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredHaircuts.map((h) => (
                <div
                  key={h.id}
                  className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#171717] p-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] text-[#A7A7A7]">
                          #{h.sortOrder} · {h.category}
                        </p>
                        <h3 className="mt-0.5 font-display text-lg font-semibold text-[#F5F5F5]">
                          {h.name}
                        </h3>
                      </div>
                      <span className="text-[11px] font-medium text-[#C7A46A]">
                        {h.active ? 'Active' : 'Hidden'}
                        {h.featured ? ' · Featured' : ''}
                      </span>
                    </div>
                    <p className="mt-2 line-clamp-2 text-xs text-[#A7A7A7]">{h.description}</p>
                    <p className="mt-2 text-[11px] text-[#A7A7A7]">
                      {h.hairType} · {h.maintenanceLevel}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-3">
                    <button
                      type="button"
                      onClick={() => setEditingHaircut(h)}
                      className="rounded-md border border-white/15 px-3 py-1.5 text-xs font-medium text-[#F5F5F5] hover:border-[#C7A46A]"
                    >
                      Edit / Photo
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        void saveHaircutDesign({ ...h, featured: !h.featured }).then(() =>
                          refreshPublicData()
                        )
                      }
                      className="rounded-md border border-white/15 px-3 py-1.5 text-xs font-medium text-[#C7A46A] hover:border-[#C7A46A]"
                    >
                      {h.featured ? 'Unfeature' : 'Feature'}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        void saveHaircutDesign({ ...h, active: !h.active }).then(() =>
                          refreshPublicData()
                        )
                      }
                      className="rounded-md border border-white/15 px-3 py-1.5 text-xs font-medium text-[#A7A7A7] hover:text-[#F5F5F5]"
                    >
                      {h.active ? 'Hide' : 'Show'}
                    </button>
                    {h.id.startsWith('custom-') && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          void deleteHaircutDesign(h.id).then(() => refreshPublicData())
                        }
                        aria-label={`Delete ${h.name}`}
                        className="rounded-md border border-red-400/30 p-1.5 text-red-300 hover:bg-red-500/15"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB 4: SERVICES */}
        {tab === 'services' && (
          <section className="mt-8 space-y-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#A7A7A7]">
                Configure INR (₹) pricing, session durations, and visibility for every studio service.
              </p>
              <button
                type="button"
                onClick={() =>
                  setEditingService({
                    id: `svc-${Date.now()}`,
                    name: '',
                    category: 'Haircut',
                    description: '',
                    durationMinutes: 30,
                    priceInr: null,
                    active: true,
                    sortOrder: services.length + 1,
                  })
                }
                className="inline-flex items-center gap-2 rounded-lg bg-[#C7A46A] px-4 py-2 text-xs font-semibold text-[#101010] hover:bg-[#D4B47E]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add Service
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {services.map((s) => (
                <div
                  key={s.id}
                  className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#171717] p-5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs text-[#C7A46A]">{s.category}</p>
                        <h3 className="mt-1 font-display text-xl font-semibold text-[#F5F5F5]">
                          {s.name}
                        </h3>
                      </div>
                      <span className="text-xs text-[#A7A7A7]">
                        {s.active ? 'Active' : 'Disabled'}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-[#A7A7A7]">{s.description}</p>
                    <p className="mt-3 font-mono text-sm tabular-nums text-[#F5F5F5]">
                      {s.priceInr != null ? `₹${s.priceInr}` : 'Price unset'} ·{' '}
                      {s.durationMinutes != null ? `${s.durationMinutes} mins` : 'Duration unset'}
                    </p>
                  </div>

                  <div className="mt-4 flex gap-2 border-t border-white/10 pt-3">
                    <button
                      type="button"
                      onClick={() => setEditingService(s)}
                      className="rounded-md border border-white/15 px-3 py-1.5 text-xs font-medium text-[#F5F5F5] hover:border-[#C7A46A]"
                    >
                      Edit Price &amp; Details
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        void deleteServiceItem(s.id).then(() => refreshPublicData())
                      }
                      className="rounded-md border border-red-400/30 px-3 py-1.5 text-xs font-medium text-red-300 hover:bg-red-500/15"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB 5: AVAILABILITY */}
        {tab === 'availability' && (
          <form onSubmit={handleSaveAvailability} className="mt-8 max-w-3xl space-y-6">
            <div className="rounded-2xl border border-white/10 bg-[#171717] p-6 space-y-5">
              <h2 className="font-display text-xl font-semibold text-[#F5F5F5]">
                Working Days, Hours &amp; Slot Duration
              </h2>

              <div>
                <p className="text-xs font-medium text-[#A7A7A7]">Working Days</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {WEEKDAYS.map((day, idx) => {
                    const enabled = configDraft.workingDays.includes(idx);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() =>
                          setConfigDraft((prev) => ({
                            ...prev,
                            workingDays: enabled
                              ? prev.workingDays.filter((d) => d !== idx)
                              : [...prev.workingDays, idx].sort(),
                          }))
                        }
                        className={`rounded-lg px-3.5 py-2 text-xs font-semibold ${
                          enabled
                            ? 'bg-[#C7A46A] text-[#101010]'
                            : 'border border-white/15 bg-[#101010] text-[#A7A7A7]'
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-4">
                <div>
                  <label className="block text-xs text-[#A7A7A7]">Opening Time</label>
                  <input
                    type="time"
                    value={configDraft.openHour}
                    onChange={(e) => setConfigDraft({ ...configDraft, openHour: e.target.value })}
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#101010] px-3 py-2 font-mono text-xs text-[#F5F5F5]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#A7A7A7]">Closing Time</label>
                  <input
                    type="time"
                    value={configDraft.closeHour}
                    onChange={(e) => setConfigDraft({ ...configDraft, closeHour: e.target.value })}
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#101010] px-3 py-2 font-mono text-xs text-[#F5F5F5]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#A7A7A7]">Slot Duration (min)</label>
                  <input
                    type="number"
                    min={15}
                    max={180}
                    value={configDraft.slotDurationMinutes}
                    onChange={(e) =>
                      setConfigDraft({
                        ...configDraft,
                        slotDurationMinutes: Number(e.target.value) || 30,
                      })
                    }
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#101010] px-3 py-2 font-mono text-xs text-[#F5F5F5]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#A7A7A7]">Buffer Time (min)</label>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    value={configDraft.bufferMinutes}
                    onChange={(e) =>
                      setConfigDraft({
                        ...configDraft,
                        bufferMinutes: Number(e.target.value) || 0,
                      })
                    }
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#101010] px-3 py-2 font-mono text-xs text-[#F5F5F5]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-6 border-t border-white/10 pt-4 text-xs">
                <label className="flex items-center gap-2 text-[#F5F5F5]">
                  <input
                    type="checkbox"
                    checked={configDraft.requireAdminApproval}
                    onChange={(e) =>
                      setConfigDraft({ ...configDraft, requireAdminApproval: e.target.checked })
                    }
                    className="accent-[#C7A46A]"
                  />
                  Require Admin Approval (new bookings start as Pending)
                </label>
                <label className="flex items-center gap-2 text-[#F5F5F5]">
                  <input
                    type="checkbox"
                    checked={configDraft.allowCustomerReschedule}
                    onChange={(e) =>
                      setConfigDraft({ ...configDraft, allowCustomerReschedule: e.target.checked })
                    }
                    className="accent-[#C7A46A]"
                  />
                  Allow Customer Cancel/Reschedule Requests
                </label>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-[#171717] p-6">
                <h3 className="font-display text-lg font-semibold text-[#F5F5F5]">Barbers</h3>
                <div className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={newBarberName}
                    onChange={(e) => setNewBarberName(e.target.value)}
                    placeholder="Add barber name..."
                    className="flex-1 rounded-lg border border-white/15 bg-[#101010] px-3 py-2 text-xs text-[#F5F5F5]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newBarberName.trim()) return;
                      setConfigDraft((prev) => ({
                        ...prev,
                        barbers: [...prev.barbers, newBarberName.trim()],
                      }));
                      setNewBarberName('');
                    }}
                    className="rounded-lg bg-[#C7A46A] px-3 py-2 text-xs font-semibold text-[#101010]"
                  >
                    Add
                  </button>
                </div>
                <ul className="mt-4 space-y-2 text-xs">
                  {configDraft.barbers.map((barber, i) => (
                    <li
                      key={`${barber}-${i}`}
                      className="flex items-center justify-between rounded-lg bg-[#101010] px-3 py-2"
                    >
                      <span>{barber}</span>
                      {configDraft.barbers.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setConfigDraft((prev) => ({
                              ...prev,
                              barbers: prev.barbers.filter((_, idx) => idx !== i),
                            }))
                          }
                          className="text-red-300 hover:underline"
                        >
                          Remove
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#171717] p-6">
                <h3 className="font-display text-lg font-semibold text-[#F5F5F5]">
                  Blocked Dates / Holidays
                </h3>
                <div className="mt-3 flex gap-2">
                  <input
                    type="date"
                    value={newBlockedDate}
                    onChange={(e) => setNewBlockedDate(e.target.value)}
                    className="flex-1 rounded-lg border border-white/15 bg-[#101010] px-3 py-2 font-mono text-xs text-[#F5F5F5]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newBlockedDate || configDraft.blockedDates.includes(newBlockedDate)) return;
                      setConfigDraft((prev) => ({
                        ...prev,
                        blockedDates: [...prev.blockedDates, newBlockedDate].sort(),
                      }));
                      setNewBlockedDate('');
                    }}
                    className="rounded-lg bg-[#C7A46A] px-3 py-2 text-xs font-semibold text-[#101010]"
                  >
                    Block
                  </button>
                </div>
                <ul className="mt-4 space-y-2 text-xs">
                  {configDraft.blockedDates.length === 0 ? (
                    <li className="text-[#A7A7A7]">No holiday dates blocked.</li>
                  ) : (
                    configDraft.blockedDates.map((d) => (
                      <li
                        key={d}
                        className="flex items-center justify-between rounded-lg bg-[#101010] px-3 py-2 font-mono"
                      >
                        <span>{d}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setConfigDraft((prev) => ({
                              ...prev,
                              blockedDates: prev.blockedDates.filter((item) => item !== d),
                            }))
                          }
                          className="font-sans text-red-300 hover:underline"
                        >
                          Unblock
                        </button>
                      </li>
                    ))
                  )}
                </ul>
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="rounded-lg bg-[#C7A46A] px-6 py-3 text-sm font-semibold text-[#101010] hover:bg-[#D4B47E]"
            >
              Save Availability Settings
            </button>
          </form>
        )}

        {/* TAB 6: CONTENT, REVIEWS, FAQ, INBOX */}
        {tab === 'content' && (
          <section className="mt-8 space-y-10">
            {/* Business Info & About Story */}
            <form
              onSubmit={handleSaveContent}
              className="rounded-2xl border border-white/10 bg-[#171717] p-6 space-y-5"
            >
              <h2 className="font-display text-2xl font-semibold text-[#F5F5F5]">
                Business Details, Story &amp; Contact Info
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs text-[#A7A7A7]">Tagline</label>
                  <input
                    type="text"
                    value={contentDraft.tagline}
                    onChange={(e) => setContentDraft({ ...contentDraft, tagline: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#101010] px-3 py-2 text-xs text-[#F5F5F5]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#A7A7A7]">
                    Verified Founding Year (leave blank if unverified)
                  </label>
                  <input
                    type="text"
                    value={contentDraft.foundingYear}
                    onChange={(e) =>
                      setContentDraft({ ...contentDraft, foundingYear: e.target.value })
                    }
                    placeholder="e.g., 2021"
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#101010] px-3 py-2 text-xs text-[#F5F5F5]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#A7A7A7]">Hero Headline</label>
                  <input
                    type="text"
                    value={contentDraft.heroHeadline}
                    onChange={(e) =>
                      setContentDraft({ ...contentDraft, heroHeadline: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#101010] px-3 py-2 text-xs text-[#F5F5F5]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#A7A7A7]">Studio Email</label>
                  <input
                    type="email"
                    value={contentDraft.email}
                    onChange={(e) => setContentDraft({ ...contentDraft, email: e.target.value })}
                    placeholder="owner@srkdost.com"
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#101010] px-3 py-2 text-xs text-[#F5F5F5]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#A7A7A7]">Studio Address</label>
                  <input
                    type="text"
                    value={contentDraft.address}
                    onChange={(e) => setContentDraft({ ...contentDraft, address: e.target.value })}
                    placeholder="Verified street address"
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#101010] px-3 py-2 text-xs text-[#F5F5F5]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#A7A7A7]">Opening Hours Display</label>
                  <input
                    type="text"
                    value={contentDraft.openingHoursDisplay}
                    onChange={(e) =>
                      setContentDraft({ ...contentDraft, openingHoursDisplay: e.target.value })
                    }
                    placeholder="e.g., Mon–Sun 10:00 AM – 8:00 PM"
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#101010] px-3 py-2 text-xs text-[#F5F5F5]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#A7A7A7]">About SRKDOST Story</label>
                <textarea
                  rows={3}
                  value={contentDraft.aboutStory}
                  onChange={(e) => setContentDraft({ ...contentDraft, aboutStory: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-white/15 bg-[#101010] px-3 py-2 text-xs text-[#F5F5F5]"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs text-[#A7A7A7]">Mission</label>
                  <textarea
                    rows={3}
                    value={contentDraft.mission}
                    onChange={(e) => setContentDraft({ ...contentDraft, mission: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#101010] px-3 py-2 text-xs text-[#F5F5F5]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#A7A7A7]">Vision</label>
                  <textarea
                    rows={3}
                    value={contentDraft.vision}
                    onChange={(e) => setContentDraft({ ...contentDraft, vision: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#101010] px-3 py-2 text-xs text-[#F5F5F5]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#A7A7A7]">Philosophy</label>
                  <textarea
                    rows={3}
                    value={contentDraft.philosophy}
                    onChange={(e) =>
                      setContentDraft({ ...contentDraft, philosophy: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#101010] px-3 py-2 text-xs text-[#F5F5F5]"
                  />
                </div>
              </div>

              {/* Milestones Quick Add */}
              <div className="border-t border-white/10 pt-4">
                <p className="text-xs font-semibold text-[#F5F5F5]">Business Milestones</p>
                <div className="mt-2 grid gap-2 sm:grid-cols-4">
                  <input
                    type="text"
                    placeholder="Year"
                    value={newMilestone.year}
                    onChange={(e) => setNewMilestone({ ...newMilestone, year: e.target.value })}
                    className="rounded-lg border border-white/15 bg-[#101010] px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Milestone title"
                    value={newMilestone.title}
                    onChange={(e) => setNewMilestone({ ...newMilestone, title: e.target.value })}
                    className="rounded-lg border border-white/15 bg-[#101010] px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Detail"
                    value={newMilestone.detail}
                    onChange={(e) => setNewMilestone({ ...newMilestone, detail: e.target.value })}
                    className="rounded-lg border border-white/15 bg-[#101010] px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newMilestone.year || !newMilestone.title) return;
                      setContentDraft((prev) => ({
                        ...prev,
                        milestones: [...prev.milestones, newMilestone],
                      }));
                      setNewMilestone({ year: '', title: '', detail: '' });
                    }}
                    className="rounded-lg border border-[#C7A46A] px-3 py-2 text-xs font-semibold text-[#C7A46A]"
                  >
                    Add Milestone
                  </button>
                </div>
                {contentDraft.milestones.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {contentDraft.milestones.map((m, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 rounded-lg bg-[#101010] px-3 py-1.5 text-xs"
                      >
                        <span>
                          {m.year}: {m.title}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setContentDraft((prev) => ({
                              ...prev,
                              milestones: prev.milestones.filter((_, i) => i !== idx),
                            }))
                          }
                          className="text-red-300"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Team Quick Add */}
              <div className="border-t border-white/10 pt-4">
                <p className="text-xs font-semibold text-[#F5F5F5]">Team Members</p>
                <div className="mt-2 grid gap-2 sm:grid-cols-4">
                  <input
                    type="text"
                    placeholder="Stylist name"
                    value={newTeamMember.name}
                    onChange={(e) => setNewTeamMember({ ...newTeamMember, name: e.target.value })}
                    className="rounded-lg border border-white/15 bg-[#101010] px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Role"
                    value={newTeamMember.role}
                    onChange={(e) => setNewTeamMember({ ...newTeamMember, role: e.target.value })}
                    className="rounded-lg border border-white/15 bg-[#101010] px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Specialty"
                    value={newTeamMember.specialty}
                    onChange={(e) =>
                      setNewTeamMember({ ...newTeamMember, specialty: e.target.value })
                    }
                    className="rounded-lg border border-white/15 bg-[#101010] px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newTeamMember.name || !newTeamMember.role) return;
                      setContentDraft((prev) => ({
                        ...prev,
                        teamMembers: [...prev.teamMembers, newTeamMember],
                      }));
                      setNewTeamMember({ name: '', role: '', specialty: '' });
                    }}
                    className="rounded-lg border border-[#C7A46A] px-3 py-2 text-xs font-semibold text-[#C7A46A]"
                  >
                    Add Member
                  </button>
                </div>
                {contentDraft.teamMembers.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {contentDraft.teamMembers.map((tm, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 rounded-lg bg-[#101010] px-3 py-1.5 text-xs"
                      >
                        <span>
                          {tm.name} ({tm.role})
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setContentDraft((prev) => ({
                              ...prev,
                              teamMembers: prev.teamMembers.filter((_, i) => i !== idx),
                            }))
                          }
                          className="text-red-300"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={busy}
                className="rounded-lg bg-[#C7A46A] px-6 py-2.5 text-xs font-semibold text-[#101010] hover:bg-[#D4B47E]"
              >
                Publish Content Changes
              </button>
            </form>

            {/* Reviews Manager */}
            <div className="rounded-2xl border border-white/10 bg-[#171717] p-6">
              <h2 className="font-display text-2xl font-semibold text-[#F5F5F5]">
                Verified Customer Reviews
              </h2>
              <form onSubmit={handleAddReview} className="mt-4 grid gap-3 sm:grid-cols-4">
                <input
                  type="text"
                  placeholder="Client name"
                  value={newReview.authorName}
                  onChange={(e) => setNewReview({ ...newReview, authorName: e.target.value })}
                  className="rounded-lg border border-white/15 bg-[#101010] px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Service / Style"
                  value={newReview.serviceLabel}
                  onChange={(e) => setNewReview({ ...newReview, serviceLabel: e.target.value })}
                  className="rounded-lg border border-white/15 bg-[#101010] px-3 py-2 text-xs"
                />
                <select
                  value={newReview.rating}
                  onChange={(e) => setNewReview({ ...newReview, rating: Number(e.target.value) })}
                  className="rounded-lg border border-white/15 bg-[#101010] px-3 py-2 text-xs"
                >
                  {[5, 4, 3, 2, 1].map((r) => (
                    <option key={r} value={r}>
                      {r} Stars
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  disabled={busy}
                  className="rounded-lg bg-[#C7A46A] px-4 py-2 text-xs font-semibold text-[#101010]"
                >
                  Publish Review
                </button>
                <textarea
                  rows={2}
                  placeholder="Genuine client feedback..."
                  value={newReview.comment}
                  onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                  className="sm:col-span-4 rounded-lg border border-white/15 bg-[#101010] px-3 py-2 text-xs"
                />
              </form>

              <div className="mt-4 space-y-2">
                {allReviews.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between gap-4 rounded-lg bg-[#101010] px-4 py-3 text-xs"
                  >
                    <div>
                      <span className="font-semibold text-[#F5F5F5]">{r.authorName}</span> ({r.rating}★) —{' '}
                      <span className="text-[#A7A7A7]">{r.comment}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        void deleteReviewEntry(r.id).then(() => {
                          void loadAdminData();
                          void refreshPublicData();
                        })
                      }
                      className="text-red-300 hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* FAQ Manager */}
            <div className="rounded-2xl border border-white/10 bg-[#171717] p-6">
              <h2 className="font-display text-2xl font-semibold text-[#F5F5F5]">FAQ Entries</h2>
              <form onSubmit={handleAddFaq} className="mt-4 grid gap-3 sm:grid-cols-4">
                <input
                  type="text"
                  placeholder="Question"
                  value={newFaq.question}
                  onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })}
                  className="sm:col-span-2 rounded-lg border border-white/15 bg-[#101010] px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Category"
                  value={newFaq.category}
                  onChange={(e) => setNewFaq({ ...newFaq, category: e.target.value })}
                  className="rounded-lg border border-white/15 bg-[#101010] px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="rounded-lg bg-[#C7A46A] px-4 py-2 text-xs font-semibold text-[#101010]"
                >
                  Add FAQ
                </button>
                <textarea
                  rows={2}
                  placeholder="Answer"
                  value={newFaq.answer}
                  onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })}
                  className="sm:col-span-4 rounded-lg border border-white/15 bg-[#101010] px-3 py-2 text-xs"
                />
              </form>

              <div className="mt-4 space-y-2">
                {faqs.map((f) => (
                  <div
                    key={f.id}
                    className="flex items-center justify-between gap-4 rounded-lg bg-[#101010] px-4 py-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#F5F5F5]">{f.question}</p>
                      <p className="mt-0.5 text-[#A7A7A7]">{f.answer}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void deleteFaqEntry(f.id).then(() => refreshPublicData())}
                      className="text-red-300 hover:underline shrink-0"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Contact Inbox */}
            <div className="rounded-2xl border border-white/10 bg-[#171717] p-6">
              <h2 className="font-display text-2xl font-semibold text-[#F5F5F5]">
                Contact Enquiries ({messages.length})
              </h2>
              {messages.length === 0 ? (
                <p className="mt-3 text-xs text-[#A7A7A7]">No contact form enquiries yet.</p>
              ) : (
                <div className="mt-4 space-y-3">
                  {messages.map((m) => (
                    <div
                      key={m.id}
                      className="flex flex-wrap items-start justify-between gap-4 rounded-lg bg-[#101010] p-4 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#F5F5F5]">
                          {m.subject} · <span className="text-[#C7A46A]">{m.name}</span> ({m.contactInfo})
                        </p>
                        <p className="mt-1 text-[#A7A7A7]">{m.message}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          void updateContactMessageStatus(
                            m.id,
                            m.status === 'Resolved' ? 'New' : 'Resolved'
                          ).then(() => loadAdminData())
                        }
                        className="inline-flex items-center gap-1 rounded-md border border-white/15 px-3 py-1.5 text-xs text-[#F5F5F5]"
                      >
                        <Check className="h-3.5 w-3.5 text-[#C7A46A]" />
                        {m.status === 'Resolved' ? 'Resolved' : 'Mark Resolved'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}
      </div>

      {/* Edit Haircut Modal */}
      {editingHaircut && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSaveHaircut}
            className="w-full max-w-lg rounded-2xl border border-white/15 bg-[#171717] p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-semibold text-[#F5F5F5]">
                Edit Haircut Design
              </h3>
              <button
                type="button"
                onClick={() => setEditingHaircut(null)}
                className="text-[#A7A7A7] hover:text-[#F5F5F5]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs text-[#A7A7A7]">Name *</label>
                <input
                  type="text"
                  required
                  value={editingHaircut.name}
                  onChange={(e) => setEditingHaircut({ ...editingHaircut, name: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-white/15 bg-[#101010] px-3 py-2 text-xs text-[#F5F5F5]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A7A7A7]">Category *</label>
                <select
                  value={editingHaircut.category}
                  onChange={(e) =>
                    setEditingHaircut({
                      ...editingHaircut,
                      category: e.target.value as HaircutCategory,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-white/15 bg-[#101010] px-3 py-2 text-xs text-[#F5F5F5]"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#A7A7A7]">Suitable Hair Type *</label>
                <input
                  type="text"
                  required
                  value={editingHaircut.hairType}
                  onChange={(e) =>
                    setEditingHaircut({ ...editingHaircut, hairType: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-white/15 bg-[#101010] px-3 py-2 text-xs text-[#F5F5F5]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A7A7A7]">Maintenance Level</label>
                <select
                  value={editingHaircut.maintenanceLevel}
                  onChange={(e) =>
                    setEditingHaircut({
                      ...editingHaircut,
                      maintenanceLevel: e.target.value as MaintenanceLevel,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-white/15 bg-[#101010] px-3 py-2 text-xs text-[#F5F5F5]"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#A7A7A7]">Description *</label>
              <textarea
                rows={3}
                required
                value={editingHaircut.description}
                onChange={(e) =>
                  setEditingHaircut({ ...editingHaircut, description: e.target.value })
                }
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#101010] px-3 py-2 text-xs text-[#F5F5F5]"
              />
            </div>

            <div>
              <label className="block text-xs text-[#A7A7A7]">
                Upload Haircut Photo (auto-compressed) or Image URL
              </label>
              <div className="mt-1.5 flex items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#C7A46A]/60 px-3 py-2 text-xs font-semibold text-[#C7A46A] hover:bg-[#C7A46A]/10">
                  <Upload className="h-3.5 w-3.5" />
                  Upload Photo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleHaircutPhotoUpload}
                    className="hidden"
                  />
                </label>
                {editingHaircut.imageUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      setEditingHaircut({
                        ...editingHaircut,
                        imageUrl: '',
                        imageIsPlaceholder: true,
                      })
                    }
                    className="text-xs text-red-300 hover:underline"
                  >
                    Revert to Sample Reference
                  </button>
                )}
              </div>
              <input
                type="text"
                value={editingHaircut.imageUrl ?? ''}
                onChange={(e) =>
                  setEditingHaircut({
                    ...editingHaircut,
                    imageUrl: e.target.value,
                    imageIsPlaceholder: !e.target.value.trim(),
                  })
                }
                placeholder="https://... or uploaded image data"
                className="mt-2 w-full rounded-lg border border-white/15 bg-[#101010] px-3 py-2 text-xs text-[#F5F5F5]"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditingHaircut(null)}
                className="rounded-lg border border-white/15 px-4 py-2 text-xs text-[#A7A7A7]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="rounded-lg bg-[#C7A46A] px-5 py-2 text-xs font-semibold text-[#101010]"
              >
                Save Design
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Service Modal */}
      {editingService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSaveService}
            className="w-full max-w-md rounded-2xl border border-white/15 bg-[#171717] p-6 space-y-4"
          >
            <h3 className="font-display text-xl font-semibold text-[#F5F5F5]">Edit Service</h3>
            <div>
              <label className="block text-xs text-[#A7A7A7]">Service Name *</label>
              <input
                type="text"
                required
                value={editingService.name}
                onChange={(e) => setEditingService({ ...editingService, name: e.target.value })}
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#101010] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A7A7A7]">Category</label>
              <select
                value={editingService.category}
                onChange={(e) =>
                  setEditingService({
                    ...editingService,
                    category: e.target.value as ServiceCategory,
                  })
                }
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#101010] px-3 py-2 text-xs"
              >
                {SERVICE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#A7A7A7]">Price (INR ₹)</label>
                <input
                  type="number"
                  min={0}
                  value={editingService.priceInr ?? ''}
                  onChange={(e) =>
                    setEditingService({
                      ...editingService,
                      priceInr: e.target.value === '' ? null : Number(e.target.value),
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-white/15 bg-[#101010] px-3 py-2 font-mono text-xs"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A7A7A7]">Duration (mins)</label>
                <input
                  type="number"
                  min={5}
                  value={editingService.durationMinutes ?? ''}
                  onChange={(e) =>
                    setEditingService({
                      ...editingService,
                      durationMinutes: e.target.value === '' ? null : Number(e.target.value),
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-white/15 bg-[#101010] px-3 py-2 font-mono text-xs"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-[#A7A7A7]">Description *</label>
              <textarea
                rows={3}
                required
                value={editingService.description}
                onChange={(e) =>
                  setEditingService({ ...editingService, description: e.target.value })
                }
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#101010] px-3 py-2 text-xs"
              />
            </div>
            <label className="flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={editingService.active}
                onChange={(e) =>
                  setEditingService({ ...editingService, active: e.target.checked })
                }
                className="accent-[#C7A46A]"
              />
              Service Enabled
            </label>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditingService(null)}
                className="rounded-lg border border-white/15 px-4 py-2 text-xs text-[#A7A7A7]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="rounded-lg bg-[#C7A46A] px-5 py-2 text-xs font-semibold text-[#101010]"
              >
                Save Service
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleConfirmReschedule}
            className="w-full max-w-sm rounded-2xl border border-white/15 bg-[#171717] p-6 space-y-4"
          >
            <h3 className="font-display text-xl font-semibold text-[#F5F5F5]">
              Reschedule {rescheduleTarget.bookingCode}
            </h3>
            <div>
              <label className="block text-xs text-[#A7A7A7]">New Date</label>
              <input
                type="date"
                required
                value={rescheduleDate}
                onChange={(e) => setRescheduleDate(e.target.value)}
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#101010] px-3 py-2 font-mono text-xs"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A7A7A7]">New Time (HH:MM)</label>
              <div className="mt-1 flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#C7A46A]" />
                <input
                  type="time"
                  required
                  value={rescheduleTime}
                  onChange={(e) => setRescheduleTime(e.target.value)}
                  className="w-full rounded-lg border border-white/15 bg-[#101010] px-3 py-2 font-mono text-xs"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setRescheduleTarget(null)}
                className="rounded-lg border border-white/15 px-4 py-2 text-xs text-[#A7A7A7]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="rounded-lg bg-[#C7A46A] px-5 py-2 text-xs font-semibold text-[#101010]"
              >
                Save New Time
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
};
