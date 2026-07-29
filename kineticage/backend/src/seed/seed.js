/* eslint-disable no-console */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');

const User = require('../models/User');
const Service = require('../models/Service');
const Slot = require('../models/Slot');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');

const { services, dailyTimeTemplate, demoUser, adminUser } = require('./seedData');
const { getNextNDays } = require('../utils/dateUtils');

const LOOKAHEAD_DAYS = Number(process.env.SLOT_LOOKAHEAD_DAYS) || 3;

const destroy = async () => {
  await Promise.all([
    User.deleteMany({}),
    Service.deleteMany({}),
    Slot.deleteMany({}),
    Booking.deleteMany({}),
    Payment.deleteMany({}),
  ]);
  console.log('All collections cleared.');
};

const seed = async () => {
  await destroy();

  // Users
  const createdUsers = await User.create([demoUser, adminUser]);
  console.log(`Seeded ${createdUsers.length} users (demo@kineticage.com / Demo@1234, admin@kineticage.com / Admin@1234)`);

  // Services
  const createdServices = await Service.insertMany(services);
  console.log(`Seeded ${createdServices.length} services.`);

  // Slots: for every service, for the next N days, create the daily time template.
  const days = getNextNDays(LOOKAHEAD_DAYS);
  const slotDocs = [];

  createdServices.forEach((service) => {
    days.forEach((day) => {
      dailyTimeTemplate.forEach((slot) => {
        slotDocs.push({
          service: service._id,
          date: day,
          startTime: slot.startTime,
          endTime: slot.endTime,
          capacity: service.capacityPerSlot,
          bookedCount: 0,
        });
      });
    });
  });

  const createdSlots = await Slot.insertMany(slotDocs);
  console.log(`Seeded ${createdSlots.length} slots across ${days.length} days for ${createdServices.length} services.`);

  console.log('\nSeed complete! You can now start the server and log in with the demo credentials above.\n');
};

const run = async () => {
  await connectDB();
  try {
    if (process.argv.includes('--destroy')) {
      await destroy();
    } else {
      await seed();
    }
  } catch (err) {
    console.error('Seeding error:', err);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

run();
