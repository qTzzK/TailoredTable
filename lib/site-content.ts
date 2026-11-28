// Public-site content shared by the homepage, the inquiry form and the
// /api/contact handler. Copy is Gaby's own; edit wording here, not in markup.

export const INSTAGRAM_HANDLE = 'miaprivatechef';
export const INSTAGRAM_URL = `https://www.instagram.com/${INSTAGRAM_HANDLE}`;

/** How the inquiry form asks about timing for a given service. */
export type TimingKind = 'frequency' | 'range' | 'date' | 'open';

export interface ServiceOption {
  /** Stored in inquiries.service. */
  slug: string;
  label: string;
  timing: TimingKind;
}

export interface Service extends ServiceOption {
  body: string;
}

export const SERVICES: Service[] = [
  {
    slug: 'private-chef',
    label: 'Private chef at home',
    timing: 'frequency',
    body: 'Tell me who’ll be home and what time you like to eat. I’ll plan the menu, shop, and cook dinner in your kitchen. I’ll take care of the dishes, too.',
  },
  {
    slug: 'meal-prep',
    label: 'Specialized meal prep',
    timing: 'frequency',
    body: 'Breakfast packed for an early start, lunch between meetings, dinner ready in the fridge. If you work with a nutritionist, I can prepare, portion, and label meals around the plan you’ve agreed on.',
  },
  {
    slug: 'retreat',
    label: 'Retreat chef',
    timing: 'range',
    body: 'Send me the itinerary and a head count. I’ll plan meals around your sessions, from a welcome supper served family-style to coffee and breakfast before everyone heads home.',
  },
  {
    slug: 'dinner-party',
    label: 'Dinner parties & catering',
    timing: 'date',
    body: 'For party prep, I can leave you platters ready to set out when the doorbell rings. For a brunch or seated dinner, I can stay and cook so you get to eat with your guests.',
  },
];

export const UNDECIDED: ServiceOption = { slug: 'undecided', label: 'Still deciding', timing: 'open' };

/** Every value the inquiry form's service field may carry. */
export const SERVICE_OPTIONS: ServiceOption[] = [...SERVICES, UNDECIDED];

export const FREQUENCIES = [
  'Once a week',
  'Twice a week',
  'Three or more times a week',
  'Every other week',
  'Not sure yet',
] as const;

export function serviceBySlug(slug: string | null | undefined): ServiceOption | undefined {
  return SERVICE_OPTIONS.find(s => s.slug === slug);
}

export interface SampleMenu {
  occasion: string;
  dishes: string[];
}

export const SAMPLE_MENUS: SampleMenu[] = [
  {
    occasion: 'Sunday supper',
    dishes: ['Arroz con pollo a la chorrera', 'Avocado salad with lime and red onion', 'Passion fruit tres leches'],
  },
  {
    occasion: 'Lunches for the week',
    dishes: ['Miso-honey salmon with spicy cucumbers', 'Pistachio pesto chicken with blistered tomatoes'],
  },
  {
    occasion: 'A day on retreat',
    dishes: [
      'Mango chia pudding',
      'Lemon chicken skewers with herbed quinoa',
      'Chili-lime mahi-mahi with harissa carrots',
    ],
  },
];
