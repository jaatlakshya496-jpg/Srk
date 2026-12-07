export type HaircutCategory =
  | 'Fade Haircuts'
  | 'Classic Haircuts'
  | 'Modern Haircuts'
  | 'Short Haircuts'
  | 'Medium and Long Hair'
  | 'Trending and Special Styles'
  | 'Beard and Hair Combinations';

export type MaintenanceLevel = 'Low' | 'Medium' | 'High';

export type ServiceCategory =
  | 'Haircut'
  | 'Beard Styling'
  | 'Hair & Beard Combo'
  | 'Hair Styling'
  | 'Grooming';

export type BookingStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Completed'
  | 'Cancelled'
  | 'Rejected';

export interface HaircutDesign {
  id: string;
  name: string;
  category: HaircutCategory;
  description: string;
  hairType: string;
  maintenanceLevel: MaintenanceLevel;
  imageUrl?: string;
  imageIsPlaceholder: boolean;
  featured: boolean;
  active: boolean;
  sortOrder: number;
  silhouetteProfile: {
    fadeHeight: number; // 0 to 1
    topVolume: number; // 0 to 1
    lengthBack: number; // 0 to 1
    partStyle: 'left' | 'right' | 'center' | 'forward' | 'slick' | 'textured' | 'buzz';
    hasBeard: boolean;
    beardThickness: number; // 0 to 1
    accentAngle: number;
  };
  updatedAt?: string;
}

export interface ServiceItem {
  id: string;
  name: string;
  category: ServiceCategory;
  description: string;
  durationMinutes: number | null;
  priceInr: number | null;
  active: boolean;
  sortOrder: number;
  updatedAt?: string;
}

export interface BookingRecord {
  bookingCode: string;
  slotKey: string;
  customerName: string;
  customerPhone: string;
  serviceId: string;
  serviceName: string;
  haircutId: string;
  haircutName: string;
  barberName: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // HH:MM
  notes?: string;
  status: BookingStatus;
  rescheduleRequested: boolean;
  rescheduleNote?: string;
  cancelRequested: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface BookingStatusCard {
  bookingCode: string;
  slotKey: string;
  serviceName: string;
  haircutName: string;
  barberName: string;
  date: string;
  timeSlot: string;
  status: BookingStatus;
  rescheduleRequested: boolean;
  rescheduleNote?: string;
  cancelRequested: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface BookedSlot {
  slotKey: string;
  date: string;
  timeSlot: string;
  barberName: string;
  bookingCode: string;
}

export interface StudioConfig {
  workingDays: number[]; // 0 (Sun) - 6 (Sat)
  openHour: string; // HH:MM
  closeHour: string; // HH:MM
  slotDurationMinutes: number;
  bufferMinutes: number;
  barbers: string[];
  blockedDates: string[]; // YYYY-MM-DD
  requireAdminApproval: boolean;
  allowCustomerReschedule: boolean;
  updatedAt?: string;
}

export interface MilestoneItem {
  year: string;
  title: string;
  detail: string;
}

export interface TeamMember {
  name: string;
  role: string;
  specialty: string;
}

export interface StudioContent {
  brandName: string;
  tagline: string;
  heroHeadline: string;
  heroIntro: string;
  aboutStory: string;
  mission: string;
  vision: string;
  philosophy: string;
  foundingYear: string;
  milestones: MilestoneItem[];
  teamMembers: TeamMember[];
  address: string;
  email: string;
  openingHoursDisplay: string;
  mapEmbedUrl: string;
  updatedAt?: string;
}

export interface FaqEntry {
  id: string;
  question: string;
  answer: string;
  category: string;
  sortOrder: number;
  active: boolean;
}

export interface ReviewEntry {
  id: string;
  authorName: string;
  serviceLabel?: string;
  rating: number;
  comment: string;
  published: boolean;
  createdAt?: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  contactInfo: string;
  subject: string;
  message: string;
  status: 'New' | 'Reviewed' | 'Resolved';
  createdAt?: string;
}
