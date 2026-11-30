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

export interface MenuDish {
  /** When it is served: a day, or a span of days. Left out for things made for the whole week. */
  when?: string;
  dish: string;
  /** What comes with it, set on its own line. */
  sides?: string;
  /** Gaby's estimates, per serving. */
  calories: number;
  protein: number;
}

export interface MenuMeal {
  id: 'dinner' | 'lunch' | 'breakfast' | 'snacks';
  label: string;
  dishes: MenuDish[];
}

export interface SampleWeek {
  title: string;
  meals: MenuMeal[];
}

/**
 * Two real weeks Gaby wrote for a household of two, taken from her menu
 * sheets. The client's name and the dates are left out on purpose: the site
 * never says who she cooks for, or when.
 */
export const SAMPLE_WEEKS: SampleWeek[] = [
  {
    title: 'Week one',
    meals: [
      {
        id: 'dinner',
        label: 'Dinner',
        dishes: [
          { when: 'Monday', dish: 'Creamy truffle chicken breast', sides: 'parmesan mashed potatoes and roasted carrots', calories: 700, protein: 55 },
          { when: 'Tuesday', dish: 'Coconut-ginger ground beef', sides: 'sautéed bok choy, jasmine rice, lime and crispy shallots', calories: 700, protein: 45 },
          { when: 'Wednesday', dish: 'Whole roasted branzino', sides: 'lemon-herb potatoes, roasted fennel, cherry tomatoes and salsa verde', calories: 650, protein: 50 },
          { when: 'Thursday', dish: 'Green chicken enchiladas', sides: 'salsa verde, crema, black beans and cabbage-lime slaw', calories: 700, protein: 50 },
          { when: 'Friday', dish: 'Pepperoni hot honey Stonefire pizzas', calories: 750, protein: 35 },
        ],
      },
      {
        id: 'lunch',
        label: 'Lunch',
        dishes: [
          { when: 'Tuesday', dish: 'Chicken Caesar wraps', sides: 'romaine, parmesan, garlic-lemon dressing and crunchy breadcrumbs', calories: 550, protein: 45 },
          { when: 'Wednesday', dish: 'Green chicken tortilla soup', sides: 'salsa verde, black beans, rice, lime, cilantro and tortilla crunch', calories: 500, protein: 45 },
          { when: 'Thursday', dish: 'Short rib bulgogi bowl', sides: 'jasmine rice, bok choy, carrots, cucumber, scallions and sesame-ginger sauce', calories: 700, protein: 40 },
          { when: 'Friday', dish: 'Mexican chicken burrito', sides: 'salsa verde rice, black beans, roasted peppers, avocado crema and cheddar-jack cheese', calories: 650, protein: 50 },
          { when: 'Saturday', dish: 'Shrimp Caesar pasta salad', sides: 'romaine, parmesan, lemon, garlic and toasted breadcrumbs', calories: 550, protein: 40 },
        ],
      },
      {
        id: 'breakfast',
        label: 'Breakfast',
        dishes: [
          { when: 'Tuesday', dish: 'Bacon, egg and cheese bagels', calories: 550, protein: 30 },
          { when: 'Wednesday', dish: 'Breakfast burritos', sides: 'bacon, egg, potato, cheese, salsa verde and avocado', calories: 600, protein: 30 },
          { when: 'Thursday', dish: 'Tiramisu overnight oats', sides: 'espresso, cocoa and vanilla Greek yogurt', calories: 400, protein: 25 },
          { when: 'Friday', dish: 'Coconut chia pudding', sides: 'mango and toasted coconut', calories: 350, protein: 8 },
          { when: 'Saturday', dish: 'Buttermilk protein waffle', sides: 'berry compote', calories: 450, protein: 30 },
        ],
      },
      {
        id: 'snacks',
        label: 'Snacks',
        dishes: [
          { dish: 'Banana muffins', calories: 200, protein: 4 },
          { dish: 'Apple-date bark', sides: 'peanut butter, dark chocolate and sea salt', calories: 200, protein: 4 },
          { dish: 'Smoothie bags', sides: 'banana, mixed berries, spinach, spirulina, chia seeds and protein powder', calories: 425, protein: 33 },
        ],
      },
    ],
  },
  {
    title: 'Week two',
    meals: [
      {
        id: 'dinner',
        label: 'Dinner',
        dishes: [
          { when: 'Monday', dish: 'Steak', sides: 'cheesy potato gratin and lemon arugula pasta salad', calories: 820, protein: 58 },
          { when: 'Tuesday', dish: 'Gnocchi alla Sorrentina', sides: 'chicken cutlets, mozzarella, parmesan and simple Caesar salad', calories: 700, protein: 54 },
          { when: 'Wednesday', dish: 'Steak fried rice', sides: 'egg and scallions', calories: 720, protein: 52 },
          { when: 'Thursday', dish: 'Beef shepherd’s pie', sides: 'cheddar mashed potatoes, corn and simple Caesar salad', calories: 760, protein: 48 },
          { when: 'Friday', dish: 'Spaghetti carbonara', sides: 'pancetta, egg, parmesan and black pepper', calories: 780, protein: 42 },
        ],
      },
      {
        id: 'lunch',
        label: 'Lunch',
        dishes: [
          { when: 'Tuesday', dish: 'Chicken cutlets', sides: 'lemony garlic oven Greek potatoes', calories: 560, protein: 50 },
          { when: 'Wednesday', dish: 'Creamy chicken gnocchi soup', sides: 'sourdough', calories: 660, protein: 49 },
          { when: 'Thursday', dish: 'Lemon-butter white fish rice bowl', sides: 'white rice and Caesar dressing', calories: 540, protein: 46 },
          { when: 'Friday', dish: 'Loaded sweet potato', sides: 'ground beef, cheddar, avocado crema and salsa', calories: 600, protein: 43 },
          { when: 'Saturday', dish: 'Crispy chicken cutlet bowl', sides: 'lemon arugula pasta salad, parmesan and sourdough croutons', calories: 680, protein: 52 },
        ],
      },
      {
        id: 'snacks',
        label: 'Snacks',
        dishes: [
          { when: 'Tuesday to Saturday', dish: 'Orange, apple and pineapple juice with lemon', calories: 180, protein: 1 },
          { dish: 'Banana muffins with milk chocolate chips', calories: 210, protein: 7 },
          { dish: 'Chocolate-covered strawberries', calories: 100, protein: 2 },
        ],
      },
    ],
  },
];
