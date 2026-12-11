import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { CalendarCheck2, CheckCircle2, Clock, Search, AlertCircle } from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import { getFriendlyErrorMessage } from '../lib/firebase';
import { SeoHead } from '../components/SeoHead';
import { PageEnter, STUDIO_EASE } from '../components/MotionPrimitives';
import {
  computeTimeSlotsForDate,
  createAtomicBooking,
  fetchBookedSlotsForDate,
  lookupBookingStatus,
  submitBookingChangeRequest,
} from '../lib/studioApi';
import { BookedSlot, BookingStatusCard } from '../types/studio';

function todayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const BookingPage: React.FC = () => {
  const { haircuts, services, config } = useStudio();
  const [searchParams] = useSearchParams();
  const prefersReducedMotion = useReducedMotion();

  const activeServices = useMemo(() => services.filter((s) => s.active), [services]);
  const activeHaircuts = useMemo(() => haircuts.filter((h) => h.active), [haircuts]);
  const barbers = config.barbers.length > 0 ? config.barbers : ['Senior Stylist (Any Available)'];

  const [mode, setMode] = useState<'book' | 'lookup'>('book');

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [selectedHaircutId, setSelectedHaircutId] = useState('');
  const [selectedBarber, setSelectedBarber] = useState(barbers[0]);
  const [date, setDate] = useState(todayIsoDate());
  const [selectedTimeSlot, setSelectedTimeSlot] = useState('');
  const [notes, setNotes] = useState('');

  const [bookedSlots, setBookedSlots] = useState<BookedSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [slotsError, setSlotsError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const submitGuardRef = useRef(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedReceipt, setConfirmedReceipt] = useState<BookingStatusCard | null>(null);

  // Lookup state
  const [lookupCode, setLookupCode] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState('');
  const [lookupResult, setLookupResult] = useState<BookingStatusCard | null>(null);
  const [changeNote, setChangeNote] = useState('');
  const [changeSubmitted, setChangeSubmitted] = useState('');
  const [changeRequestLoading, setChangeRequestLoading] = useState(false);

  useEffect(() => {
    const styleParam = searchParams.get('style');
    const serviceParam = searchParams.get('service');
    const codeParam = searchParams.get('code');

    const matchedStyle = styleParam
      ? activeHaircuts.find(
          (h) =>
            h.id === styleParam ||
            h.name
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/^-|-$/g, '') === styleParam
        )
      : undefined;

    if (matchedStyle) {
      setSelectedHaircutId(matchedStyle.id);
    } else if (!selectedHaircutId && activeHaircuts.length > 0) {
      setSelectedHaircutId(activeHaircuts[0].id);
    }

    if (serviceParam && activeServices.some((s) => s.id === serviceParam)) {
      setSelectedServiceId(serviceParam);
    } else if (!selectedServiceId && activeServices.length > 0) {
      setSelectedServiceId(activeServices[0].id);
    }

    if (codeParam) {
      const normalizedCode = codeParam.trim().toUpperCase();
      setMode('lookup');
      setLookupCode(normalizedCode);
      setLookupLoading(true);
      setLookupError('');
      void lookupBookingStatus(normalizedCode)
        .then((res) => {
          if (res) {
            setLookupResult(res);
          } else {
            setLookupError('No booking found matching that Booking ID.');
          }
        })
        .catch((err) => {
          setLookupError(getFriendlyErrorMessage(err, 'Unable to check booking details right now.'));
        })
        .finally(() => {
          setLookupLoading(false);
        });
    }
  }, [searchParams, activeHaircuts, activeServices, selectedHaircutId, selectedServiceId]);

  useEffect(() => {
    if (!barbers.includes(selectedBarber)) {
      setSelectedBarber(barbers[0]);
    }
  }, [barbers, selectedBarber]);

  useEffect(() => {
    let cancelled = false;
    async function loadSlots() {
      if (!date) return;
      setLoadingSlots(true);
      setSlotsError('');
      try {
        const slots = await fetchBookedSlotsForDate(date);
        if (!cancelled) {
          setBookedSlots(slots);
          setSelectedTimeSlot('');
        }
      } catch (err) {
        if (!cancelled) {
          setSlotsError(
            getFriendlyErrorMessage(err, 'Unable to load available time slots for this date.')
          );
        }
      } finally {
        if (!cancelled) setLoadingSlots(false);
      }
    }
    void loadSlots();
    return () => {
      cancelled = true;
    };
  }, [date]);

  const timeSlots = useMemo(
    () => computeTimeSlotsForDate(date, config, bookedSlots, selectedBarber),
    [date, config, bookedSlots, selectedBarber]
  );

  const openSlots = useMemo(() => timeSlots.filter((s) => s.available), [timeSlots]);
  const selectedService = activeServices.find((s) => s.id === selectedServiceId);
  const selectedHaircut = activeHaircuts.find((h) => h.id === selectedHaircutId);

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitGuardRef.current || submitting) return;
    setErrorMsg('');

    if (customerName.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    const phoneDigits = customerPhone.replace(/\D/g, '');
    if (phoneDigits.length < 10) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!selectedService) {
      setErrorMsg('Please select a service.');
      return;
    }
    if (!selectedHaircut) {
      setErrorMsg('Please select a haircut design.');
      return;
    }
    if (!selectedTimeSlot) {
      setErrorMsg('Please select an available time slot.');
      return;
    }
    if (!date || date < todayIsoDate()) {
      setErrorMsg('Please select today or a future appointment date.');
      return;
    }

    submitGuardRef.current = true;
    setSubmitting(true);
    try {
      const receipt = await createAtomicBooking({
        customerName,
        customerPhone,
        serviceId: selectedService.id,
        serviceName: selectedService.name,
        haircutId: selectedHaircut.id,
        haircutName: selectedHaircut.name,
        barberName: selectedBarber,
        date,
        timeSlot: selectedTimeSlot,
        notes,
        requireAdminApproval: config.requireAdminApproval,
      });
      setConfirmedReceipt(receipt);
      try {
        const updatedSlots = await fetchBookedSlotsForDate(date);
        setBookedSlots(updatedSlots);
      } catch {
        // Non-blocking refresh after booking already succeeded
      }
    } catch (err) {
      setErrorMsg(
        getFriendlyErrorMessage(err, 'Could not complete booking. Please try another slot.')
      );
      try {
        const updatedSlots = await fetchBookedSlotsForDate(date);
        setBookedSlots(updatedSlots);
        setSelectedTimeSlot('');
      } catch {
        // ignore refresh failure
      }
    } finally {
      submitGuardRef.current = false;
      setSubmitting(false);
    }
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError('');
    setChangeSubmitted('');
    if (!lookupCode.trim()) {
      setLookupError('Enter your Booking ID (e.g. SRK-XXXXXX).');
      return;
    }
    setLookupLoading(true);
    try {
      const result = await lookupBookingStatus(lookupCode);
      if (!result) {
        setLookupResult(null);
        setLookupError('No booking found matching that Booking ID.');
      } else {
        setLookupResult(result);
      }
    } catch (err) {
      setLookupError(getFriendlyErrorMessage(err, 'Unable to check booking details right now.'));
    } finally {
      setLookupLoading(false);
    }
  };

  const handleChangeRequest = async (type: 'cancel' | 'reschedule') => {
    if (!lookupResult || changeRequestLoading) return;
    setLookupError('');
    setChangeRequestLoading(true);
    try {
      await submitBookingChangeRequest(lookupResult.bookingCode, type, changeNote);
      const refreshed = await lookupBookingStatus(lookupResult.bookingCode);
      if (refreshed) setLookupResult(refreshed);
      setChangeSubmitted(
        type === 'cancel'
          ? 'Cancellation request recorded. Our studio team will update your booking shortly.'
          : 'Reschedule request recorded. Our studio team will follow up to confirm your new time.'
      );
      setChangeNote('');
    } catch (err) {
      setLookupError(
        getFriendlyErrorMessage(err, 'Could not submit request. Please try again or use WhatsApp.')
      );
    } finally {
      setChangeRequestLoading(false);
    }
  };

  const resetFormForNewBooking = () => {
    setConfirmedReceipt(null);
    setSelectedTimeSlot('');
    setNotes('');
    setErrorMsg('');
  };

  return (
    <main className="min-h-screen bg-[#0C0B0A] py-14 text-[#F5F1EA]">
      <SeoHead
        title={
          mode === 'lookup'
            ? 'Check Booking Status | SRKDOST Barber Studio'
            : 'Book Haircut & Beard Appointment Online | SRKDOST'
        }
        description="Reserve your barber chair online at SRKDOST Barber Studio. Choose your haircut style, preferred barber, date, and live available time slot."
        canonicalPath="/book"
        noindex={mode === 'lookup' || Boolean(confirmedReceipt)}
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Book Appointment', path: '/book' },
        ]}
      />
      <PageEnter className="mx-auto max-w-[1100px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E8DFD1]/10 pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-[#D4AF6A] uppercase">
              Online Chair Reservation
            </p>
            <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-[#F5F1EA]">
              Book Your Appointment
            </h1>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-[#E8DFD1]/10 bg-[#141210] p-1">
            <button
              type="button"
              onClick={() => setMode('book')}
              className={`relative rounded-md px-4 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                mode === 'book' ? 'text-[#0C0B0A]' : 'text-[#A89F91] hover:text-[#F5F1EA]'
              }`}
            >
              {mode === 'book' && (
                <motion.span
                  layoutId="booking-mode-pill"
                  transition={{ duration: 0.22, ease: STUDIO_EASE }}
                  className="absolute inset-0 rounded-md bg-[#D4AF6A]"
                />
              )}
              <span className="relative z-10">New Appointment</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('lookup')}
              className={`relative rounded-md px-4 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                mode === 'lookup' ? 'text-[#0C0B0A]' : 'text-[#A89F91] hover:text-[#F5F1EA]'
              }`}
            >
              {mode === 'lookup' && (
                <motion.span
                  layoutId="booking-mode-pill"
                  transition={{ duration: 0.22, ease: STUDIO_EASE }}
                  className="absolute inset-0 rounded-md bg-[#D4AF6A]"
                />
              )}
              <span className="relative z-10">View Booking Details</span>
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
        {mode === 'lookup' ? (
          <motion.section
            key="lookup-panel"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: STUDIO_EASE }}
            className="mx-auto mt-10 max-w-2xl rounded-2xl border border-[#E8DFD1]/10 bg-[#141210] p-6 sm:p-8"
          >
            <h2 className="font-display text-2xl font-semibold text-[#F5F1EA]">
              Check Booking Status
            </h2>
            <p className="mt-2 text-sm text-[#A89F91]">
              Enter the unique Booking ID shown on your reservation receipt to view status or request changes.
            </p>

            <form onSubmit={handleLookup} className="mt-6 flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={lookupCode}
                onChange={(e) => setLookupCode(e.target.value.toUpperCase())}
                placeholder="Enter Booking ID (e.g. SRK-7K9P2M)"
                aria-label="Booking ID"
                className="flex-1 rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-4 py-3 font-mono text-sm text-[#F5F1EA] placeholder-[#A89F91] focus:border-[#D4AF6A] focus:outline-none"
              />
              <button
                type="submit"
                disabled={lookupLoading}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#D4AF6A] px-6 py-3 text-sm font-semibold text-[#0C0B0A] hover:bg-[#E5C585] disabled:opacity-60"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                {lookupLoading ? 'Checking...' : 'Find Booking'}
              </button>
            </form>

            {lookupError && (
              <p className="mt-4 flex items-center gap-2 text-sm text-red-400">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                {lookupError}
              </p>
            )}

            {lookupResult && (
              <div className="mt-8 border-t border-[#E8DFD1]/10 pt-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#A89F91]">Booking ID</p>
                    <p className="font-mono text-xl font-semibold text-[#D4AF6A]">
                      {lookupResult.bookingCode}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-[#A89F91]">Current Status</p>
                    <p className="text-sm font-semibold text-[#F5F1EA]">{lookupResult.status}</p>
                  </div>
                </div>

                <dl className="mt-6 grid gap-4 sm:grid-cols-2 text-sm">
                  <div>
                    <dt className="text-xs text-[#A89F91]">Service</dt>
                    <dd className="mt-0.5 font-medium text-[#F5F1EA]">{lookupResult.serviceName}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#A89F91]">Haircut Design</dt>
                    <dd className="mt-0.5 font-medium text-[#F5F1EA]">{lookupResult.haircutName}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#A89F91]">Date &amp; Time</dt>
                    <dd className="mt-0.5 font-mono tabular-nums text-[#F5F1EA]">
                      {lookupResult.date} · {lookupResult.timeSlot}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#A89F91]">Barber</dt>
                    <dd className="mt-0.5 font-medium text-[#F5F1EA]">{lookupResult.barberName}</dd>
                  </div>
                </dl>

                {lookupResult.cancelRequested && (
                  <p className="mt-4 text-xs text-amber-300">
                    Cancellation request submitted — awaiting studio update.
                  </p>
                )}
                {lookupResult.rescheduleRequested && (
                  <p className="mt-4 text-xs text-amber-300">
                    Reschedule request submitted{lookupResult.rescheduleNote ? `: "${lookupResult.rescheduleNote}"` : '.'}
                  </p>
                )}

                {changeSubmitted && (
                  <p className="mt-4 text-sm text-emerald-400">{changeSubmitted}</p>
                )}

                {config.allowCustomerReschedule &&
                  (lookupResult.status === 'Pending' || lookupResult.status === 'Confirmed') && (
                    <div className="mt-6 border-t border-[#E8DFD1]/10 pt-5">
                      <label className="block text-xs font-medium text-[#A89F91]">
                        Optional Preferred New Time or Reason
                      </label>
                      <input
                        type="text"
                        value={changeNote}
                        onChange={(e) => setChangeNote(e.target.value)}
                        maxLength={250}
                        placeholder="e.g., Move to tomorrow evening 18:00"
                        className="mt-2 w-full rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3.5 py-2.5 text-sm text-[#F5F1EA] placeholder-[#A89F91] focus:border-[#D4AF6A] focus:outline-none"
                      />
                      <div className="mt-4 flex flex-wrap gap-3">
                        <button
                          type="button"
                          disabled={changeRequestLoading}
                          onClick={() => void handleChangeRequest('reschedule')}
                          className="rounded-lg border border-[#D4AF6A] px-4 py-2 text-xs font-semibold text-[#D4AF6A] hover:bg-[#D4AF6A] hover:text-[#0C0B0A] disabled:opacity-50"
                        >
                          {changeRequestLoading ? 'Submitting...' : 'Request Reschedule'}
                        </button>
                        <button
                          type="button"
                          disabled={changeRequestLoading}
                          onClick={() => void handleChangeRequest('cancel')}
                          className="rounded-lg border border-red-400/50 px-4 py-2 text-xs font-semibold text-red-300 hover:bg-red-500/15 disabled:opacity-50"
                        >
                          {changeRequestLoading ? 'Submitting...' : 'Request Cancellation'}
                        </button>
                      </div>
                    </div>
                  )}
              </div>
            )}
          </motion.section>
        ) : confirmedReceipt ? (
          <motion.section
            key="receipt-panel"
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.3, ease: STUDIO_EASE }}
            className="mx-auto mt-10 max-w-2xl rounded-2xl border border-[#D4AF6A]/40 bg-[#141210] p-8 shadow-2xl"
          >
            <div className="flex items-center gap-3 text-[#D4AF6A]">
              {confirmedReceipt.status === 'Confirmed' ? (
                <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
              ) : (
                <CalendarCheck2 className="h-8 w-8" aria-hidden="true" />
              )}
              <div>
                <p className="text-xs font-semibold tracking-wider uppercase">
                  Status: {confirmedReceipt.status}
                </p>
                <h2 className="font-display text-3xl font-bold text-[#F5F1EA]">
                  {confirmedReceipt.status === 'Confirmed'
                    ? 'Your Appointment Is Booked!'
                    : 'Booking Request Received'}
                </h2>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#A89F91]">
              {confirmedReceipt.status === 'Confirmed'
                ? 'Your appointment has been successfully confirmed in our schedule.'
                : 'Your slot is reserved and your request has been saved in our database. Our studio team will confirm it shortly.'}
            </p>

            <div className="mt-6 rounded-xl border border-[#E8DFD1]/10 bg-[#0C0B0A] p-5">
              <div className="flex items-center justify-between border-b border-[#E8DFD1]/10 pb-3">
                <span className="text-xs text-[#A89F91]">Unique Booking ID</span>
                <span className="font-mono text-lg font-semibold text-[#D4AF6A]">
                  {confirmedReceipt.bookingCode}
                </span>
              </div>
              <dl className="mt-4 grid gap-3 sm:grid-cols-2 text-sm">
                <div>
                  <dt className="text-xs text-[#A89F91]">Selected Service</dt>
                  <dd className="font-medium text-[#F5F1EA]">{confirmedReceipt.serviceName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#A89F91]">Haircut Design</dt>
                  <dd className="font-medium text-[#F5F1EA]">{confirmedReceipt.haircutName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#A89F91]">Date &amp; Time</dt>
                  <dd className="font-mono tabular-nums text-[#F5F1EA]">
                    {confirmedReceipt.date} · {confirmedReceipt.timeSlot}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#A89F91]">Barber</dt>
                  <dd className="font-medium text-[#F5F1EA]">{confirmedReceipt.barberName}</dd>
                </div>
              </dl>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  setLookupCode(confirmedReceipt.bookingCode);
                  setLookupResult(confirmedReceipt);
                  setMode('lookup');
                }}
                className="rounded-lg border border-[#D4AF6A] px-5 py-2.5 text-sm font-semibold text-[#D4AF6A] hover:bg-[#D4AF6A] hover:text-[#0C0B0A]"
              >
                View Booking Details
              </button>
              <button
                type="button"
                onClick={resetFormForNewBooking}
                className="rounded-lg bg-[#D4AF6A] px-5 py-2.5 text-sm font-semibold text-[#0C0B0A] hover:bg-[#E5C585]"
              >
                Book Another Appointment
              </button>
              <Link
                to="/"
                className="rounded-lg border border-[#E8DFD1]/15 px-5 py-2.5 text-sm font-medium text-[#A89F91] hover:text-[#F5F1EA]"
              >
                Back to Home
              </Link>
            </div>
          </motion.section>
        ) : (
          <motion.form
            key="booking-form"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: STUDIO_EASE }}
            onSubmit={handleBookingSubmit}
            className="mt-10 grid gap-8 lg:grid-cols-12"
          >
            {/* Form Fields */}
            <div className="space-y-6 lg:col-span-7">
              <div className="rounded-2xl border border-[#E8DFD1]/10 bg-[#141210] p-6">
                <h2 className="font-display text-xl font-semibold text-[#F5F1EA]">
                  01. Your Details
                </h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="customerName" className="block text-xs font-medium text-[#A89F91]">
                      Customer Name *
                    </label>
                    <input
                      id="customerName"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Full name"
                      className="mt-1.5 w-full rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3.5 py-2.5 text-sm text-[#F5F1EA] placeholder-[#A89F91]/60 focus:border-[#D4AF6A] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="customerPhone" className="block text-xs font-medium text-[#A89F91]">
                      Mobile Number *
                    </label>
                    <input
                      id="customerPhone"
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                      className="mt-1.5 w-full rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3.5 py-2.5 font-mono text-sm text-[#F5F1EA] placeholder-[#A89F91]/60 focus:border-[#D4AF6A] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-[#E8DFD1]/10 bg-[#141210] p-6">
                <h2 className="font-display text-xl font-semibold text-[#F5F1EA]">
                  02. Service &amp; Haircut Style
                </h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="serviceSelect" className="block text-xs font-medium text-[#A89F91]">
                      Selected Service *
                    </label>
                    <select
                      id="serviceSelect"
                      value={selectedServiceId}
                      onChange={(e) => setSelectedServiceId(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3.5 py-2.5 text-sm text-[#F5F1EA] focus:border-[#D4AF6A] focus:outline-none"
                    >
                      {activeServices.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                          {s.priceInr != null ? ` — ₹${s.priceInr}` : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="haircutSelect" className="block text-xs font-medium text-[#A89F91]">
                      Selected Haircut Design *
                    </label>
                    <select
                      id="haircutSelect"
                      value={selectedHaircutId}
                      onChange={(e) => setSelectedHaircutId(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3.5 py-2.5 text-sm text-[#F5F1EA] focus:border-[#D4AF6A] focus:outline-none"
                    >
                      {activeHaircuts.map((h) => (
                        <option key={h.id} value={h.id}>
                          {h.name} ({h.category})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {barbers.length > 1 && (
                  <div className="mt-4">
                    <label htmlFor="barberSelect" className="block text-xs font-medium text-[#A89F91]">
                      Preferred Barber
                    </label>
                    <select
                      id="barberSelect"
                      value={selectedBarber}
                      onChange={(e) => setSelectedBarber(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3.5 py-2.5 text-sm text-[#F5F1EA] focus:border-[#D4AF6A] focus:outline-none"
                    >
                      {barbers.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-[#E8DFD1]/10 bg-[#141210] p-6">
                <h2 className="font-display text-xl font-semibold text-[#F5F1EA]">
                  03. Date &amp; Available Time Slot
                </h2>

                <div className="mt-4">
                  <label htmlFor="appointmentDate" className="block text-xs font-medium text-[#A89F91]">
                    Appointment Date *
                  </label>
                  <input
                    id="appointmentDate"
                    type="date"
                    min={todayIsoDate()}
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="mt-1.5 w-full max-w-xs rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3.5 py-2.5 font-mono text-sm text-[#F5F1EA] focus:border-[#D4AF6A] focus:outline-none"
                  />
                </div>

                <div className="mt-5">
                  <p className="text-xs font-medium text-[#A89F91]">
                    Available Time Slots {loadingSlots ? '(Refreshing...)' : ''}
                  </p>
                  {slotsError ? (
                    <p className="mt-3 flex items-center gap-2 rounded-lg border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-300">
                      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      {slotsError}
                    </p>
                  ) : openSlots.length === 0 ? (
                    <p className="mt-3 rounded-lg border border-[#E8DFD1]/10 bg-[#0C0B0A] p-4 text-sm text-[#A89F91]">
                      {config.blockedDates.includes(date)
                        ? 'The studio is closed on this holiday/blocked date. Please choose another day.'
                        : 'No open appointment slots are available on this date. Please select another day.'}
                    </p>
                  ) : (
                    <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                      {openSlots.map((slot) => {
                        const isSelected = selectedTimeSlot === slot.time;
                        return (
                          <motion.button
                            key={slot.time}
                            type="button"
                            whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                            whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                            onClick={() => setSelectedTimeSlot(slot.time)}
                            className={`flex items-center justify-center gap-1.5 rounded-lg border py-2.5 font-mono text-xs font-semibold tabular-nums transition-colors ${
                              isSelected
                                ? 'border-[#D4AF6A] bg-[#D4AF6A] text-[#0C0B0A]'
                                : 'border-[#E8DFD1]/15 bg-[#0C0B0A] text-[#F5F1EA] hover:border-[#D4AF6A]/60'
                            }`}
                          >
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            {slot.time}
                          </motion.button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="mt-5">
                  <label htmlFor="notes" className="block text-xs font-medium text-[#A89F91]">
                    Optional Notes for Your Barber
                  </label>
                  <textarea
                    id="notes"
                    rows={3}
                    maxLength={450}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Mention hair texture preferences, beard length, or styling goals..."
                    className="mt-1.5 w-full rounded-lg border border-[#E8DFD1]/15 bg-[#0C0B0A] px-3.5 py-2.5 text-sm text-[#F5F1EA] placeholder-[#A89F91]/60 focus:border-[#D4AF6A] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Summary Sidebar */}
            <aside className="lg:col-span-5">
              <div className="sticky top-24 rounded-2xl border border-[#E8DFD1]/10 bg-[#141210] p-6">
                <h2 className="font-display text-2xl font-semibold text-[#F5F1EA]">
                  Booking Summary
                </h2>
                <p className="mt-1 text-xs text-[#A89F91]">
                  Review your selection before submitting.
                </p>

                <dl className="mt-6 space-y-4 border-t border-[#E8DFD1]/10 pt-5 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#A89F91]">Service</dt>
                    <dd className="text-right font-medium text-[#F5F1EA]">
                      {selectedService?.name ?? 'Not selected'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#A89F91]">Haircut Design</dt>
                    <dd className="text-right font-medium text-[#D4AF6A]">
                      {selectedHaircut?.name ?? 'Not selected'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#A89F91]">Barber</dt>
                    <dd className="text-right font-medium text-[#F5F1EA]">{selectedBarber}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#A89F91]">Date</dt>
                    <dd className="text-right font-mono tabular-nums text-[#F5F1EA]">{date}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#A89F91]">Time Slot</dt>
                    <dd className="text-right font-mono tabular-nums text-[#F5F1EA]">
                      {selectedTimeSlot || 'Select a slot'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 border-t border-[#E8DFD1]/10 pt-4">
                    <dt className="text-[#A89F91]">Estimated Price</dt>
                    <dd className="text-right font-mono font-semibold tabular-nums text-[#F5F1EA]">
                      {selectedService?.priceInr != null
                        ? `₹${selectedService.priceInr}`
                        : 'Set by studio'}
                    </dd>
                  </div>
                </dl>

                {errorMsg && (
                  <p className="mt-5 flex items-start gap-2 rounded-lg border border-red-400/30 bg-red-500/10 p-3 text-xs text-red-300">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{errorMsg}</span>
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting || !selectedTimeSlot}
                  className="mt-6 w-full rounded-lg bg-[#D4AF6A] px-6 py-3.5 text-sm font-semibold text-[#0C0B0A] transition-colors hover:bg-[#E5C585] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting
                    ? 'Confirming Reservation...'
                    : !selectedTimeSlot
                    ? 'Select a Time Slot to Continue'
                    : 'Confirm Booking'}
                </button>

                <p className="mt-3 text-center text-xs text-[#A89F91]">
                  {config.requireAdminApproval
                    ? 'Bookings are saved as Pending until verified by SRKDOST.'
                    : 'Your selected time slot is locked immediately upon confirmation.'}
                </p>
              </div>
            </aside>
          </motion.form>
        )}
        </AnimatePresence>
      </PageEnter>
    </main>
  );
};
