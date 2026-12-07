import { FaqEntry, ServiceItem, StudioConfig, StudioContent } from '../types/studio';

// Note: Exact INR prices & durations are deliberately null until set by the SRKDOST owner in Admin.
export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'precision-haircut',
    name: 'Precision Haircut',
    category: 'Haircut',
    description: 'Tailored consultation, bespoke clipper and scissor work, precision neckline finish, and styling.',
    durationMinutes: null,
    priceInr: null,
    active: true,
    sortOrder: 1,
  },
  {
    id: 'beard-trim-sculpt',
    name: 'Beard Trim & Sculpt',
    category: 'Beard Styling',
    description: 'Detailed beard shaping, cheek and neckline straight-razor detailing, and conditioning finish.',
    durationMinutes: null,
    priceInr: null,
    active: true,
    sortOrder: 2,
  },
  {
    id: 'haircut-beard-combo',
    name: 'Signature Haircut & Beard Combo',
    category: 'Hair & Beard Combo',
    description: 'Complete haircut matched seamlessly with sculpted beard shaping and balanced sideburn blending.',
    durationMinutes: null,
    priceInr: null,
    active: true,
    sortOrder: 3,
  },
  {
    id: 'hair-styling-finish',
    name: 'Hair Styling & Blowout',
    category: 'Hair Styling',
    description: 'Wash, blow-dry architecture, and matte or shine styling finish suited to your chosen look.',
    durationMinutes: null,
    priceInr: null,
    active: true,
    sortOrder: 4,
  },
  {
    id: 'luxury-grooming-ritual',
    name: 'Grooming & Hot Towel Ritual',
    category: 'Grooming',
    description: 'Relaxing hot towel treatment, clean shave or beard refinement, and scalp refresh.',
    durationMinutes: null,
    priceInr: null,
    active: true,
    sortOrder: 5,
  },
];

export const DEFAULT_STUDIO_CONFIG: StudioConfig = {
  workingDays: [0, 1, 2, 3, 4, 5, 6],
  openHour: '10:00',
  closeHour: '20:00',
  slotDurationMinutes: 30,
  bufferMinutes: 15,
  barbers: ['Senior Stylist (Any Available)'],
  blockedDates: [],
  requireAdminApproval: true,
  allowCustomerReschedule: true,
};

// Strictly avoids inventing real address, email, founding year, or opening times.
// Every field is editable by the owner in the Admin Portal.
export const DEFAULT_STUDIO_CONTENT: StudioContent = {
  brandName: 'SRKDOST',
  tagline: 'Precision Haircuts & Masculine Grooming',
  heroHeadline: 'Precision Haircuts Crafted Around Your Structure',
  heroIntro:
    'Explore 70 curated haircut designs, consult our AI styling guide, and reserve your chair online with zero wait.',
  aboutStory:
    'Editable Studio Draft: Welcome to SRKDOST Barber Studio. Use the Admin Portal to publish your verified founding story, studio origins, and barber heritage so guests read your authentic journey.',
  mission:
    'Deliver thoughtful, tailored haircuts and beard styling built around each client’s natural hair texture, growth pattern, and daily routine.',
  vision:
    'Combine traditional barber discipline with transparent online scheduling and visual style discovery across 70 distinct haircut silhouettes.',
  philosophy:
    'Great grooming is measured in proportions, clean transitions, and cuts that grow out gracefully weeks after you leave the chair.',
  foundingYear: '',
  milestones: [],
  teamMembers: [],
  address: '',
  email: '',
  openingHoursDisplay: '',
  mapEmbedUrl: '',
};

export const DEFAULT_FAQS: FaqEntry[] = [
  {
    id: 'faq-1',
    question: 'How can I book a haircut appointment?',
    answer:
      'Visit the Book Appointment page, choose your service and preferred haircut design, pick an available date and time slot, and submit your name and mobile number. Your booking is saved directly in our live schedule.',
    category: 'Booking',
    sortOrder: 1,
    active: true,
  },
  {
    id: 'faq-2',
    question: 'Can I select a haircut design before booking?',
    answer:
      'Yes. Browse any of the 70 styles in our Haircuts gallery and click "Book This Style" on the design card—it automatically pre-selects that style in your appointment form.',
    category: 'Haircuts',
    sortOrder: 2,
    active: true,
  },
  {
    id: 'faq-3',
    question: 'How many haircut designs are available?',
    answer:
      'Our studio catalog features 70 distinct haircut designs organized across 7 categories: Fade, Classic, Modern, Short, Medium & Long, Trending & Special, and Beard & Hair Combinations.',
    category: 'Haircuts',
    sortOrder: 3,
    active: true,
  },
  {
    id: 'faq-4',
    question: 'Can I choose my preferred barber?',
    answer:
      'Yes, whenever individual stylists are configured in our studio schedule, you can choose your preferred barber or select "Any Available" during booking.',
    category: 'Booking',
    sortOrder: 4,
    active: true,
  },
  {
    id: 'faq-5',
    question: 'How do I know whether my appointment is confirmed?',
    answer:
      'After submitting your booking, you receive a unique Booking ID (e.g. SRK-XXXXXX) showing whether your slot is Pending studio confirmation or Confirmed. You can re-check your live status anytime on the Book page using your Booking ID.',
    category: 'Booking',
    sortOrder: 5,
    active: true,
  },
  {
    id: 'faq-6',
    question: 'Can I change my appointment time?',
    answer:
      'If customer reschedule requests are enabled by the studio, open your Booking Details using your Booking ID to submit a reschedule request note, or message us directly via the WhatsApp button.',
    category: 'Changes',
    sortOrder: 6,
    active: true,
  },
  {
    id: 'faq-7',
    question: 'Can I cancel my appointment?',
    answer:
      'Yes. Enter your Booking ID under "View Booking Details" on the Booking page to request cancellation, or reach out via the floating WhatsApp button.',
    category: 'Changes',
    sortOrder: 7,
    active: true,
  },
  {
    id: 'faq-8',
    question: 'What happens if my selected time slot is unavailable?',
    answer:
      'Our booking engine locks each confirmed or pending slot in real time to prevent double bookings. If a slot is unavailable, only open slots are selectable, and you can immediately pick the next available time.',
    category: 'Booking',
    sortOrder: 8,
    active: true,
  },
  {
    id: 'faq-9',
    question: 'Can I book a beard styling service?',
    answer:
      'Yes. We offer dedicated Beard Trim & Sculpt as well as Haircut & Beard Combo sessions under Services and on the Booking page.',
    category: 'Services',
    sortOrder: 9,
    active: true,
  },
  {
    id: 'faq-10',
    question: 'How can I contact the barber shop?',
    answer:
      'You can send an enquiry directly through our Contact page form or tap the circular WhatsApp icon in the bottom-right corner for quick chat assistance.',
    category: 'Contact',
    sortOrder: 10,
    active: true,
  },
  {
    id: 'faq-11',
    question: 'Can I get a hairstyle recommendation?',
    answer:
      'Yes! Open the SRKDOST AI Barber Assistant from the bottom corner to get tailored suggestions based on your hair type, face shape, and maintenance preference.',
    category: 'Styling',
    sortOrder: 11,
    active: true,
  },
  {
    id: 'faq-12',
    question: 'How can I find the price of a haircut?',
    answer:
      'All active services and INR pricing configured by the studio owner appear on the Services page and inside the Booking service selector.',
    category: 'Services',
    sortOrder: 12,
    active: true,
  },
];
