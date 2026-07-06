import { MenuItem } from './types';

export const INITIAL_MENU_ITEMS: MenuItem[] = [
  // Chai & Beverages
  {
    id: 'irani_chai',
    name: 'Irani Chai',
    category: 'Chai & Beverages',
    price: 40,
    description: 'Milk-forward, brewed with a house tea blend',
    isAvailable: true
  },
  {
    id: 'cutting_chai',
    name: 'Cutting Chai',
    category: 'Chai & Beverages',
    price: 25,
    description: 'Half glass, full flavour',
    isAvailable: true
  },
  {
    id: 'osmania_special_chai',
    name: 'Osmania Special Chai',
    category: 'Chai & Beverages',
    price: 50,
    description: 'Extra strong, extra sweet',
    isAvailable: true
  },
  {
    id: 'badam_milk',
    name: 'Badam Milk',
    category: 'Chai & Beverages',
    price: 70,
    description: 'Chilled, served in winter and summer alike',
    isAvailable: true
  },
  {
    id: 'soda_ka_botal',
    name: 'Soda ka Botal',
    category: 'Chai & Beverages',
    price: 45,
    description: 'Rose, lemon, or plain jeera',
    isAvailable: true
  },

  // From the Bakery
  {
    id: 'osmania_biscuit',
    name: 'Osmania Biscuit',
    category: 'From the Bakery',
    price: 15,
    description: 'Sweet and salty, made for dunking',
    isAvailable: true
  },
  {
    id: 'bun_maska',
    name: 'Bun Maska',
    category: 'From the Bakery',
    price: 35,
    description: 'Warm bun, cold butter, no substitutes',
    isAvailable: true
  },
  {
    id: 'khari_biscuit',
    name: 'Khari Biscuit',
    category: 'From the Bakery',
    price: 20,
    description: 'Flaky, buttery, sold by the stack',
    isAvailable: true
  },
  {
    id: 'dil_pasand',
    name: 'Dil Pasand',
    category: 'From the Bakery',
    price: 30,
    description: 'Heart-shaped, coconut filled',
    isAvailable: true
  },

  // All-Day Breakfast
  {
    id: 'keema_pav',
    name: 'Keema Pav',
    category: 'All-Day Breakfast',
    price: 140,
    description: 'Minced mutton, soft pav, side of onions',
    isAvailable: true
  },
  {
    id: 'ande_ka_salan',
    name: 'Ande ka Salan',
    category: 'All-Day Breakfast',
    price: 110,
    description: 'Boiled eggs in a peanut-sesame gravy',
    isAvailable: true
  },
  {
    id: 'bheja_fry',
    name: 'Bheja Fry',
    category: 'All-Day Breakfast',
    price: 160,
    description: 'A café classic, not for the hesitant',
    isAvailable: true
  },
  {
    id: 'khichdi_khatta',
    name: 'Khichdi & Khatta',
    category: 'All-Day Breakfast',
    price: 120,
    description: 'Comfort food, tamarind gravy on the side',
    isAvailable: true
  },

  // Biryani & Mains
  {
    id: 'chicken_biryani',
    name: 'Hyderabadi Chicken Biryani',
    category: 'Biryani & Mains',
    price: 240,
    description: 'Served with mirchi ka salan & raita',
    isAvailable: true
  },
  {
    id: 'mutton_biryani',
    name: 'Mutton Biryani',
    category: 'Biryani & Mains',
    price: 310,
    description: 'Slow-cooked, bone-in',
    isAvailable: true
  },
  {
    id: 'veg_biryani',
    name: 'Vegetable Dum Biryani',
    category: 'Biryani & Mains',
    price: 180,
    description: 'Seasonal vegetables, saffron rice',
    isAvailable: true
  },
  {
    id: 'haleem',
    name: 'Haleem',
    category: 'Biryani & Mains',
    price: 220,
    description: 'Seasonal — ask before you sit down',
    isAvailable: true
  },

  // Something Sweet
  {
    id: 'double_ka_meetha',
    name: 'Double ka Meetha',
    category: 'Something Sweet',
    price: 90,
    description: 'Bread pudding, saffron, reduced milk',
    isAvailable: true
  },
  {
    id: 'qubani_ka_meetha',
    name: 'Qubani ka Meetha',
    category: 'Something Sweet',
    price: 95,
    description: 'Stewed apricots, fresh cream',
    isAvailable: true
  },
  {
    id: 'kulfi_falooda',
    name: 'Kulfi Falooda',
    category: 'Something Sweet',
    price: 100,
    description: 'Malai kulfi, vermicelli, rose syrup',
    isAvailable: true
  }
];
