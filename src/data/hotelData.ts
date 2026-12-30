export type RoomId = 'standard' | 'double-medium' | 'deluxe-large';

export interface RoomCategory {
  id: RoomId;
  name: string;
  shortName: string;
  minRate: number;
  maxRate: number;
  rateLabel: string;
  maxAdults: number;
  maxKids: number;
  capacityLabel: string;
  summary: string;
  features: string[];
  image: string;
  imageAlt: string;
}

export interface AmenityItem {
  id: string;
  title: string;
  description: string;
  iconKey: 'wifi' | 'wind' | 'car' | 'lift' | 'zap' | 'clock' | 'bell' | 'tv' | 'bath' | 'briefcase';
}

export interface PolicyItem {
  label: string;
  detail: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const HOTEL_INFO = {
  name: 'Eesha Elite Stay',
  logo: '/assets/aistudio/image_e73c3562.png',
  logoAlt: 'Eesha Elite Stay emblem logo',
  phoneDisplay: '9500330712',
  phoneIntlDisplay: '+91 95003 30712',
  phoneTelHref: 'tel:+919500330712',
  whatsappDigits: '919500330712',
  whatsappBaseHref: 'https://wa.me/919500330712',
  email: 'eeshaelitestay@gmail.com',
  address: 'Plot No. 49, Bharathi Nagar, 475/45, Sholinganallur, Chennai, Tamil Nadu 600119',
  shortLocation: 'Sholinganallur, Chennai',
  landmark: 'Opposite Mohamed Sathak College',
  corridor: 'OMR IT Corridor',
  totalRooms: 33,
  checkInTime: '12:00 PM',
  checkOutTime: '11:00 AM',
  maxGuestsSummary: 'Max 2 adults, 2 kids',
  airportDistance: '11.7–19 km from Chennai International Airport (MAA)',
  snowKingdomDistance: '~3 km from VGP Snow Kingdom',
  heroImage: '/assets/aistudio/GKRT9199.JPG_b0755d95.jpg',
  heroImageAlt: 'Air-conditioned guest room at Eesha Elite Stay with crisp white bedding, golden bed runner, and mirrored wardrobe',
  exteriorImage: '/assets/aistudio/GKRT9147.JPG_74f62eef.jpg',
  exteriorImageAlt: 'Exterior evening view of the multi-story Eesha Elite Stay building in Sholinganallur, Chennai',
} as const;

export const KEY_FACTS = [
  { value: '33', label: 'Total AC rooms' },
  { value: '₹1,300', label: 'Starting rate per day' },
  { value: '12 PM / 11 AM', label: 'Check-in / Check-out' },
  { value: '24/7', label: 'Front desk & room service' },
] as const;

export const ROOM_CATEGORIES: RoomCategory[] = [
  {
    id: 'standard',
    name: 'Standard Room',
    shortName: 'Standard',
    minRate: 1300,
    maxRate: 1500,
    rateLabel: '₹1,300 – ₹1,500',
    maxAdults: 2,
    maxKids: 2,
    capacityLabel: 'Max 2 adults, 2 kids',
    summary:
      'Clean, well-lit air-conditioned room suited for solo business travellers, couples, and short stays along the IT corridor.',
    features: [
      'Air conditioning',
      'Private bathroom',
      'Flat-screen TV',
      'Work desk',
      'Free Wi-Fi',
      'Free toiletries',
    ],
    image: '/assets/aistudio/GKRT9192_9bf60f93.JPG',
    imageAlt: 'Standard air-conditioned double room with crisp white bedding, maroon bed runner, matching cushions, and wooden door',
  },
  {
    id: 'double-medium',
    name: 'Double Medium Size Room',
    shortName: 'Double Medium',
    minRate: 1700,
    maxRate: 1800,
    rateLabel: '₹1,700 – ₹1,800',
    maxAdults: 2,
    maxKids: 2,
    capacityLabel: 'Max 2 adults, 2 kids',
    summary:
      'Extra floor space with a double bed and mirrored wardrobe, designed for comfortable multi-day visits for couples or small families.',
    features: [
      'Air conditioning',
      'Mirrored wardrobe',
      'Private bathroom',
      'Flat-screen TV',
      'Work desk',
      'Free toiletries',
    ],
    image: '/assets/aistudio/GKRT9205.JPG_ef4db796.jpg',
    imageAlt: 'Double Medium Size room with golden bed runner, crisp linens, and dark wood mirrored wardrobe',
  },
  {
    id: 'deluxe-large',
    name: 'Deluxe Large Room',
    shortName: 'Deluxe Large',
    minRate: 2300,
    maxRate: 2500,
    rateLabel: '₹2,300 – ₹2,500',
    maxAdults: 2,
    maxKids: 2,
    capacityLabel: 'Max 2 adults, 2 kids',
    summary:
      'Our most spacious room category with generous movement area, bedside storage, full wardrobe, and quiet restful finishes.',
    features: [
      'Spacious AC room',
      'Wardrobe & table',
      'Private bathroom',
      'Flat-screen TV',
      'Work desk',
      'Free toiletries',
    ],
    image: '/assets/aistudio/GKRT9181.JPG_ac8e4e0f.jpg',
    imageAlt: 'Deluxe Large room with teal cushions, bedside table, mirrored wardrobe, and bright white tiled flooring',
  },
];

export const AMENITIES: AmenityItem[] = [
  {
    id: 'wifi',
    title: 'Free Wi-Fi',
    description: 'Complimentary wireless internet across guest rooms for work calls and streaming.',
    iconKey: 'wifi',
  },
  {
    id: 'ac',
    title: 'Air Conditioning',
    description: 'Split AC units installed in every one of our 33 rooms for year-round comfort.',
    iconKey: 'wind',
  },
  {
    id: 'parking',
    title: 'Free Parking',
    description: 'On-site covered ground-level parking available for staying guests.',
    iconKey: 'car',
  },
  {
    id: 'lift',
    title: 'Lift Access',
    description: 'Elevator serving all guest floors for effortless luggage and family access.',
    iconKey: 'lift',
  },
  {
    id: 'power',
    title: 'Power Backup',
    description: 'Reliable backup power keeps essential lighting, fans, and connectivity running.',
    iconKey: 'zap',
  },
  {
    id: 'front-desk',
    title: '24-Hour Front Desk',
    description: 'Round-the-clock reception support for check-ins, directions, and guest assistance.',
    iconKey: 'clock',
  },
  {
    id: 'room-service',
    title: 'Room Service',
    description: 'Attentive in-room assistance available on request throughout your stay.',
    iconKey: 'bell',
  },
  {
    id: 'in-room',
    title: 'In-Room Essentials',
    description: 'Private bathroom, flat-screen TV, work desk, fresh linens, and free toiletries.',
    iconKey: 'briefcase',
  },
];

export const POLICIES: PolicyItem[] = [
  {
    label: 'Check-in & Check-out',
    detail: 'Check-in from 12:00 PM · Check-out by 11:00 AM.',
  },
  {
    label: 'ID & Couple Policy',
    detail: 'Local Chennai IDs and unmarried couples with valid original government photo IDs are welcome.',
  },
  {
    label: 'Guest Capacity',
    detail: 'Maximum 2 adults and 2 kids per room.',
  },
  {
    label: 'Pets & House Rules',
    detail: 'Pets, parties, and bachelor events are not permitted on the property.',
  },
];

export const ACCESS_POINTS = [
  {
    label: 'Landmark',
    value: 'Opposite Mohamed Sathak College',
    note: 'Easy arrival right off the main road in Sholinganallur.',
  },
  {
    label: 'IT Corridor',
    value: 'Sholinganallur, OMR',
    note: 'Well connected to technology parks and business hubs.',
  },
  {
    label: 'VGP Snow Kingdom',
    value: '~3 km away',
    note: 'Quick drive to ECR leisure spots and family attractions.',
  },
  {
    label: 'Chennai Airport (MAA)',
    value: '11.7–19 km',
    note: 'Accessible via road depending on route and traffic.',
  },
  {
    label: 'Nearest Hospital',
    value: 'Tulips Multispeciality Hospital',
    note: 'Convenient nearby medical care for guests and families.',
  },
] as const;

export const FAQS: FaqItem[] = [
  {
    question: 'Are local Chennai IDs and unmarried couples accepted?',
    answer:
      'Yes — both local Chennai IDs and unmarried couples (18+) are welcome. All guests must present a valid original government-issued photo ID (such as Aadhaar Card, Passport, Driving License, or Voter ID) at check-in.',
  },
  {
    question: 'Is free parking available?',
    answer:
      'Yes — free on-site covered ground-level parking is available for staying guests.',
  },
  {
    question: 'What are the check-in and check-out times?',
    answer:
      'Standard check-in is at 12:00 PM and check-out is at 11:00 AM. Early check-in is subject to room availability.',
  },
  {
    question: 'How far is Chennai Airport (MAA)?',
    answer:
      'Chennai International Airport (MAA) is approximately 30–40 minutes away via the Pallavaram–Thoraipakkam Radial Road (about 12–19 km depending on route and traffic).',
  },
];
