import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { CANONICAL_70_HAIRCUTS } from '../data/haircutsCatalog';
import {
  DEFAULT_FAQS,
  DEFAULT_SERVICES,
  DEFAULT_STUDIO_CONFIG,
  DEFAULT_STUDIO_CONTENT,
} from '../data/defaults';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  BookedSlot,
  BookingRecord,
  BookingStatus,
  BookingStatusCard,
  ContactMessage,
  FaqEntry,
  HaircutDesign,
  ReviewEntry,
  ServiceItem,
  StudioConfig,
  StudioContent,
} from '../types/studio';

export function buildSlotKey(date: string, timeSlot: string, barberName: string): string {
  const safeTime = timeSlot.replace(':', '-');
  const safeBarber = barberName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40) || 'any';
  return `${date}_${safeTime}_${safeBarber}`;
}

export function generateBookingCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  const randomBytes = new Uint8Array(6);
  crypto.getRandomValues(randomBytes);
  for (let i = 0; i < 6; i++) {
    suffix += chars[randomBytes[i] % chars.length];
  }
  return `SRK-${suffix}`;
}

export async function safeReadJson<T>(res: Response): Promise<T> {
  const text = await res.text();
  if (!text) return {} as T;
  try {
    return JSON.parse(text) as T;
  } catch {
    return {} as T;
  }
}

export function computeTimeSlotsForDate(
  dateStr: string,
  config: StudioConfig,
  bookedSlots: BookedSlot[],
  barberName: string
): { time: string; available: boolean; reason?: string }[] {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return [];

  const [y, m, d] = dateStr.split('-').map(Number);
  const selectedDate = new Date(y, m - 1, d);
  if (
    selectedDate.getFullYear() !== y ||
    selectedDate.getMonth() !== m - 1 ||
    selectedDate.getDate() !== d
  ) {
    return [];
  }

  const today = new Date();
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  if (selectedDate < todayStart) return [];
  if (config.blockedDates.includes(dateStr)) return [];
  if (!config.workingDays.includes(selectedDate.getDay())) return [];

  if (!/^\d{2}:\d{2}$/.test(config.openHour) || !/^\d{2}:\d{2}$/.test(config.closeHour)) {
    return [];
  }
  const [openH, openM] = config.openHour.split(':').map(Number);
  const [closeH, closeM] = config.closeHour.split(':').map(Number);
  const openMinutes = openH * 60 + openM;
  const closeMinutes = closeH * 60 + closeM;
  const duration = Math.max(15, Number(config.slotDurationMinutes) || 30);
  const buffer = Math.max(0, Number(config.bufferMinutes) || 0);
  if (openMinutes >= closeMinutes) return [];
  const step = Math.max(15, duration + buffer);

  const isToday =
    selectedDate.getFullYear() === today.getFullYear() &&
    selectedDate.getMonth() === today.getMonth() &&
    selectedDate.getDate() === today.getDate();
  const nowMinutes = today.getHours() * 60 + today.getMinutes();

  const takenTimes = new Set(
    bookedSlots
      .filter((s) => s.date === dateStr && s.barberName === barberName)
      .map((s) => s.timeSlot)
  );

  const slots: { time: string; available: boolean; reason?: string }[] = [];
  for (let t = openMinutes; t + duration <= closeMinutes; t += step) {
    const hh = String(Math.floor(t / 60)).padStart(2, '0');
    const mm = String(t % 60).padStart(2, '0');
    const label = `${hh}:${mm}`;
    if (isToday && t <= nowMinutes + 15) {
      slots.push({ time: label, available: false, reason: 'Past' });
    } else if (takenTimes.has(label)) {
      slots.push({ time: label, available: false, reason: 'Reserved' });
    } else {
      slots.push({ time: label, available: true });
    }
  }
  return slots;
}

export async function fetchHaircuts(): Promise<HaircutDesign[]> {
  try {
    const q = query(collection(db, 'haircuts'), orderBy('sortOrder', 'asc'), limit(120));
    const snap = await getDocs(q);
    if (snap.empty) {
      return CANONICAL_70_HAIRCUTS;
    }
    const dbMap = new Map<string, Partial<HaircutDesign>>();
    const extraCustom: HaircutDesign[] = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data() as HaircutDesign;
      dbMap.set(docSnap.id, data);
      if (!CANONICAL_70_HAIRCUTS.some((c) => c.id === docSnap.id)) {
        extraCustom.push({
          ...data,
          id: docSnap.id,
          silhouetteProfile: data.silhouetteProfile ?? {
            fadeHeight: 0.45,
            topVolume: 0.6,
            lengthBack: 0.25,
            partStyle: 'textured',
            hasBeard: false,
            beardThickness: 0,
            accentAngle: 24,
          },
        });
      }
    });

    const merged = CANONICAL_70_HAIRCUTS.map((canonical) => {
      const override = dbMap.get(canonical.id);
      if (!override) return canonical;
      const hasCustomOverrideImage = Boolean(
        override.imageUrl && override.imageUrl.trim() && !override.imageIsPlaceholder
      );
      return {
        ...canonical,
        ...override,
        id: canonical.id,
        imageUrl: hasCustomOverrideImage ? override.imageUrl! : canonical.imageUrl,
        imageIsPlaceholder: hasCustomOverrideImage
          ? Boolean(override.imageIsPlaceholder)
          : canonical.imageIsPlaceholder,
        silhouetteProfile: canonical.silhouetteProfile,
      };
    });

    return [...merged, ...extraCustom].sort((a, b) => a.sortOrder - b.sortOrder);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'haircuts');
  }
}

export async function saveHaircutDesign(design: HaircutDesign): Promise<void> {
  const name = design.name.trim();
  const description = design.description.trim();
  const hairType = design.hairType.trim();
  const imageUrl = (design.imageUrl ?? '').trim();

  if (name.length < 2 || name.length > 80) {
    throw new Error('Haircut name must be between 2 and 80 characters.');
  }
  if (description.length < 5 || description.length > 400) {
    throw new Error('Description must be between 5 and 400 characters.');
  }
  if (hairType.length < 2 || hairType.length > 100) {
    throw new Error('Suitable hair type must be between 2 and 100 characters.');
  }
  if (imageUrl) {
    if (imageUrl.length > 600000) {
      throw new Error('Uploaded image is too large. Please pick a smaller image.');
    }
    if (!/^(https?:\/\/|\/src\/assets\/|data:image\/(jpeg|png|webp);base64,)/.test(imageUrl)) {
      throw new Error('Image URL must start with https://, http://, /src/assets/, or be an uploaded JPG/PNG/WebP image.');
    }
  }

  try {
    const ref = doc(db, 'haircuts', design.id);
    await setDoc(ref, {
      id: design.id,
      name,
      category: design.category,
      description,
      hairType,
      maintenanceLevel: design.maintenanceLevel,
      imageUrl,
      imageIsPlaceholder: design.imageIsPlaceholder,
      featured: design.featured,
      active: design.active,
      sortOrder: design.sortOrder,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `haircuts/${design.id}`);
  }
}

export async function deleteHaircutDesign(haircutId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'haircuts', haircutId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `haircuts/${haircutId}`);
  }
}

export async function fetchServices(): Promise<ServiceItem[]> {
  try {
    const q = query(collection(db, 'services'), orderBy('sortOrder', 'asc'), limit(50));
    const snap = await getDocs(q);
    if (snap.empty) return DEFAULT_SERVICES;
    return snap.docs.map((d) => ({ ...(d.data() as ServiceItem), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'services');
  }
}

export async function saveServiceItem(service: ServiceItem): Promise<void> {
  const name = service.name.trim();
  const description = service.description.trim();
  if (name.length < 2 || name.length > 100) {
    throw new Error('Service name must be between 2 and 100 characters.');
  }
  if (description.length < 5 || description.length > 400) {
    throw new Error('Service description must be between 5 and 400 characters.');
  }
  if (
    service.durationMinutes !== null &&
    (!Number.isFinite(service.durationMinutes) || service.durationMinutes < 5 || service.durationMinutes > 360)
  ) {
    throw new Error('Service duration must be between 5 and 360 minutes (or left empty).');
  }
  if (
    service.priceInr !== null &&
    (!Number.isFinite(service.priceInr) || service.priceInr < 0 || service.priceInr > 100000)
  ) {
    throw new Error('Service price must be between ₹0 and ₹100,000 (or left empty).');
  }

  try {
    await setDoc(doc(db, 'services', service.id), {
      id: service.id,
      name,
      category: service.category,
      description,
      durationMinutes: service.durationMinutes,
      priceInr: service.priceInr,
      active: service.active,
      sortOrder: service.sortOrder,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `services/${service.id}`);
  }
}

export async function deleteServiceItem(serviceId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'services', serviceId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `services/${serviceId}`);
  }
}

export async function fetchStudioConfig(): Promise<StudioConfig> {
  try {
    const snap = await getDoc(doc(db, 'studio_settings', 'config'));
    if (!snap.exists()) return DEFAULT_STUDIO_CONFIG;
    return { ...DEFAULT_STUDIO_CONFIG, ...(snap.data() as Partial<StudioConfig>) };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'studio_settings/config');
  }
}

export async function saveStudioConfig(config: StudioConfig): Promise<void> {
  if (!/^\d{2}:\d{2}$/.test(config.openHour) || !/^\d{2}:\d{2}$/.test(config.closeHour)) {
    throw new Error('Opening and closing times must use HH:MM format.');
  }
  const [oh, om] = config.openHour.split(':').map(Number);
  const [ch, cm] = config.closeHour.split(':').map(Number);
  if (oh * 60 + om >= ch * 60 + cm) {
    throw new Error('Closing time must be later than opening time.');
  }
  if (!Number.isFinite(config.slotDurationMinutes) || config.slotDurationMinutes < 15 || config.slotDurationMinutes > 180) {
    throw new Error('Slot duration must be between 15 and 180 minutes.');
  }
  if (!Number.isFinite(config.bufferMinutes) || config.bufferMinutes < 0 || config.bufferMinutes > 60) {
    throw new Error('Buffer time must be between 0 and 60 minutes.');
  }
  const cleanBarbers = config.barbers.map((b) => b.trim()).filter((b) => b.length >= 2 && b.length <= 80);
  if (cleanBarbers.length === 0) {
    throw new Error('Please keep at least one barber with a name of at least 2 characters.');
  }

  const cleanWorkingDays = Array.from(
    new Set(config.workingDays.filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))
  ).sort((a, b) => a - b);
  const cleanBlockedDates = Array.from(
    new Set(config.blockedDates.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)))
  ).sort();

  try {
    await setDoc(doc(db, 'studio_settings', 'config'), {
      workingDays: cleanWorkingDays,
      openHour: config.openHour,
      closeHour: config.closeHour,
      slotDurationMinutes: config.slotDurationMinutes,
      bufferMinutes: config.bufferMinutes,
      barbers: cleanBarbers.slice(0, 20),
      blockedDates: cleanBlockedDates.slice(0, 60),
      requireAdminApproval: config.requireAdminApproval,
      allowCustomerReschedule: config.allowCustomerReschedule,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'studio_settings/config');
  }
}

export async function fetchStudioContent(): Promise<StudioContent> {
  try {
    const snap = await getDoc(doc(db, 'studio_settings', 'content'));
    if (!snap.exists()) return DEFAULT_STUDIO_CONTENT;
    return { ...DEFAULT_STUDIO_CONTENT, ...(snap.data() as Partial<StudioContent>) };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'studio_settings/content');
  }
}

export async function saveStudioContent(content: StudioContent): Promise<void> {
  const mapEmbedUrl = content.mapEmbedUrl.trim();
  if (mapEmbedUrl && !mapEmbedUrl.startsWith('https://')) {
    throw new Error('Map embed URL must start with https:// (or be left blank).');
  }
  if (mapEmbedUrl.length > 500) {
    throw new Error('Map embed URL must be 500 characters or fewer.');
  }
  const email = content.email.trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Please enter a valid studio email address (or leave it blank).');
  }

  try {
    await setDoc(doc(db, 'studio_settings', 'content'), {
      brandName: (content.brandName.trim() || 'SRKDOST').slice(0, 80),
      tagline: content.tagline.trim().slice(0, 160),
      heroHeadline: content.heroHeadline.trim().slice(0, 160),
      heroIntro: content.heroIntro.trim().slice(0, 400),
      aboutStory: content.aboutStory.trim().slice(0, 2000),
      mission: content.mission.trim().slice(0, 600),
      vision: content.vision.trim().slice(0, 600),
      philosophy: content.philosophy.trim().slice(0, 600),
      foundingYear: content.foundingYear.trim().slice(0, 40),
      milestones: content.milestones.slice(0, 12),
      teamMembers: content.teamMembers.slice(0, 20),
      address: content.address.trim().slice(0, 300),
      email: email.slice(0, 150),
      openingHoursDisplay: content.openingHoursDisplay.trim().slice(0, 200),
      mapEmbedUrl,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'studio_settings/content');
  }
}

export async function fetchFaqs(): Promise<FaqEntry[]> {
  try {
    const q = query(collection(db, 'faqs'), orderBy('sortOrder', 'asc'), limit(60));
    const snap = await getDocs(q);
    if (snap.empty) return DEFAULT_FAQS;
    return snap.docs.map((d) => ({ ...(d.data() as FaqEntry), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'faqs');
  }
}

export async function saveFaqEntry(faq: FaqEntry): Promise<void> {
  const question = faq.question.trim();
  const answer = faq.answer.trim();
  const category = faq.category.trim();
  if (question.length < 5 || question.length > 240) {
    throw new Error('FAQ question must be between 5 and 240 characters.');
  }
  if (answer.length < 5 || answer.length > 1200) {
    throw new Error('FAQ answer must be between 5 and 1200 characters.');
  }
  if (category.length < 2 || category.length > 60) {
    throw new Error('FAQ category must be between 2 and 60 characters.');
  }

  try {
    await setDoc(doc(db, 'faqs', faq.id), {
      id: faq.id,
      question,
      answer,
      category,
      sortOrder: faq.sortOrder,
      active: faq.active,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `faqs/${faq.id}`);
  }
}

export async function deleteFaqEntry(faqId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'faqs', faqId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `faqs/${faqId}`);
  }
}

export async function fetchReviews(includeUnpublished = false): Promise<ReviewEntry[]> {
  try {
    const q = includeUnpublished
      ? query(collection(db, 'reviews'), limit(50))
      : query(collection(db, 'reviews'), where('published', '==', true), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as ReviewEntry), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'reviews');
  }
}

export async function saveReviewEntry(review: ReviewEntry): Promise<void> {
  const authorName = review.authorName.trim();
  const comment = review.comment.trim();
  if (authorName.length < 2 || authorName.length > 80) {
    throw new Error('Client name must be between 2 and 80 characters.');
  }
  if (comment.length < 5 || comment.length > 600) {
    throw new Error('Review comment must be between 5 and 600 characters.');
  }
  if (!Number.isFinite(review.rating) || review.rating < 1 || review.rating > 5) {
    throw new Error('Rating must be between 1 and 5.');
  }

  try {
    const ref = doc(db, 'reviews', review.id);
    const existing = await getDoc(ref);
    await setDoc(ref, {
      id: review.id,
      authorName,
      serviceLabel: (review.serviceLabel ?? '').trim().slice(0, 80),
      rating: review.rating,
      comment,
      published: review.published,
      createdAt: existing.exists() ? existing.data().createdAt : serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `reviews/${review.id}`);
  }
}

export async function deleteReviewEntry(reviewId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'reviews', reviewId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `reviews/${reviewId}`);
  }
}

export async function fetchBookedSlotsForDate(date: string): Promise<BookedSlot[]> {
  try {
    const q = query(collection(db, 'booked_slots'), where('date', '==', date), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as BookedSlot);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'booked_slots');
  }
}

export async function createAtomicBooking(input: {
  customerName: string;
  customerPhone: string;
  serviceId: string;
  serviceName: string;
  haircutId: string;
  haircutName: string;
  barberName: string;
  date: string;
  timeSlot: string;
  notes: string;
  requireAdminApproval: boolean;
}): Promise<BookingStatusCard> {
  // Server-side validation check first
  const checkRes = await fetch('/api/bookings/validate-slot', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      customerName: input.customerName,
      customerPhone: input.customerPhone,
      date: input.date,
      timeSlot: input.timeSlot,
      serviceId: input.serviceId,
      haircutId: input.haircutId,
      barberName: input.barberName,
      notes: input.notes,
    }),
  });
  const checkData = await safeReadJson<{ valid?: boolean; error?: string }>(checkRes);
  if (!checkRes.ok || !checkData.valid) {
    throw new Error(checkData.error || 'Selected time slot is invalid or in the past.');
  }

  // Re-verify live studio config, active service, and active haircut from Firestore when customized
  let verifiedConfig: StudioConfig = DEFAULT_STUDIO_CONFIG;
  try {
    const cfgSnap = await getDoc(doc(db, 'studio_settings', 'config'));
    if (cfgSnap.exists()) {
      verifiedConfig = { ...DEFAULT_STUDIO_CONFIG, ...(cfgSnap.data() as Partial<StudioConfig>) };
    }
  } catch {
    verifiedConfig = { ...DEFAULT_STUDIO_CONFIG, requireAdminApproval: input.requireAdminApproval };
  }

  if (verifiedConfig.blockedDates.includes(input.date)) {
    throw new Error('The selected date is blocked or marked as a studio holiday.');
  }

  const [yy, mm, dd] = input.date.split('-').map(Number);
  const slotDay = new Date(yy, mm - 1, dd).getDay();
  if (!verifiedConfig.workingDays.includes(slotDay)) {
    throw new Error('The studio is closed on the selected day of the week.');
  }

  if (
    verifiedConfig.barbers.length > 0 &&
    !verifiedConfig.barbers.includes(input.barberName)
  ) {
    throw new Error('The selected barber is no longer available. Please refresh and choose again.');
  }

  let verifiedServiceName = input.serviceName;
  try {
    const svcSnap = await getDoc(doc(db, 'services', input.serviceId));
    if (svcSnap.exists()) {
      const svcData = svcSnap.data() as Partial<ServiceItem>;
      if (svcData.active === false) {
        throw new Error('Selected service is currently unavailable.');
      }
      if (typeof svcData.name === 'string' && svcData.name.trim()) {
        verifiedServiceName = svcData.name.trim();
      }
    }
  } catch (err) {
    if (err instanceof Error && err.message.includes('currently unavailable')) throw err;
  }

  let verifiedHaircutName = input.haircutName;
  try {
    const hcSnap = await getDoc(doc(db, 'haircuts', input.haircutId));
    if (hcSnap.exists()) {
      const hcData = hcSnap.data() as Partial<HaircutDesign>;
      if (hcData.active === false) {
        throw new Error('Selected haircut design is currently hidden.');
      }
      if (typeof hcData.name === 'string' && hcData.name.trim()) {
        verifiedHaircutName = hcData.name.trim();
      }
    }
  } catch (err) {
    if (err instanceof Error && err.message.includes('currently hidden')) throw err;
  }

  // Re-check valid time slot boundaries against live studio hours
  const existingSlotsSnap = await getDocs(
    query(collection(db, 'booked_slots'), where('date', '==', input.date), limit(100))
  );
  const currentBooked = existingSlotsSnap.docs.map((d) => d.data() as BookedSlot);
  const computedSlots = computeTimeSlotsForDate(
    input.date,
    verifiedConfig,
    currentBooked,
    input.barberName
  );
  const matchedSlot = computedSlots.find((s) => s.time === input.timeSlot);
  if (!matchedSlot || !matchedSlot.available) {
    throw new Error(
      matchedSlot?.reason === 'Reserved'
        ? 'This time slot was just reserved by another guest. Please select a different time.'
        : 'Selected time slot is outside studio hours or no longer available.'
    );
  }

  const bookingCode = generateBookingCode();
  const slotKey = buildSlotKey(input.date, input.timeSlot, input.barberName);
  const initialStatus: BookingStatus = verifiedConfig.requireAdminApproval ? 'Pending' : 'Confirmed';

  const bookingRef = doc(db, 'bookings', bookingCode);
  const slotRef = doc(db, 'booked_slots', slotKey);
  const statusRef = doc(db, 'booking_status', bookingCode);

  try {
    await runTransaction(db, async (tx) => {
      const existingSlot = await tx.get(slotRef);
      if (existingSlot.exists()) {
        throw new Error('SLOT_ALREADY_BOOKED');
      }

      tx.set(slotRef, {
        slotKey,
        date: input.date,
        timeSlot: input.timeSlot,
        barberName: input.barberName,
        bookingCode,
        createdAt: serverTimestamp(),
      });

      tx.set(bookingRef, {
        bookingCode,
        slotKey,
        customerName: input.customerName.trim(),
        customerPhone: input.customerPhone.trim(),
        serviceId: input.serviceId,
        serviceName: verifiedServiceName,
        haircutId: input.haircutId,
        haircutName: verifiedHaircutName,
        barberName: input.barberName,
        date: input.date,
        timeSlot: input.timeSlot,
        notes: input.notes.trim(),
        status: initialStatus,
        rescheduleRequested: false,
        rescheduleNote: '',
        cancelRequested: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      tx.set(statusRef, {
        bookingCode,
        slotKey,
        serviceName: verifiedServiceName,
        haircutName: verifiedHaircutName,
        barberName: input.barberName,
        date: input.date,
        timeSlot: input.timeSlot,
        status: initialStatus,
        rescheduleRequested: false,
        rescheduleNote: '',
        cancelRequested: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    return {
      bookingCode,
      slotKey,
      serviceName: verifiedServiceName,
      haircutName: verifiedHaircutName,
      barberName: input.barberName,
      date: input.date,
      timeSlot: input.timeSlot,
      status: initialStatus,
      rescheduleRequested: false,
      rescheduleNote: '',
      cancelRequested: false,
    };
  } catch (error) {
    if (error instanceof Error && error.message === 'SLOT_ALREADY_BOOKED') {
      throw new Error('This time slot was just reserved by another guest. Please select a different time.');
    }
    handleFirestoreError(error, OperationType.CREATE, `bookings/${bookingCode}`);
  }
}

export async function lookupBookingStatus(bookingCode: string): Promise<BookingStatusCard | null> {
  const clean = bookingCode.trim().toUpperCase();
  if (!/^[a-zA-Z0-9_-]{4,64}$/.test(clean)) return null;
  try {
    const snap = await getDoc(doc(db, 'booking_status', clean));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      bookingCode: data.bookingCode,
      slotKey: data.slotKey,
      serviceName: data.serviceName,
      haircutName: data.haircutName,
      barberName: data.barberName,
      date: data.date,
      timeSlot: data.timeSlot,
      status: data.status,
      rescheduleRequested: Boolean(data.rescheduleRequested),
      rescheduleNote: data.rescheduleNote ?? '',
      cancelRequested: Boolean(data.cancelRequested),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `booking_status/${clean}`);
  }
}

export async function submitBookingChangeRequest(
  bookingCode: string,
  type: 'cancel' | 'reschedule',
  note: string
): Promise<void> {
  try {
    await updateDoc(doc(db, 'booking_status', bookingCode), {
      cancelRequested: type === 'cancel',
      rescheduleRequested: type === 'reschedule',
      rescheduleNote: note.trim().slice(0, 300),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `booking_status/${bookingCode}`);
  }
}

export async function fetchAllBookingsAdmin(): Promise<BookingRecord[]> {
  try {
    const q = query(collection(db, 'bookings'), orderBy('createdAt', 'desc'), limit(200));
    const snap = await getDocs(q);
    const records: BookingRecord[] = [];
    for (const d of snap.docs) {
      const data = d.data();
      let rescheduleRequested = Boolean(data.rescheduleRequested);
      let cancelRequested = Boolean(data.cancelRequested);
      let rescheduleNote = data.rescheduleNote ?? '';

      if (data.status === 'Pending' || data.status === 'Confirmed') {
        try {
          const st = await getDoc(doc(db, 'booking_status', d.id));
          if (st.exists()) {
            rescheduleRequested = Boolean(st.data().rescheduleRequested);
            cancelRequested = Boolean(st.data().cancelRequested);
            rescheduleNote = st.data().rescheduleNote ?? rescheduleNote;
          }
        } catch {
          // keep booking record values
        }
      }

      records.push({
        bookingCode: data.bookingCode,
        slotKey: data.slotKey,
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        serviceId: data.serviceId,
        serviceName: data.serviceName,
        haircutId: data.haircutId,
        haircutName: data.haircutName,
        barberName: data.barberName,
        date: data.date,
        timeSlot: data.timeSlot,
        notes: data.notes ?? '',
        status: data.status,
        rescheduleRequested,
        rescheduleNote,
        cancelRequested,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : '',
        updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : '',
      });
    }
    return records;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'bookings');
  }
}

export async function updateBookingAdmin(
  booking: BookingRecord,
  updates: {
    status?: BookingStatus;
    date?: string;
    timeSlot?: string;
    barberName?: string;
  }
): Promise<void> {
  const newDate = updates.date ?? booking.date;
  const newTime = updates.timeSlot ?? booking.timeSlot;
  const newBarber = updates.barberName ?? booking.barberName;
  const newStatus = updates.status ?? booking.status;
  const newSlotKey = buildSlotKey(newDate, newTime, newBarber);
  const slotChanged = newSlotKey !== booking.slotKey;
  const releasesSlot = newStatus === 'Cancelled' || newStatus === 'Rejected';

  try {
    if (slotChanged && !releasesSlot) {
      const targetSlotSnap = await getDoc(doc(db, 'booked_slots', newSlotKey));
      if (targetSlotSnap.exists() && targetSlotSnap.data().bookingCode !== booking.bookingCode) {
        throw new Error('The target reschedule time slot is already occupied.');
      }
    }

    const batch = writeBatch(db);
    const bookingRef = doc(db, 'bookings', booking.bookingCode);
    const statusRef = doc(db, 'booking_status', booking.bookingCode);

    if (releasesSlot) {
      batch.delete(doc(db, 'booked_slots', booking.slotKey));
    } else if (slotChanged) {
      batch.delete(doc(db, 'booked_slots', booking.slotKey));
      batch.set(doc(db, 'booked_slots', newSlotKey), {
        slotKey: newSlotKey,
        date: newDate,
        timeSlot: newTime,
        barberName: newBarber,
        bookingCode: booking.bookingCode,
        createdAt: serverTimestamp(),
      });
    }

    const clearRequests = slotChanged || releasesSlot || newStatus === 'Confirmed' || newStatus === 'Completed';

    batch.update(bookingRef, {
      slotKey: newSlotKey,
      date: newDate,
      timeSlot: newTime,
      barberName: newBarber,
      status: newStatus,
      rescheduleRequested: clearRequests ? false : booking.rescheduleRequested,
      rescheduleNote: clearRequests ? '' : booking.rescheduleNote,
      cancelRequested: clearRequests ? false : booking.cancelRequested,
      updatedAt: serverTimestamp(),
    });

    batch.update(statusRef, {
      slotKey: newSlotKey,
      date: newDate,
      timeSlot: newTime,
      barberName: newBarber,
      status: newStatus,
      rescheduleRequested: clearRequests ? false : booking.rescheduleRequested,
      rescheduleNote: clearRequests ? '' : booking.rescheduleNote,
      cancelRequested: clearRequests ? false : booking.cancelRequested,
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    if (error instanceof Error && error.message.includes('already occupied')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.UPDATE, `bookings/${booking.bookingCode}`);
  }
}

export async function submitContactMessage(input: {
  name: string;
  contactInfo: string;
  subject: string;
  message: string;
}): Promise<{ emailSent: boolean }> {
  const id = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const cleanPayload = {
    name: input.name.trim(),
    contactInfo: input.contactInfo.trim(),
    subject: input.subject.trim(),
    message: input.message.trim(),
  };

  try {
    await setDoc(doc(db, 'contact_messages', id), {
      id,
      ...cleanPayload,
      status: 'New',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `contact_messages/${id}`);
  }

  try {
    const notifyRes = await fetch('/api/contact/notify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messageId: id, ...cleanPayload }),
    });
    const notifyData = await safeReadJson<{ sent?: boolean }>(notifyRes);
    return { emailSent: Boolean(notifyRes.ok && notifyData.sent) };
  } catch {
    return { emailSent: false };
  }
}

export async function fetchContactMessagesAdmin(): Promise<ContactMessage[]> {
  try {
    const q = query(collection(db, 'contact_messages'), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: data.name,
        contactInfo: data.contactInfo,
        subject: data.subject,
        message: data.message,
        status: data.status,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : '',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'contact_messages');
  }
}

export async function updateContactMessageStatus(
  id: string,
  status: 'New' | 'Reviewed' | 'Resolved'
): Promise<void> {
  try {
    await updateDoc(doc(db, 'contact_messages', id), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `contact_messages/${id}`);
  }
}
