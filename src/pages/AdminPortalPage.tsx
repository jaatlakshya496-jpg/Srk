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
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useStudio } from '../context/StudioContext';
import { PageEnter, STUDIO_EASE } from '../components/MotionPrimitives';
import { SeoHead } from '../components/SeoHead';
import { getFriendlyErrorMessage, uploadHaircutImageToStorage } from '../lib/firebase';
import {
  deleteFaqEntry,
  deleteHaircutDesign,
  deleteReviewEntry,
  deleteServiceItem,
  fetchAllBookingsAdmin,
  fetchContactMessagesAdmin,
  fetchReviews,
  safeReadJson,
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

function localTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const renderAt = (maxWidth: number, quality: number) => {
          const scale = Math.min(1, maxWidth / img.width);
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext('2d');
          if (!ctx) return null;
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          return canvas.toDataURL('image/jpeg', quality);
        };
        const firstPass = renderAt(720, 0.78);
        if (!firstPass) {
          reject(new Error('Canvas unsupported'));
          return;
        }
        if (firstPass.length <= 540000) {
          resolve(firstPass);
          return;
        }
        const secondPass = renderAt(520, 0.56);
        if (!secondPass || secondPass.length > 580000) {
          reject(new Error('Image too large after compression'));
          return;
        }
        resolve(secondPass);
      };
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Failed reading file'));
    reader.readAsDataURL(file);
  });
}

const AdminPortalInner: React.FC = () => {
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

  const shouldReduce = useReducedMotion();
  const [tab, setTab] = useState<AdminTab>('dashboard');
  const [passcodeMode, setPasscodeMode] = useState<'loading' | 'unclaimed' | 'claimed' | 'env'>('loading');
  const [adminBearerToken, setAdminBearerToken] = useState<string | null>(null);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [passcodeConfirm, setPasscodeConfirm] = useState('');
  const [passcodeError, setPasscodeError] = useState('');
  const [passcodeSubmitting, setPasscodeSubmitting] = useState(false);
  const [googleSignInLoading, setGoogleSignInLoading] = useState(false);
  const [googleSignInError, setGoogleSignInError] = useState('');

  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [allReviews, setAllReviews] = useState<ReviewEntry[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [statusBanner, setStatusBanner] = useState('');
  const [errorBanner, setErrorBanner] = useState('');
  const [busy, setBusy] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<{
    title: string;
    detail: string;
    confirmLabel: string;
    action: () => Promise<void>;
  } | null>(null);

  const [passcodeRotate, setPasscodeRotate] = useState({
    currentPasscode: '',
    newPasscode: '',
    confirmNewPasscode: '',
  });
  const [rotatingPasscode, setRotatingPasscode] = useState(false);

  // Bookings filters
  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingDateFilter, setBookingDateFilter] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState<'ALL' | BookingStatus>('ALL');
  const [rescheduleTarget, setRescheduleTarget] = useState<BookingRecord | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleTime, setRescheduleTime] = useState('');
  const [rescheduleBarber, setRescheduleBarber] = useState('');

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
      setErrorBanner(getFriendlyErrorMessage(err, 'Failed to load admin records.'));
    }
  }, [isAdmin]);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData]);

  useEffect(() => {
    if (!editingHaircut && !editingService && !rescheduleTarget && !deleteConfirm) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setEditingHaircut(null);
        setEditingService(null);
        setRescheduleTarget(null);
        setDeleteConfirm(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editingHaircut, editingService, rescheduleTarget, deleteConfirm]);

  const notify = (msg: string) => {
    setErrorBanner('');
    setStatusBanner(msg);
    setTimeout(() => setStatusBanner(''), 4000);
  };

  // KPI Metrics
  const todayStr = localTodayIsoDate();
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
    async function checkPasscodeModeAndSession() {
      try {
        const [statusRes, sessionRes] = await Promise.all([
          fetch('/api/admin/passcode-status', { credentials: 'include' }),
          fetch('/api/admin/verify-session', { method: 'POST', credentials: 'include' }),
        ]);
        const statusData = await safeReadJson<{ mode?: 'unclaimed' | 'claimed' | 'env' }>(statusRes);
        const sessionData = await safeReadJson<{ valid?: boolean }>(sessionRes);

        if (!cancelled) {
          setPasscodeMode(statusRes.ok && statusData.mode ? statusData.mode : 'env');
          if (sessionRes.ok && sessionData.valid) {
            setAdminBearerToken('cookie-session');
          }
        }
      } catch {
        if (!cancelled) setPasscodeMode('env');
      }
    }
    void checkPasscodeModeAndSession();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleAdminLogout = async () => {
    try {
      await fetch('/api/admin/logout', {
        method: 'POST',
        credentials: 'include',
        headers:
          adminBearerToken && adminBearerToken !== 'cookie-session'
            ? { Authorization: `Bearer ${adminBearerToken}` }
            : undefined,
      });
    } catch {
      // ignore network error on logout cleanup
    }
    setAdminBearerToken(null);
    await signOutAdmin();
  };

  const handlePasscodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasscodeError('');

    if (passcodeMode === 'unclaimed') {
      if (passcodeInput.trim().length < 8) {
        setPasscodeError('Choose a strong passcode of at least 8 characters.');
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
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ passcode: passcodeInput.trim() }),
        });
        const data = await safeReadJson<{ token?: string; error?: string }>(res);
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
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput.trim() }),
      });
      const data = await safeReadJson<{ token?: string; error?: string }>(res);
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
      <main className="flex min-h-[70vh] items-center justify-center bg-[#0C0B0A] text-[#A89F91]">
        Verifying session...
      </main>
    );
  }

  if (!adminBearerToken) {
    return (
      <PageEnter className="flex min-h-[80vh] items-center justify-center bg-[#0C0B0A] px-4 py-16">
        <div className="w-full max-w-md rounded-2xl border border-[#E8DFD1]/10 bg-[#141210] p-8">
          <Shield className="mx-auto h-10 w-10 text-[#D4AF6A]" aria-hidden="true" />
          <h1 className="mt-4 text-center font-display text-3xl font-bold text-[#F5F1EA]">
            {passcodeMode === 'unclaimed'
              ? 'Set Admin Passcode'
              : 'SRKDOST Admin Login'}
          </h1>
          <p className="mt-2 text-center text-sm text-[#A89F91]">
            {passcodeMode === 'unclaimed'
              ? 'First-run setup: create your studio admin passcode. For production, configure ADMIN_PASSCODE in Settings > Secrets.'
              : 'Enter your server-verified studio admin passcode to unlock the Admin Portal.'}
          </p>

          <form onSubmit={handlePasscodeSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-passcode" className="block text-xs font-medium text-[#A89F91]">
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
                className="mt-1.5 w-full rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3.5 py-2.5 text-sm text-[#F5F1EA] focus:border-[#D4AF6A] focus:outline-none"
              />
            </div>

            {passcodeMode === 'unclaimed' && (
              <div>
                <label htmlFor="admin-passcode-confirm" className="block text-xs font-medium text-[#A89F91]">
                  Confirm Passcode
                </label>
                <input
                  id="admin-passcode-confirm"
                  type="password"
                  required
                  value={passcodeConfirm}
                  onChange={(e) => setPasscodeConfirm(e.target.value)}
                  placeholder="Re-enter passcode"
                  className="mt-1.5 w-full rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3.5 py-2.5 text-sm text-[#F5F1EA] focus:border-[#D4AF6A] focus:outline-none"
                />
              </div>
            )}

            {passcodeError && <p className="text-xs text-red-400">{passcodeError}</p>}

            <button
              type="submit"
              disabled={passcodeSubmitting}
              className="w-full rounded-lg bg-[#D4AF6A] px-6 py-3 text-sm font-semibold text-[#0C0B0A] hover:bg-[#E5C585] disabled:opacity-60"
            >
              {passcodeSubmitting
                ? 'Verifying...'
                : passcodeMode === 'unclaimed'
                ? 'Save Passcode & Continue'
                : 'Verify Passcode'}
            </button>
          </form>
        </div>
      </PageEnter>
    );
  }

  if (!user) {
    const handleGoogleConnect = async () => {
      if (googleSignInLoading) return;
      setGoogleSignInError('');
      setGoogleSignInLoading(true);
      try {
        await signInAdmin();
      } catch (err) {
        setGoogleSignInError(
          getFriendlyErrorMessage(err, 'Unable to sign in with Google right now.')
        );
      } finally {
        setGoogleSignInLoading(false);
      }
    };

    return (
      <PageEnter className="flex min-h-[80vh] items-center justify-center bg-[#0C0B0A] px-4 py-16">
        <div className="w-full max-w-md rounded-2xl border border-[#E8DFD1]/10 bg-[#141210] p-8 text-center">
          <Shield className="mx-auto h-10 w-10 text-[#D4AF6A]" aria-hidden="true" />
          <h1 className="mt-4 font-display text-3xl font-bold text-[#F5F1EA]">
            Connect Studio Account
          </h1>
          <p className="mt-2 text-sm text-[#A89F91]">
            Passcode verified. Now sign in with your authorized studio Google account to unlock Firestore database writes.
          </p>
          {googleSignInError && (
            <p className="mt-4 rounded-lg border border-red-400/30 bg-red-500/10 p-3 text-xs text-red-300">
              {googleSignInError}
            </p>
          )}
          <button
            type="button"
            disabled={googleSignInLoading}
            onClick={() => void handleGoogleConnect()}
            className="mt-6 w-full rounded-lg bg-[#D4AF6A] px-6 py-3 text-sm font-semibold text-[#0C0B0A] hover:bg-[#E5C585] disabled:opacity-60"
          >
            {googleSignInLoading ? 'Connecting...' : 'Sign In with Google'}
          </button>
          <button
            type="button"
            onClick={() => void handleAdminLogout()}
            className="mt-3 w-full rounded-lg border border-[#E8DFD1]/15 px-6 py-2.5 text-xs font-medium text-[#A89F91] hover:text-[#F5F1EA]"
          >
            Lock Admin Login
          </button>
        </div>
      </PageEnter>
    );
  }

  if (!isAdmin) {
    return (
      <PageEnter className="flex min-h-[80vh] items-center justify-center bg-[#0C0B0A] px-4 py-16">
        <div className="w-full max-w-md rounded-2xl border border-red-400/30 bg-[#141210] p-8 text-center">
          <Shield className="mx-auto h-10 w-10 text-red-400" aria-hidden="true" />
          <h1 className="mt-4 font-display text-2xl font-bold text-[#F5F1EA]">
            Administrator Access Required
          </h1>
          <p className="mt-2 text-sm text-[#A89F91]">
            Signed in as <span className="text-[#F5F1EA]">{user.email}</span>, which is not authorized for SRKDOST Admin Portal access.
          </p>
          <button
            type="button"
            onClick={() => void handleAdminLogout()}
            className="mt-6 inline-flex items-center gap-2 rounded-lg border border-[#E8DFD1]/15 px-5 py-2.5 text-sm font-semibold text-[#F5F1EA] hover:border-[#D4AF6A]"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </PageEnter>
    );
  }

  const handleBookingStatus = async (b: BookingRecord, status: BookingStatus) => {
    setBusy(true);
    try {
      await updateBookingAdmin(b, { status });
      await loadAdminData();
      notify(`Booking ${b.bookingCode} updated to ${status}.`);
    } catch (err) {
      setErrorBanner(getFriendlyErrorMessage(err, 'Booking status update failed.'));
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmReschedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rescheduleTarget || !rescheduleDate || !rescheduleTime) {
      setErrorBanner('Please select both a valid reschedule date and time.');
      return;
    }
    if (rescheduleDate < localTodayIsoDate()) {
      setErrorBanner('Reschedule date cannot be in the past.');
      return;
    }
    setBusy(true);
    try {
      await updateBookingAdmin(rescheduleTarget, {
        date: rescheduleDate,
        timeSlot: rescheduleTime,
        barberName: rescheduleBarber || rescheduleTarget.barberName,
        status: 'Confirmed',
      });
      const code = rescheduleTarget.bookingCode;
      setRescheduleTarget(null);
      await loadAdminData();
      notify(`Booking ${code} rescheduled to ${rescheduleDate} ${rescheduleTime}.`);
    } catch (err) {
      setErrorBanner(getFriendlyErrorMessage(err, 'Reschedule failed.'));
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
      const savedName = editingHaircut.name.trim();
      setEditingHaircut(null);
      notify(`Saved haircut design "${savedName}".`);
    } catch (err) {
      setErrorBanner(getFriendlyErrorMessage(err, 'Failed saving haircut.'));
    } finally {
      setBusy(false);
    }
  };

  const handleToggleHaircutFeatured = async (h: HaircutDesign) => {
    setBusy(true);
    try {
      await saveHaircutDesign({ ...h, featured: !h.featured });
      await refreshPublicData();
      notify(`"${h.name}" ${!h.featured ? 'marked as featured' : 'removed from featured'}.`);
    } catch (err) {
      setErrorBanner(getFriendlyErrorMessage(err, 'Failed updating featured status.'));
    } finally {
      setBusy(false);
    }
  };

  const handleToggleHaircutActive = async (h: HaircutDesign) => {
    setBusy(true);
    try {
      await saveHaircutDesign({ ...h, active: !h.active });
      await refreshPublicData();
      notify(`"${h.name}" is now ${!h.active ? 'visible' : 'hidden'} in the gallery.`);
    } catch (err) {
      setErrorBanner(getFriendlyErrorMessage(err, 'Failed updating haircut visibility.'));
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteHaircut = (h: HaircutDesign) => {
    setDeleteConfirm({
      title: 'Delete Haircut Design?',
      detail: `Remove custom haircut "${h.name}" permanently from the studio catalog?`,
      confirmLabel: 'Delete Haircut',
      action: async () => {
        await deleteHaircutDesign(h.id);
        await refreshPublicData();
        notify(`Deleted custom haircut "${h.name}".`);
      },
    });
  };

  const handleHaircutPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingHaircut) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setErrorBanner('Please upload a JPG, PNG, or WebP image file.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorBanner('Please choose an image smaller than 5 MB.');
      return;
    }
    setUploadingPhoto(true);
    setErrorBanner('');
    try {
      let resolvedUrl = '';
      if (file.size <= 2 * 1024 * 1024) {
        try {
          resolvedUrl = await uploadHaircutImageToStorage(editingHaircut.id, file);
        } catch {
          resolvedUrl = await compressImageFile(file);
        }
      } else {
        resolvedUrl = await compressImageFile(file);
      }
      setEditingHaircut({
        ...editingHaircut,
        imageUrl: resolvedUrl,
        imageIsPlaceholder: false,
      });
    } catch {
      setErrorBanner('Could not process image file. Please select a valid JPG, PNG, or WebP file.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingService) return;
    setBusy(true);
    try {
      await saveServiceItem(editingService);
      await refreshPublicData();
      const savedName = editingService.name.trim();
      setEditingService(null);
      notify(`Saved service "${savedName}".`);
    } catch (err) {
      setErrorBanner(getFriendlyErrorMessage(err, 'Failed saving service.'));
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteService = (s: ServiceItem) => {
    setDeleteConfirm({
      title: 'Delete Service?',
      detail: `Remove "${s.name}" from the Services & Booking menu?`,
      confirmLabel: 'Delete Service',
      action: async () => {
        await deleteServiceItem(s.id);
        await refreshPublicData();
        notify(`Deleted service "${s.name}".`);
      },
    });
  };

  const handleSaveAvailability = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await saveStudioConfig(configDraft);
      await refreshPublicData();
      notify('Studio availability & scheduling rules updated.');
    } catch (err) {
      setErrorBanner(getFriendlyErrorMessage(err, 'Failed saving availability.'));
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
      setErrorBanner(getFriendlyErrorMessage(err, 'Failed saving content.'));
    } finally {
      setBusy(false);
    }
  };

  const handleAddFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newFaq.question.trim().length < 5 || newFaq.answer.trim().length < 5) {
      setErrorBanner('FAQ question and answer must each be at least 5 characters.');
      return;
    }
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
      setErrorBanner(getFriendlyErrorMessage(err, 'Failed adding FAQ.'));
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteFaq = (f: FaqEntry) => {
    setDeleteConfirm({
      title: 'Remove FAQ Entry?',
      detail: `Delete the question "${f.question}" from the public FAQ page?`,
      confirmLabel: 'Remove FAQ',
      action: async () => {
        await deleteFaqEntry(f.id);
        await refreshPublicData();
        notify('FAQ entry removed.');
      },
    });
  };

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newReview.authorName.trim().length < 2 || newReview.comment.trim().length < 5) {
      setErrorBanner('Client name must be at least 2 characters and review comment at least 5 characters.');
      return;
    }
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
      setErrorBanner(getFriendlyErrorMessage(err, 'Failed saving review.'));
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteReview = (r: ReviewEntry) => {
    setDeleteConfirm({
      title: 'Delete Client Review?',
      detail: `Remove the review from "${r.authorName}" permanently?`,
      confirmLabel: 'Delete Review',
      action: async () => {
        await deleteReviewEntry(r.id);
        await loadAdminData();
        await refreshPublicData();
        notify(`Deleted review from ${r.authorName}.`);
      },
    });
  };

  const handleRotatePasscode = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorBanner('');
    if (!passcodeRotate.currentPasscode.trim()) {
      setErrorBanner('Enter your current admin passcode.');
      return;
    }
    if (passcodeRotate.newPasscode.trim().length < 8) {
      setErrorBanner('New passcode must be at least 8 characters.');
      return;
    }
    if (passcodeRotate.newPasscode !== passcodeRotate.confirmNewPasscode) {
      setErrorBanner('New passcodes do not match.');
      return;
    }
    setRotatingPasscode(true);
    try {
      const idToken = await user.getIdToken();
      const res = await fetch('/api/admin/rotate-passcode', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Firebase-Id-Token': idToken,
          ...(adminBearerToken && adminBearerToken !== 'cookie-session'
            ? { Authorization: `Bearer ${adminBearerToken}` }
            : {}),
        },
        body: JSON.stringify({
          currentPasscode: passcodeRotate.currentPasscode.trim(),
          newPasscode: passcodeRotate.newPasscode.trim(),
        }),
      });
      const data = await safeReadJson<{
        updated?: boolean;
        token?: string;
        persistedToDatabase?: boolean;
        error?: string;
      }>(res);
      if (!res.ok || !data.updated) {
        setErrorBanner(data.error || 'Could not update admin passcode.');
        return;
      }
      if (data.token) setAdminBearerToken(data.token);
      setPasscodeMode('claimed');
      setPasscodeRotate({ currentPasscode: '', newPasscode: '', confirmNewPasscode: '' });
      notify(
        data.persistedToDatabase
          ? 'Admin passcode updated and persisted to database.'
          : 'Admin passcode updated for active runtime. Set ADMIN_PASSCODE in production secrets to persist across redeployments.'
      );
    } catch {
      setErrorBanner('Unable to update admin passcode right now.');
    } finally {
      setRotatingPasscode(false);
    }
  };

  const handleToggleMessageStatus = async (m: ContactMessage) => {
    const nextStatus = m.status === 'Resolved' ? 'New' : 'Resolved';
    setBusy(true);
    try {
      await updateContactMessageStatus(m.id, nextStatus);
      await loadAdminData();
      notify(`Enquiry marked as ${nextStatus}.`);
    } catch (err) {
      setErrorBanner(getFriendlyErrorMessage(err, 'Failed updating enquiry status.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <PageEnter className="min-h-screen bg-[#0C0B0A] py-10 text-[#F5F1EA]">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* Admin Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#E8DFD1]/10 pb-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-[#D4AF6A] uppercase">
              Studio Operations
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold text-[#F5F1EA]">
              SRKDOST Admin Portal
            </h1>
            <p className="mt-1 text-xs text-[#A89F91]">Signed in as {user.email}</p>
          </div>
          <button
            type="button"
            onClick={() => void handleAdminLogout()}
            className="inline-flex items-center gap-2 rounded-lg border border-[#E8DFD1]/15 px-4 py-2 text-xs font-semibold text-[#F5F1EA] transition-colors hover:border-[#D4AF6A] self-start sm:self-auto"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Logout
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-6 flex flex-wrap gap-2 border-b border-[#E8DFD1]/10 pb-4">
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
              className={`relative overflow-hidden rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                tab === t.id
                  ? 'text-[#0C0B0A]'
                  : 'border border-[#E8DFD1]/10 bg-[#141210] text-[#A89F91] hover:text-[#F5F1EA]'
              }`}
            >
              {tab === t.id && (
                <motion.span
                  layoutId="admin-active-tab"
                  transition={shouldReduce ? { duration: 0 } : { duration: 0.28, ease: STUDIO_EASE }}
                  className="absolute inset-0 bg-[#D4AF6A]"
                />
              )}
              <span className="relative z-10">{t.label}</span>
            </button>
          ))}
        </div>

        <AnimatePresence>
          {statusBanner && (
            <motion.div
              initial={shouldReduce ? false : { opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: STUDIO_EASE }}
              className="mt-4 rounded-lg border border-emerald-400/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300"
            >
              {statusBanner}
            </motion.div>
          )}
        </AnimatePresence>
        <AnimatePresence>
          {errorBanner && (
            <motion.div
              initial={shouldReduce ? false : { opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: STUDIO_EASE }}
              className="mt-4 rounded-lg border border-red-400/40 bg-red-500/10 px-4 py-3 text-xs text-red-300"
            >
              {errorBanner}
            </motion.div>
          )}
        </AnimatePresence>

        {/* TAB 1: DASHBOARD */}
        {tab === 'dashboard' && (
          <motion.section
            initial={shouldReduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: STUDIO_EASE }}
            className="mt-8 space-y-8"
          >
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
              {[
                { label: 'Total Bookings', value: kpis.total },
                { label: "Today's Bookings", value: kpis.todays },
                { label: 'Pending', value: kpis.pending },
                { label: 'Confirmed', value: kpis.confirmed },
                { label: 'Completed', value: kpis.completed },
                { label: 'Cancelled / Rejected', value: kpis.cancelled },
              ].map((stat, idx) => (
                <motion.div
                  key={stat.label}
                  initial={shouldReduce ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: shouldReduce ? 0 : 0.32,
                    delay: shouldReduce ? 0 : idx * 0.04,
                    ease: STUDIO_EASE,
                  }}
                  className="studio-card-hover rounded-xl border border-[#E8DFD1]/10 bg-[#141210] p-5"
                >
                  <p className="text-xs text-[#A89F91]">{stat.label}</p>
                  <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-[#F5F1EA]">
                    {stat.value}
                  </p>
                </motion.div>
              ))}
            </div>

            <div className="rounded-2xl border border-[#E8DFD1]/10 bg-[#141210] p-6">
              <h2 className="font-display text-xl font-semibold text-[#F5F1EA]">
                Upcoming Appointments
              </h2>
              {kpis.upcoming.length === 0 ? (
                <p className="mt-4 text-sm text-[#A89F91]">
                  No upcoming pending or confirmed appointments yet.
                </p>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[#E8DFD1]/10 text-[#A89F91]">
                      <tr>
                        <th className="py-2.5 pr-4">Booking ID</th>
                        <th className="py-2.5 pr-4">Client</th>
                        <th className="py-2.5 pr-4">Style &amp; Service</th>
                        <th className="py-2.5 pr-4">Date &amp; Time</th>
                        <th className="py-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8DFD1]/10">
                      {kpis.upcoming.map((b) => (
                        <tr key={b.bookingCode}>
                          <td className="py-3 pr-4 font-mono text-[#D4AF6A]">{b.bookingCode}</td>
                          <td className="py-3 pr-4 font-medium text-[#F5F1EA]">{b.customerName}</td>
                          <td className="py-3 pr-4 text-[#A89F91]">
                            {b.haircutName} · {b.serviceName}
                          </td>
                          <td className="py-3 pr-4 font-mono tabular-nums text-[#F5F1EA]">
                            {b.date} {b.timeSlot}
                          </td>
                          <td className="py-3 font-medium text-[#F5F1EA]">{b.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </motion.section>
        )}

        {/* TAB 2: BOOKINGS */}
        {tab === 'bookings' && (
          <section className="mt-8 space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#A89F91]" />
                <input
                  type="search"
                  value={bookingSearch}
                  onChange={(e) => setBookingSearch(e.target.value)}
                  placeholder="Search by Booking ID, name, or phone..."
                  className="w-full rounded-lg border border-[#E8DFD1]/10 bg-[#141210] py-2 pr-3 pl-9 text-xs text-[#F5F1EA] focus:border-[#D4AF6A] focus:outline-none"
                />
              </div>
              <input
                type="date"
                value={bookingDateFilter}
                onChange={(e) => setBookingDateFilter(e.target.value)}
                className="rounded-lg border border-[#E8DFD1]/10 bg-[#141210] px-3 py-2 font-mono text-xs text-[#F5F1EA]"
              />
              <select
                value={bookingStatusFilter}
                onChange={(e) => setBookingStatusFilter(e.target.value as 'ALL' | BookingStatus)}
                className="rounded-lg border border-[#E8DFD1]/10 bg-[#141210] px-3 py-2 text-xs text-[#F5F1EA]"
              >
                <option value="ALL">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
                <option value="Rejected">Rejected</option>
              </select>
              {(bookingSearch || bookingDateFilter || bookingStatusFilter !== 'ALL') && (
                <button
                  type="button"
                  onClick={() => {
                    setBookingSearch('');
                    setBookingDateFilter('');
                    setBookingStatusFilter('ALL');
                  }}
                  className="rounded-lg border border-[#E8DFD1]/15 px-3 py-2 text-xs font-medium text-[#D4AF6A] hover:border-[#D4AF6A]"
                >
                  Clear Filters
                </button>
              )}
            </div>

            {filteredBookings.length === 0 ? (
              <div className="rounded-xl border border-[#E8DFD1]/10 bg-[#141210] p-8 text-center text-sm text-[#A89F91]">
                No bookings found matching your filters.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredBookings.map((b) => (
                  <div
                    key={b.bookingCode}
                    className="rounded-xl border border-[#E8DFD1]/10 bg-[#141210] p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-3 text-xs">
                          <span className="font-mono font-semibold text-[#D4AF6A]">
                            {b.bookingCode}
                          </span>
                          <span className="text-[#A89F91]">·</span>
                          <span className="font-semibold text-[#F5F1EA]">{b.status}</span>
                          {b.cancelRequested && (
                            <span className="text-red-300">· Customer requested cancellation</span>
                          )}
                          {b.rescheduleRequested && (
                            <span className="text-amber-300">
                              · Reschedule note: {b.rescheduleNote || 'Requested'}
                            </span>
                          )}
                        </div>
                        <h3 className="mt-1.5 text-base font-semibold text-[#F5F1EA]">
                          {b.customerName}{' '}
                          <span className="font-mono text-xs font-normal text-[#A89F91]">
                            ({b.customerPhone})
                          </span>
                        </h3>
                        <p className="mt-1 text-xs text-[#A89F91]">
                          {b.serviceName} · Style: <span className="text-[#F5F1EA]">{b.haircutName}</span> · Barber: {b.barberName}
                        </p>
                        <p className="mt-1 font-mono text-xs tabular-nums text-[#D4AF6A]">
                          {b.date} at {b.timeSlot}
                        </p>
                        {b.notes && (
                          <p className="mt-2 text-xs text-[#A89F91]">Notes: {b.notes}</p>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {b.status === 'Pending' && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleBookingStatus(b, 'Confirmed')}
                            className="rounded-lg bg-[#D4AF6A] px-3 py-1.5 text-xs font-semibold text-[#0C0B0A] hover:bg-[#E5C585]"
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
                                setRescheduleBarber(b.barberName);
                              }}
                              className="rounded-lg border border-[#E8DFD1]/15 px-3 py-1.5 text-xs font-medium text-[#F5F1EA] hover:border-[#D4AF6A]"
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
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#A89F91]" />
                <input
                  type="search"
                  value={haircutSearch}
                  onChange={(e) => setHaircutSearch(e.target.value)}
                  placeholder="Search 70 haircut designs..."
                  className="w-full rounded-lg border border-[#E8DFD1]/10 bg-[#141210] py-2 pr-3 pl-9 text-xs text-[#F5F1EA] focus:border-[#D4AF6A] focus:outline-none"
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
                className="inline-flex items-center gap-2 rounded-lg bg-[#D4AF6A] px-4 py-2 text-xs font-semibold text-[#0C0B0A] hover:bg-[#E5C585]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add Haircut Design
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredHaircuts.map((h) => (
                <div
                  key={h.id}
                  className="flex flex-col justify-between rounded-xl border border-[#E8DFD1]/10 bg-[#141210] p-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] text-[#A89F91]">
                          #{h.sortOrder} · {h.category}
                        </p>
                        <h3 className="mt-0.5 font-display text-lg font-semibold text-[#F5F1EA]">
                          {h.name}
                        </h3>
                      </div>
                      <span className="text-[11px] font-medium text-[#D4AF6A]">
                        {h.active ? 'Active' : 'Hidden'}
                        {h.featured ? ' · Featured' : ''}
                      </span>
                    </div>
                    <p className="mt-2 line-clamp-2 text-xs text-[#A89F91]">{h.description}</p>
                    <p className="mt-2 text-[11px] text-[#A89F91]">
                      {h.hairType} · {h.maintenanceLevel}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2 border-t border-[#E8DFD1]/10 pt-3">
                    <button
                      type="button"
                      onClick={() => setEditingHaircut(h)}
                      className="rounded-md border border-[#E8DFD1]/15 px-3 py-1.5 text-xs font-medium text-[#F5F1EA] hover:border-[#D4AF6A]"
                    >
                      Edit / Photo
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleToggleHaircutFeatured(h)}
                      className="rounded-md border border-[#E8DFD1]/15 px-3 py-1.5 text-xs font-medium text-[#D4AF6A] hover:border-[#D4AF6A] disabled:opacity-50"
                    >
                      {h.featured ? 'Unfeature' : 'Feature'}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleToggleHaircutActive(h)}
                      className="rounded-md border border-[#E8DFD1]/15 px-3 py-1.5 text-xs font-medium text-[#A89F91] hover:text-[#F5F1EA] disabled:opacity-50"
                    >
                      {h.active ? 'Hide' : 'Show'}
                    </button>
                    {h.id.startsWith('custom-') && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleDeleteHaircut(h)}
                        aria-label={`Delete ${h.name}`}
                        className="rounded-md border border-red-400/30 p-1.5 text-red-300 hover:bg-red-500/15 disabled:opacity-50"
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
              <p className="text-sm text-[#A89F91]">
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
                className="inline-flex items-center gap-2 rounded-lg bg-[#D4AF6A] px-4 py-2 text-xs font-semibold text-[#0C0B0A] hover:bg-[#E5C585]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add Service
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {services.map((s) => (
                <div
                  key={s.id}
                  className="flex flex-col justify-between rounded-xl border border-[#E8DFD1]/10 bg-[#141210] p-5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs text-[#D4AF6A]">{s.category}</p>
                        <h3 className="mt-1 font-display text-xl font-semibold text-[#F5F1EA]">
                          {s.name}
                        </h3>
                      </div>
                      <span className="text-xs text-[#A89F91]">
                        {s.active ? 'Active' : 'Disabled'}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-[#A89F91]">{s.description}</p>
                    <p className="mt-3 font-mono text-sm tabular-nums text-[#F5F1EA]">
                      {s.priceInr != null ? `₹${s.priceInr}` : 'Price unset'} ·{' '}
                      {s.durationMinutes != null ? `${s.durationMinutes} mins` : 'Duration unset'}
                    </p>
                  </div>

                  <div className="mt-4 flex gap-2 border-t border-[#E8DFD1]/10 pt-3">
                    <button
                      type="button"
                      onClick={() => setEditingService(s)}
                      className="rounded-md border border-[#E8DFD1]/15 px-3 py-1.5 text-xs font-medium text-[#F5F1EA] hover:border-[#D4AF6A]"
                    >
                      Edit Price &amp; Details
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleDeleteService(s)}
                      className="rounded-md border border-red-400/30 px-3 py-1.5 text-xs font-medium text-red-300 hover:bg-red-500/15 disabled:opacity-50"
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
            <div className="rounded-2xl border border-[#E8DFD1]/10 bg-[#141210] p-6 space-y-5">
              <h2 className="font-display text-xl font-semibold text-[#F5F1EA]">
                Working Days, Hours &amp; Slot Duration
              </h2>

              <div>
                <p className="text-xs font-medium text-[#A89F91]">Working Days</p>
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
                            ? 'bg-[#D4AF6A] text-[#0C0B0A]'
                            : 'border border-[#E8DFD1]/15 bg-[#0C0B0A] text-[#A89F91]'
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
                  <label className="block text-xs text-[#A89F91]">Opening Time</label>
                  <input
                    type="time"
                    value={configDraft.openHour}
                    onChange={(e) => setConfigDraft({ ...configDraft, openHour: e.target.value })}
                    className="mt-1.5 w-full rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 font-mono text-xs text-[#F5F1EA]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#A89F91]">Closing Time</label>
                  <input
                    type="time"
                    value={configDraft.closeHour}
                    onChange={(e) => setConfigDraft({ ...configDraft, closeHour: e.target.value })}
                    className="mt-1.5 w-full rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 font-mono text-xs text-[#F5F1EA]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#A89F91]">Slot Duration (min)</label>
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
                    className="mt-1.5 w-full rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 font-mono text-xs text-[#F5F1EA]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#A89F91]">Buffer Time (min)</label>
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
                    className="mt-1.5 w-full rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 font-mono text-xs text-[#F5F1EA]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-6 border-t border-[#E8DFD1]/10 pt-4 text-xs">
                <label className="flex items-center gap-2 text-[#F5F1EA]">
                  <input
                    type="checkbox"
                    checked={configDraft.requireAdminApproval}
                    onChange={(e) =>
                      setConfigDraft({ ...configDraft, requireAdminApproval: e.target.checked })
                    }
                    className="accent-[#D4AF6A]"
                  />
                  Require Admin Approval (new bookings start as Pending)
                </label>
                <label className="flex items-center gap-2 text-[#F5F1EA]">
                  <input
                    type="checkbox"
                    checked={configDraft.allowCustomerReschedule}
                    onChange={(e) =>
                      setConfigDraft({ ...configDraft, allowCustomerReschedule: e.target.checked })
                    }
                    className="accent-[#D4AF6A]"
                  />
                  Allow Customer Cancel/Reschedule Requests
                </label>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-[#E8DFD1]/10 bg-[#141210] p-6">
                <h3 className="font-display text-lg font-semibold text-[#F5F1EA]">Barbers</h3>
                <div className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={newBarberName}
                    onChange={(e) => setNewBarberName(e.target.value)}
                    placeholder="Add barber name..."
                    className="flex-1 rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 text-xs text-[#F5F1EA]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const trimmed = newBarberName.trim();
                      if (trimmed.length < 2) {
                        setErrorBanner('Barber name must be at least 2 characters.');
                        return;
                      }
                      if (configDraft.barbers.includes(trimmed)) {
                        setErrorBanner('That barber name is already in the list.');
                        return;
                      }
                      setErrorBanner('');
                      setConfigDraft((prev) => ({
                        ...prev,
                        barbers: [...prev.barbers, trimmed],
                      }));
                      setNewBarberName('');
                    }}
                    className="rounded-lg bg-[#D4AF6A] px-3 py-2 text-xs font-semibold text-[#0C0B0A]"
                  >
                    Add
                  </button>
                </div>
                <ul className="mt-4 space-y-2 text-xs">
                  {configDraft.barbers.map((barber, i) => (
                    <li
                      key={`${barber}-${i}`}
                      className="flex items-center justify-between rounded-lg bg-[#0C0B0A] px-3 py-2"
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

              <div className="rounded-2xl border border-[#E8DFD1]/10 bg-[#141210] p-6">
                <h3 className="font-display text-lg font-semibold text-[#F5F1EA]">
                  Blocked Dates / Holidays
                </h3>
                <div className="mt-3 flex gap-2">
                  <input
                    type="date"
                    value={newBlockedDate}
                    onChange={(e) => setNewBlockedDate(e.target.value)}
                    className="flex-1 rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 font-mono text-xs text-[#F5F1EA]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newBlockedDate) {
                        setErrorBanner('Select a date to block first.');
                        return;
                      }
                      if (configDraft.blockedDates.includes(newBlockedDate)) {
                        setErrorBanner(`${newBlockedDate} is already in blocked dates.`);
                        return;
                      }
                      setErrorBanner('');
                      setConfigDraft((prev) => ({
                        ...prev,
                        blockedDates: [...prev.blockedDates, newBlockedDate].sort(),
                      }));
                      setNewBlockedDate('');
                    }}
                    className="rounded-lg bg-[#D4AF6A] px-3 py-2 text-xs font-semibold text-[#0C0B0A] hover:bg-[#E5C585]"
                  >
                    Block
                  </button>
                </div>
                <ul className="mt-4 space-y-2 text-xs">
                  {configDraft.blockedDates.length === 0 ? (
                    <li className="text-[#A89F91]">No holiday dates blocked.</li>
                  ) : (
                    configDraft.blockedDates.map((d) => (
                      <li
                        key={d}
                        className="flex items-center justify-between rounded-lg bg-[#0C0B0A] px-3 py-2 font-mono"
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
              className="rounded-lg bg-[#D4AF6A] px-6 py-3 text-sm font-semibold text-[#0C0B0A] hover:bg-[#E5C585]"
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
              className="rounded-2xl border border-[#E8DFD1]/10 bg-[#141210] p-6 space-y-5"
            >
              <h2 className="font-display text-2xl font-semibold text-[#F5F1EA]">
                Business Details, Story &amp; Contact Info
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs text-[#A89F91]">Tagline</label>
                  <input
                    type="text"
                    value={contentDraft.tagline}
                    onChange={(e) => setContentDraft({ ...contentDraft, tagline: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 text-xs text-[#F5F1EA]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#A89F91]">
                    Verified Founding Year (leave blank if unverified)
                  </label>
                  <input
                    type="text"
                    value={contentDraft.foundingYear}
                    onChange={(e) =>
                      setContentDraft({ ...contentDraft, foundingYear: e.target.value })
                    }
                    placeholder="e.g., 2021"
                    className="mt-1 w-full rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 text-xs text-[#F5F1EA]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#A89F91]">Hero Headline</label>
                  <input
                    type="text"
                    value={contentDraft.heroHeadline}
                    onChange={(e) =>
                      setContentDraft({ ...contentDraft, heroHeadline: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 text-xs text-[#F5F1EA]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#A89F91]">Studio Email</label>
                  <input
                    type="email"
                    value={contentDraft.email}
                    onChange={(e) => setContentDraft({ ...contentDraft, email: e.target.value })}
                    placeholder="owner@srkdost.com"
                    className="mt-1 w-full rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 text-xs text-[#F5F1EA]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#A89F91]">Studio Address</label>
                  <input
                    type="text"
                    value={contentDraft.address}
                    onChange={(e) => setContentDraft({ ...contentDraft, address: e.target.value })}
                    placeholder="Verified street address"
                    className="mt-1 w-full rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 text-xs text-[#F5F1EA]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#A89F91]">Opening Hours Display</label>
                  <input
                    type="text"
                    value={contentDraft.openingHoursDisplay}
                    onChange={(e) =>
                      setContentDraft({ ...contentDraft, openingHoursDisplay: e.target.value })
                    }
                    placeholder="e.g., Mon–Sun 10:00 AM – 8:00 PM"
                    className="mt-1 w-full rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 text-xs text-[#F5F1EA]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[#A89F91]">
                    Google Maps Embed URL (optional, must start with https://)
                  </label>
                  <input
                    type="url"
                    maxLength={500}
                    value={contentDraft.mapEmbedUrl}
                    onChange={(e) =>
                      setContentDraft({ ...contentDraft, mapEmbedUrl: e.target.value })
                    }
                    placeholder="https://www.google.com/maps/embed?..."
                    className="mt-1 w-full rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 text-xs text-[#F5F1EA]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#A89F91]">About SRKDOST Story</label>
                <textarea
                  rows={3}
                  value={contentDraft.aboutStory}
                  onChange={(e) => setContentDraft({ ...contentDraft, aboutStory: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 text-xs text-[#F5F1EA]"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs text-[#A89F91]">Mission</label>
                  <textarea
                    rows={3}
                    value={contentDraft.mission}
                    onChange={(e) => setContentDraft({ ...contentDraft, mission: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 text-xs text-[#F5F1EA]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#A89F91]">Vision</label>
                  <textarea
                    rows={3}
                    value={contentDraft.vision}
                    onChange={(e) => setContentDraft({ ...contentDraft, vision: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 text-xs text-[#F5F1EA]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#A89F91]">Philosophy</label>
                  <textarea
                    rows={3}
                    value={contentDraft.philosophy}
                    onChange={(e) =>
                      setContentDraft({ ...contentDraft, philosophy: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 text-xs text-[#F5F1EA]"
                  />
                </div>
              </div>

              {/* Milestones Quick Add */}
              <div className="border-t border-[#E8DFD1]/10 pt-4">
                <p className="text-xs font-semibold text-[#F5F1EA]">Business Milestones</p>
                <div className="mt-2 grid gap-2 sm:grid-cols-4">
                  <input
                    type="text"
                    placeholder="Year"
                    value={newMilestone.year}
                    onChange={(e) => setNewMilestone({ ...newMilestone, year: e.target.value })}
                    className="rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Milestone title"
                    value={newMilestone.title}
                    onChange={(e) => setNewMilestone({ ...newMilestone, title: e.target.value })}
                    className="rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Detail"
                    value={newMilestone.detail}
                    onChange={(e) => setNewMilestone({ ...newMilestone, detail: e.target.value })}
                    className="rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newMilestone.year.trim() || !newMilestone.title.trim()) {
                        setErrorBanner('Enter both milestone year and title before adding.');
                        return;
                      }
                      setErrorBanner('');
                      setContentDraft((prev) => ({
                        ...prev,
                        milestones: [
                          ...prev.milestones,
                          {
                            year: newMilestone.year.trim(),
                            title: newMilestone.title.trim(),
                            detail: newMilestone.detail.trim(),
                          },
                        ],
                      }));
                      setNewMilestone({ year: '', title: '', detail: '' });
                    }}
                    className="rounded-lg border border-[#D4AF6A] px-3 py-2 text-xs font-semibold text-[#D4AF6A] hover:bg-[#D4AF6A]/10"
                  >
                    Add Milestone
                  </button>
                </div>
                {contentDraft.milestones.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {contentDraft.milestones.map((m, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 rounded-lg bg-[#0C0B0A] px-3 py-1.5 text-xs"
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
              <div className="border-t border-[#E8DFD1]/10 pt-4">
                <p className="text-xs font-semibold text-[#F5F1EA]">Team Members</p>
                <div className="mt-2 grid gap-2 sm:grid-cols-4">
                  <input
                    type="text"
                    placeholder="Stylist name"
                    value={newTeamMember.name}
                    onChange={(e) => setNewTeamMember({ ...newTeamMember, name: e.target.value })}
                    className="rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Role"
                    value={newTeamMember.role}
                    onChange={(e) => setNewTeamMember({ ...newTeamMember, role: e.target.value })}
                    className="rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Specialty"
                    value={newTeamMember.specialty}
                    onChange={(e) =>
                      setNewTeamMember({ ...newTeamMember, specialty: e.target.value })
                    }
                    className="rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newTeamMember.name.trim() || !newTeamMember.role.trim()) {
                        setErrorBanner('Enter both stylist name and role before adding.');
                        return;
                      }
                      setErrorBanner('');
                      setContentDraft((prev) => ({
                        ...prev,
                        teamMembers: [
                          ...prev.teamMembers,
                          {
                            name: newTeamMember.name.trim(),
                            role: newTeamMember.role.trim(),
                            specialty: newTeamMember.specialty.trim(),
                          },
                        ],
                      }));
                      setNewTeamMember({ name: '', role: '', specialty: '' });
                    }}
                    className="rounded-lg border border-[#D4AF6A] px-3 py-2 text-xs font-semibold text-[#D4AF6A] hover:bg-[#D4AF6A]/10"
                  >
                    Add Member
                  </button>
                </div>
                {contentDraft.teamMembers.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {contentDraft.teamMembers.map((tm, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 rounded-lg bg-[#0C0B0A] px-3 py-1.5 text-xs"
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
                className="rounded-lg bg-[#D4AF6A] px-6 py-2.5 text-xs font-semibold text-[#0C0B0A] hover:bg-[#E5C585]"
              >
                Publish Content Changes
              </button>
            </form>

            {/* Reviews Manager */}
            <div className="rounded-2xl border border-[#E8DFD1]/10 bg-[#141210] p-6">
              <h2 className="font-display text-2xl font-semibold text-[#F5F1EA]">
                Verified Customer Reviews
              </h2>
              <form onSubmit={handleAddReview} className="mt-4 grid gap-3 sm:grid-cols-4">
                <input
                  type="text"
                  placeholder="Client name"
                  value={newReview.authorName}
                  onChange={(e) => setNewReview({ ...newReview, authorName: e.target.value })}
                  className="rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Service / Style"
                  value={newReview.serviceLabel}
                  onChange={(e) => setNewReview({ ...newReview, serviceLabel: e.target.value })}
                  className="rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 text-xs"
                />
                <select
                  value={newReview.rating}
                  onChange={(e) => setNewReview({ ...newReview, rating: Number(e.target.value) })}
                  className="rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 text-xs"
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
                  className="rounded-lg bg-[#D4AF6A] px-4 py-2 text-xs font-semibold text-[#0C0B0A]"
                >
                  Publish Review
                </button>
                <textarea
                  rows={2}
                  placeholder="Genuine client feedback..."
                  value={newReview.comment}
                  onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                  className="sm:col-span-4 rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 text-xs"
                />
              </form>

              <div className="mt-4 space-y-2">
                {allReviews.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between gap-4 rounded-lg bg-[#0C0B0A] px-4 py-3 text-xs"
                  >
                    <div>
                      <span className="font-semibold text-[#F5F1EA]">{r.authorName}</span> ({r.rating}★) —{' '}
                      <span className="text-[#A89F91]">{r.comment}</span>
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleDeleteReview(r)}
                      className="text-red-300 hover:underline disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* FAQ Manager */}
            <div className="rounded-2xl border border-[#E8DFD1]/10 bg-[#141210] p-6">
              <h2 className="font-display text-2xl font-semibold text-[#F5F1EA]">FAQ Entries</h2>
              <form onSubmit={handleAddFaq} className="mt-4 grid gap-3 sm:grid-cols-4">
                <input
                  type="text"
                  placeholder="Question"
                  value={newFaq.question}
                  onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })}
                  className="sm:col-span-2 rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Category"
                  value={newFaq.category}
                  onChange={(e) => setNewFaq({ ...newFaq, category: e.target.value })}
                  className="rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="rounded-lg bg-[#D4AF6A] px-4 py-2 text-xs font-semibold text-[#0C0B0A]"
                >
                  Add FAQ
                </button>
                <textarea
                  rows={2}
                  placeholder="Answer"
                  value={newFaq.answer}
                  onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })}
                  className="sm:col-span-4 rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 text-xs"
                />
              </form>

              <div className="mt-4 space-y-2">
                {faqs.map((f) => (
                  <div
                    key={f.id}
                    className="flex items-center justify-between gap-4 rounded-lg bg-[#0C0B0A] px-4 py-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#F5F1EA]">{f.question}</p>
                      <p className="mt-0.5 text-[#A89F91]">{f.answer}</p>
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleDeleteFaq(f)}
                      className="text-red-300 hover:underline shrink-0 disabled:opacity-50"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Contact Inbox */}
            <div className="rounded-2xl border border-[#E8DFD1]/10 bg-[#141210] p-6">
              <h2 className="font-display text-2xl font-semibold text-[#F5F1EA]">
                Contact Enquiries ({messages.length})
              </h2>
              {messages.length === 0 ? (
                <p className="mt-3 text-xs text-[#A89F91]">No contact form enquiries yet.</p>
              ) : (
                <div className="mt-4 space-y-3">
                  {messages.map((m) => (
                    <div
                      key={m.id}
                      className="flex flex-wrap items-start justify-between gap-4 rounded-lg bg-[#0C0B0A] p-4 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#F5F1EA]">
                          {m.subject} · <span className="text-[#D4AF6A]">{m.name}</span> ({m.contactInfo})
                        </p>
                        <p className="mt-1 text-[#A89F91]">{m.message}</p>
                      </div>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleToggleMessageStatus(m)}
                        className="inline-flex items-center gap-1 rounded-md border border-[#E8DFD1]/15 px-3 py-1.5 text-xs text-[#F5F1EA] disabled:opacity-50"
                      >
                        <Check className="h-3.5 w-3.5 text-[#D4AF6A]" />
                        {m.status === 'Resolved' ? 'Resolved' : 'Mark Resolved'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Admin Passcode & Security */}
            <form
              onSubmit={handleRotatePasscode}
              className="rounded-2xl border border-[#E8DFD1]/10 bg-[#141210] p-6 space-y-4"
            >
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#F5F1EA]">
                  Admin Passcode Security
                </h2>
                <p className="mt-1 text-xs text-[#A89F91]">
                  Update your studio admin passcode securely. Requires your current passcode and verified studio Google sign-in.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <input
                  type="password"
                  required
                  value={passcodeRotate.currentPasscode}
                  onChange={(e) =>
                    setPasscodeRotate({ ...passcodeRotate, currentPasscode: e.target.value })
                  }
                  placeholder="Current passcode"
                  autoComplete="current-password"
                  className="rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 text-xs text-[#F5F1EA]"
                />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={passcodeRotate.newPasscode}
                  onChange={(e) =>
                    setPasscodeRotate({ ...passcodeRotate, newPasscode: e.target.value })
                  }
                  placeholder="New passcode (min 8 chars)"
                  autoComplete="new-password"
                  className="rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 text-xs text-[#F5F1EA]"
                />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={passcodeRotate.confirmNewPasscode}
                  onChange={(e) =>
                    setPasscodeRotate({ ...passcodeRotate, confirmNewPasscode: e.target.value })
                  }
                  placeholder="Confirm new passcode"
                  autoComplete="new-password"
                  className="rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 text-xs text-[#F5F1EA]"
                />
              </div>
              <button
                type="submit"
                disabled={rotatingPasscode}
                className="rounded-lg bg-[#D4AF6A] px-5 py-2 text-xs font-semibold text-[#0C0B0A] hover:bg-[#E5C585] disabled:opacity-50"
              >
                {rotatingPasscode ? 'Updating Passcode...' : 'Update Admin Passcode'}
              </button>
            </form>
          </section>
        )}
      </div>

      {/* Edit Haircut Modal */}
      <AnimatePresence>
        {editingHaircut && (
          <motion.div
            initial={shouldReduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: STUDIO_EASE }}
            onClick={() => setEditingHaircut(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          >
            <motion.form
              initial={shouldReduce ? false : { opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 6 }}
              transition={{ duration: 0.24, ease: STUDIO_EASE }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleSaveHaircut}
              className="w-full max-w-lg rounded-2xl border border-[#E8DFD1]/15 bg-[#141210] p-6 space-y-4 max-h-[90vh] overflow-y-auto"
            >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-semibold text-[#F5F1EA]">
                Edit Haircut Design
              </h3>
              <button
                type="button"
                onClick={() => setEditingHaircut(null)}
                className="text-[#A89F91] hover:text-[#F5F1EA]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs text-[#A89F91]">Name *</label>
                <input
                  type="text"
                  required
                  value={editingHaircut.name}
                  onChange={(e) => setEditingHaircut({ ...editingHaircut, name: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 text-xs text-[#F5F1EA]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A89F91]">Category *</label>
                <select
                  value={editingHaircut.category}
                  onChange={(e) =>
                    setEditingHaircut({
                      ...editingHaircut,
                      category: e.target.value as HaircutCategory,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 text-xs text-[#F5F1EA]"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#A89F91]">Suitable Hair Type *</label>
                <input
                  type="text"
                  required
                  value={editingHaircut.hairType}
                  onChange={(e) =>
                    setEditingHaircut({ ...editingHaircut, hairType: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 text-xs text-[#F5F1EA]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A89F91]">Maintenance Level</label>
                <select
                  value={editingHaircut.maintenanceLevel}
                  onChange={(e) =>
                    setEditingHaircut({
                      ...editingHaircut,
                      maintenanceLevel: e.target.value as MaintenanceLevel,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 text-xs text-[#F5F1EA]"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#A89F91]">Description *</label>
              <textarea
                rows={3}
                required
                value={editingHaircut.description}
                onChange={(e) =>
                  setEditingHaircut({ ...editingHaircut, description: e.target.value })
                }
                className="mt-1 w-full rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 text-xs text-[#F5F1EA]"
              />
            </div>

            <div>
              <label className="block text-xs text-[#A89F91]">
                Upload Haircut Photo (auto-compressed) or Image URL
              </label>
              <div className="mt-1.5 flex items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#D4AF6A]/60 px-3 py-2 text-xs font-semibold text-[#D4AF6A] hover:bg-[#D4AF6A]/10">
                  <Upload className="h-3.5 w-3.5" />
                  {uploadingPhoto ? 'Uploading Photo...' : 'Upload Photo'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={uploadingPhoto}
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
                className="mt-2 w-full rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 text-xs text-[#F5F1EA]"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditingHaircut(null)}
                className="rounded-lg border border-[#E8DFD1]/15 px-4 py-2 text-xs text-[#A89F91]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="rounded-lg bg-[#D4AF6A] px-5 py-2 text-xs font-semibold text-[#0C0B0A]"
              >
                Save Design
              </button>
            </div>
          </motion.form>
        </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Service Modal */}
      <AnimatePresence>
        {editingService && (
          <motion.div
            initial={shouldReduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: STUDIO_EASE }}
            onClick={() => setEditingService(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          >
            <motion.form
              initial={shouldReduce ? false : { opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 6 }}
              transition={{ duration: 0.24, ease: STUDIO_EASE }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleSaveService}
              className="w-full max-w-md rounded-2xl border border-[#E8DFD1]/15 bg-[#141210] p-6 space-y-4"
            >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-semibold text-[#F5F1EA]">Edit Service</h3>
              <button
                type="button"
                onClick={() => setEditingService(null)}
                aria-label="Close service editor"
                className="text-[#A89F91] hover:text-[#F5F1EA]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div>
              <label className="block text-xs text-[#A89F91]">Service Name *</label>
              <input
                type="text"
                required
                maxLength={100}
                value={editingService.name}
                onChange={(e) => setEditingService({ ...editingService, name: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A89F91]">Category</label>
              <select
                value={editingService.category}
                onChange={(e) =>
                  setEditingService({
                    ...editingService,
                    category: e.target.value as ServiceCategory,
                  })
                }
                className="mt-1 w-full rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 text-xs"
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
                <label className="block text-xs text-[#A89F91]">Price (INR ₹)</label>
                <input
                  type="number"
                  min={0}
                  max={100000}
                  value={editingService.priceInr ?? ''}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === '') {
                      setEditingService({ ...editingService, priceInr: null });
                    } else {
                      const num = Number(val);
                      if (Number.isFinite(num)) {
                        setEditingService({ ...editingService, priceInr: num });
                      }
                    }
                  }}
                  className="mt-1 w-full rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 font-mono text-xs"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A89F91]">Duration (mins)</label>
                <input
                  type="number"
                  min={5}
                  max={360}
                  value={editingService.durationMinutes ?? ''}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === '') {
                      setEditingService({ ...editingService, durationMinutes: null });
                    } else {
                      const num = Number(val);
                      if (Number.isFinite(num)) {
                        setEditingService({ ...editingService, durationMinutes: num });
                      }
                    }
                  }}
                  className="mt-1 w-full rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 font-mono text-xs"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-[#A89F91]">Description *</label>
              <textarea
                rows={3}
                required
                value={editingService.description}
                onChange={(e) =>
                  setEditingService({ ...editingService, description: e.target.value })
                }
                className="mt-1 w-full rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 text-xs"
              />
            </div>
            <label className="flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={editingService.active}
                onChange={(e) =>
                  setEditingService({ ...editingService, active: e.target.checked })
                }
                className="accent-[#D4AF6A]"
              />
              Service Enabled
            </label>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditingService(null)}
                className="rounded-lg border border-[#E8DFD1]/15 px-4 py-2 text-xs text-[#A89F91]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="rounded-lg bg-[#D4AF6A] px-5 py-2 text-xs font-semibold text-[#0C0B0A]"
              >
                Save Service
              </button>
            </div>
          </motion.form>
        </motion.div>
        )}
      </AnimatePresence>

      {/* Reschedule Modal */}
      <AnimatePresence>
        {rescheduleTarget && (
          <motion.div
            initial={shouldReduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: STUDIO_EASE }}
            onClick={() => setRescheduleTarget(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          >
            <motion.form
              initial={shouldReduce ? false : { opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 6 }}
              transition={{ duration: 0.24, ease: STUDIO_EASE }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleConfirmReschedule}
              className="w-full max-w-sm rounded-2xl border border-[#E8DFD1]/15 bg-[#141210] p-6 space-y-4"
            >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-semibold text-[#F5F1EA]">
                Reschedule {rescheduleTarget.bookingCode}
              </h3>
              <button
                type="button"
                onClick={() => setRescheduleTarget(null)}
                aria-label="Close reschedule modal"
                className="text-[#A89F91] hover:text-[#F5F1EA]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div>
              <label className="block text-xs text-[#A89F91]">New Date</label>
              <input
                type="date"
                required
                min={localTodayIsoDate()}
                value={rescheduleDate}
                onChange={(e) => setRescheduleDate(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 font-mono text-xs"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A89F91]">New Time (HH:MM)</label>
              <div className="mt-1 flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#D4AF6A]" />
                <input
                  type="time"
                  required
                  value={rescheduleTime}
                  onChange={(e) => setRescheduleTime(e.target.value)}
                  className="w-full rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 font-mono text-xs"
                />
              </div>
            </div>
            {config.barbers.length > 0 && (
              <div>
                <label className="block text-xs text-[#A89F91]">Barber</label>
                <select
                  value={rescheduleBarber}
                  onChange={(e) => setRescheduleBarber(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3 py-2 text-xs text-[#F5F1EA]"
                >
                  {config.barbers.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setRescheduleTarget(null)}
                className="rounded-lg border border-[#E8DFD1]/15 px-4 py-2 text-xs text-[#A89F91]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="rounded-lg bg-[#D4AF6A] px-5 py-2 text-xs font-semibold text-[#0C0B0A]"
              >
                Save New Time
              </button>
            </div>
          </motion.form>
        </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirm && (
          <motion.div
            initial={shouldReduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: STUDIO_EASE }}
            onClick={() => !busy && setDeleteConfirm(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-confirm-title"
          >
            <motion.div
              initial={shouldReduce ? false : { opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 6 }}
              transition={{ duration: 0.24, ease: STUDIO_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-2xl border border-red-400/30 bg-[#141210] p-6 space-y-4"
            >
              <h3 id="delete-confirm-title" className="font-display text-xl font-semibold text-[#F5F1EA]">
                {deleteConfirm.title}
              </h3>
              <p className="text-xs leading-relaxed text-[#A89F91]">{deleteConfirm.detail}</p>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setDeleteConfirm(null)}
                  className="rounded-lg border border-[#E8DFD1]/15 px-4 py-2 text-xs text-[#A89F91] hover:text-[#F5F1EA]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={async () => {
                    setBusy(true);
                    try {
                      await deleteConfirm.action();
                      setDeleteConfirm(null);
                    } catch (err) {
                      setErrorBanner(getFriendlyErrorMessage(err, 'Delete operation failed.'));
                    } finally {
                      setBusy(false);
                    }
                  }}
                  className="rounded-lg bg-red-500/90 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500 disabled:opacity-50"
                >
                  {busy ? 'Deleting...' : deleteConfirm.confirmLabel}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageEnter>
  );
};

export const AdminPortalPage: React.FC = () => (
  <>
    <SeoHead
      title="Admin Portal | SRKDOST Barber Studio"
      description="Private studio management portal for SRKDOST Barber Studio."
      canonicalPath="/admin"
      noindex
    />
    <AdminPortalInner />
  </>
);

