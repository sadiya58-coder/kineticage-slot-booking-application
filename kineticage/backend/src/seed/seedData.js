// Sample seed data for KineticAge wellness services.
const services = [
  {
    name: 'Senior Yoga',
    slug: 'senior-yoga',
    description:
      'Gentle, chair-assisted and floor yoga sessions designed specifically for older adults to improve flexibility, breathing, and calm.',
    shortDescription: 'Gentle yoga for flexibility and calm.',
    category: 'Fitness',
    duration: 45,
    price: 25,
    icon: 'yoga',
    capacityPerSlot: 6,
  },
  {
    name: 'Physiotherapy',
    slug: 'physiotherapy',
    description:
      'One-on-one physiotherapy sessions with licensed therapists to relieve pain, restore movement, and recover from injury or surgery.',
    shortDescription: 'One-on-one recovery & pain relief.',
    category: 'Therapy',
    duration: 60,
    price: 60,
    icon: 'physio',
    capacityPerSlot: 1,
  },
  {
    name: 'Mobility Training',
    slug: 'mobility-training',
    description:
      'Structured exercises focused on joint mobility, gait training, and safe movement patterns to support everyday independence.',
    shortDescription: 'Improve joint mobility & gait.',
    category: 'Training',
    duration: 45,
    price: 35,
    icon: 'mobility',
    capacityPerSlot: 4,
  },
  {
    name: 'Balance Improvement',
    slug: 'balance-improvement',
    description:
      'Fall-prevention focused sessions that build core strength, coordination, and confidence in balance for daily activities.',
    shortDescription: 'Fall-prevention & coordination.',
    category: 'Training',
    duration: 40,
    price: 30,
    icon: 'balance',
    capacityPerSlot: 4,
  },
  {
    name: 'Home Consultation',
    slug: 'home-consultation',
    description:
      'A wellness specialist visits your home to assess mobility needs, safety hazards, and create a personalized care plan.',
    shortDescription: 'In-home wellness assessment.',
    category: 'Consultation',
    duration: 60,
    price: 75,
    icon: 'home',
    capacityPerSlot: 1,
  },
  {
    name: 'Strength & Resistance Training',
    slug: 'strength-resistance-training',
    description:
      'Low-impact resistance training with light weights and bands to maintain muscle mass, bone density, and everyday strength.',
    shortDescription: 'Maintain muscle & bone strength.',
    category: 'Fitness',
    duration: 45,
    price: 30,
    icon: 'strength',
    capacityPerSlot: 5,
  },
];

// Fixed daily time-slot template (start, end) in 24-hour "HH:mm" format.
const dailyTimeTemplate = [
  { startTime: '09:00', endTime: '09:45' },
  { startTime: '10:00', endTime: '10:45' },
  { startTime: '11:00', endTime: '11:45' },
  { startTime: '14:00', endTime: '14:45' },
  { startTime: '15:00', endTime: '15:45' },
  { startTime: '16:00', endTime: '16:45' },
];

const demoUser = {
  name: 'Margaret Alice Thompson',
  email: 'demo@kineticage.com',
  password: 'Demo@1234',
  phone: '+1-555-0100',
  age: 68,
  address: '221 Maple Street, Springfield',
  role: 'user',
};

const adminUser = {
  name: 'KineticAge Admin',
  email: 'admin@kineticage.com',
  password: 'Admin@1234',
  phone: '+1-555-0000',
  age: 40,
  address: 'KineticAge HQ',
  role: 'admin',
};

module.exports = { services, dailyTimeTemplate, demoUser, adminUser };
