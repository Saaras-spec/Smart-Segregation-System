const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

dotenv.config();

/**
 * Seeds default demo accounts for Admin and Operator roles
 * so all three roles can be tested during development.
 * Run with: node utils/seedDemoUsers.js (from backend/)
 */
const seedDemoUsers = async () => {
  const connected = await connectDB();
  if (!connected) {
    console.error('Cannot seed users without MONGODB_URI');
    process.exit(1);
  }

  const demoAccounts = [
    {
      name: 'System Admin',
      email: 'admin@greencoin.local',
      password: 'Password123!',
      role: 'admin',
    },
    {
      name: 'Centre Operator',
      email: 'operator@greencoin.local',
      password: 'Password123!',
      role: 'operator',
    },
  ];

  for (const account of demoAccounts) {
    const existing = await User.findOne({ email: account.email });
    if (existing) {
      console.log(`Skipped (already exists): ${account.email} (${account.role})`);
      continue;
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(account.password, salt);

    await User.create({
      name: account.name,
      email: account.email,
      passwordHash,
      role: account.role,
    });

    console.log(`Created ${account.role}: ${account.email}`);
  }

  await mongoose.disconnect();
  console.log('Done seeding demo users.');
};

seedDemoUsers().catch((err) => {
  console.error(err);
  process.exit(1);
});
