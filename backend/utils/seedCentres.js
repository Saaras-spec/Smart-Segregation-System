const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const CollectionCentre = require('../models/CollectionCentre');

dotenv.config();

const INDIAN_CENTRES = [
  {
    name: 'GreenPoint Connaught Place Hub',
    address: 'Block B, Inner Circle, Connaught Place, New Delhi, Delhi 110001',
    contactNumber: '+91 98110 24501',
    operatingHours: '8:00 AM - 7:00 PM',
    isActive: true,
  },
  {
    name: 'EcoSort Bandra West Centre',
    address: '16th Road, Pali Hill, Bandra West, Mumbai, Maharashtra 400050',
    contactNumber: '+91 98201 33412',
    operatingHours: '8:30 AM - 7:30 PM',
    isActive: true,
  },
  {
    name: 'Swachh Indiranagar Drop-Off',
    address: '100 Feet Road, HAL 2nd Stage, Indiranagar, Bengaluru, Karnataka 560038',
    contactNumber: '+91 98450 67890',
    operatingHours: '7:30 AM - 6:30 PM',
    isActive: true,
  },
  {
    name: 'CleanCycle Jubilee Hills Station',
    address: 'Road No. 36, Jubilee Hills, Hyderabad, Telangana 500033',
    contactNumber: '+91 98490 11223',
    operatingHours: '8:00 AM - 6:00 PM',
    isActive: true,
  },
  {
    name: 'Sahyadri Kothrud Segregation Point',
    address: 'Paud Road, Near Karve Statue, Kothrud, Pune, Maharashtra 411038',
    contactNumber: '+91 98220 44556',
    operatingHours: '8:00 AM - 6:30 PM',
    isActive: true,
  },
  {
    name: 'Marina Green T. Nagar Centre',
    address: 'Usman Road, T. Nagar, Chennai, Tamil Nadu 600017',
    contactNumber: '+91 98401 77889',
    operatingHours: '7:00 AM - 6:00 PM',
    isActive: true,
  },
  {
    name: 'Sabarmati Navrangpura Eco Hub',
    address: 'CG Road, Navrangpura, Ahmedabad, Gujarat 380009',
    contactNumber: '+91 98250 99001',
    operatingHours: '8:30 AM - 7:00 PM',
    isActive: true,
  },
  {
    name: 'Bengal Eco Salt Lake Point',
    address: 'Sector V, Bidhannagar, Salt Lake, Kolkata, West Bengal 700091',
    contactNumber: '+91 98300 55667',
    operatingHours: '8:00 AM - 6:00 PM',
    isActive: true,
  },
  {
    name: 'PinkCity Malviya Nagar Centre',
    address: 'Gaurav Tower Marg, Malviya Nagar, Jaipur, Rajasthan 302017',
    contactNumber: '+91 98290 33221',
    operatingHours: '8:00 AM - 6:30 PM',
    isActive: true,
  },
  {
    name: 'Tricity Sector 17 Recycling Hub',
    address: 'SCO 42, Sector 17-E, Chandigarh 160017',
    contactNumber: '+91 98140 88990',
    operatingHours: '8:30 AM - 6:30 PM',
    isActive: true,
  },
  {
    name: 'Gomti Nagar Eco Drop-Off',
    address: 'Vibhuti Khand, Gomti Nagar, Lucknow, Uttar Pradesh 226010',
    contactNumber: '+91 98390 12345',
    operatingHours: '8:00 AM - 6:30 PM',
    isActive: true,
  },
  {
    name: 'Noida Sector 18 Green Hub',
    address: 'Pocket J, Sector 18, Noida, Uttar Pradesh 201301',
    contactNumber: '+91 98180 23456',
    operatingHours: '8:00 AM - 7:00 PM',
    isActive: true,
  },
  {
    name: 'CyberHub DLF Phase 2 Centre',
    address: 'DLF Cyber City, Phase 2, Sector 24, Gurugram, Haryana 122002',
    contactNumber: '+91 98111 34567',
    operatingHours: '8:30 AM - 7:30 PM',
    isActive: true,
  },
  {
    name: 'Powai Hiranandani Eco Point',
    address: 'Central Avenue, Hiranandani Gardens, Powai, Mumbai, Maharashtra 400076',
    contactNumber: '+91 98210 45678',
    operatingHours: '8:00 AM - 7:00 PM',
    isActive: true,
  },
  {
    name: 'Koramangala 4th Block Recycling Hub',
    address: '80 Feet Road, 4th Block, Koramangala, Bengaluru, Karnataka 560034',
    contactNumber: '+91 98451 56789',
    operatingHours: '7:30 AM - 6:30 PM',
    isActive: true,
  },
  {
    name: 'Gachibowli Financial District Point',
    address: 'Nanakramguda Road, Gachibowli, Hyderabad, Telangana 500032',
    contactNumber: '+91 98491 67891',
    operatingHours: '8:00 AM - 6:30 PM',
    isActive: true,
  },
  {
    name: 'Viman Nagar Green Station',
    address: 'Datta Mandir Chowk, Viman Nagar, Pune, Maharashtra 411014',
    contactNumber: '+91 98221 78901',
    operatingHours: '8:00 AM - 6:30 PM',
    isActive: true,
  },
  {
    name: 'Adyar LB Road Eco Centre',
    address: 'Lattice Bridge Road, Adyar, Chennai, Tamil Nadu 600020',
    contactNumber: '+91 98402 89012',
    operatingHours: '7:30 AM - 6:00 PM',
    isActive: true,
  },
  {
    name: 'Kochi Marine Drive Segregation Hub',
    address: 'Shanmugham Road, Marine Drive, Ernakulam, Kochi, Kerala 682031',
    contactNumber: '+91 98470 90123',
    operatingHours: '8:00 AM - 6:00 PM',
    isActive: true,
  },
  {
    name: 'Indore Vijay Nagar Swachh Hub',
    address: 'AB Road, Near Sayaji Square, Vijay Nagar, Indore, Madhya Pradesh 452010',
    contactNumber: '+91 98260 11234',
    operatingHours: '7:30 AM - 7:00 PM',
    isActive: true,
  },
  {
    name: 'Bhopal Arera Colony Drop-Off',
    address: 'E-4 Arera Colony, 10 No. Market, Bhopal, Madhya Pradesh 462016',
    contactNumber: '+91 98270 22345',
    operatingHours: '8:00 AM - 6:30 PM',
    isActive: true,
  },
  {
    name: 'Surat Vesu Eco Sorting Point',
    address: 'VIP Road, Vesu, Surat, Gujarat 395007',
    contactNumber: '+91 98251 33456',
    operatingHours: '8:00 AM - 7:00 PM',
    isActive: true,
  },
  {
    name: 'Vadodara Alkapuri Green Hub',
    address: 'RC Dutt Road, Alkapuri, Vadodara, Gujarat 390007',
    contactNumber: '+91 98240 44567',
    operatingHours: '8:30 AM - 6:30 PM',
    isActive: true,
  },
  {
    name: 'Nagpur Dharampeth Recycling Point',
    address: 'West High Court Road, Dharampeth, Nagpur, Maharashtra 440010',
    contactNumber: '+91 98230 55678',
    operatingHours: '8:00 AM - 6:30 PM',
    isActive: true,
  },
  {
    name: 'Patna Boring Road Eco Centre',
    address: 'Boring Canal Road, Sri Krishnapuri, Patna, Bihar 800001',
    contactNumber: '+91 94310 66789',
    operatingHours: '8:00 AM - 6:00 PM',
    isActive: true,
  },
  {
    name: 'Bhubaneswar Saheed Nagar Hub',
    address: 'Janpath Road, Saheed Nagar, Bhubaneswar, Odisha 751007',
    contactNumber: '+91 94370 77890',
    operatingHours: '8:00 AM - 6:30 PM',
    isActive: true,
  },
  {
    name: 'Guwahati GS Road Green Point',
    address: 'GS Road, Christian Basti, Guwahati, Assam 781005',
    contactNumber: '+91 94350 88901',
    operatingHours: '7:30 AM - 6:00 PM',
    isActive: true,
  },
  {
    name: 'Coimbatore RS Puram Eco Hub',
    address: 'DB Road, RS Puram, Coimbatore, Tamil Nadu 641002',
    contactNumber: '+91 98422 99012',
    operatingHours: '8:00 AM - 6:30 PM',
    isActive: true,
  },
  {
    name: 'Mysuru Gokulam Segregation Point',
    address: 'Contour Road, Gokulam 3rd Stage, Mysuru, Karnataka 570002',
    contactNumber: '+91 98455 10234',
    operatingHours: '7:30 AM - 6:00 PM',
    isActive: true,
  },
  {
    name: 'Dehradun Rajpur Road Green Hub',
    address: 'Rajpur Road, Jakhan, Dehradun, Uttarakhand 248001',
    contactNumber: '+91 94120 21345',
    operatingHours: '8:00 AM - 6:30 PM',
    isActive: true,
  },
];

const seedCentres = async () => {
  const connected = await connectDB();
  if (!connected) {
    console.error('Cannot seed centres without MONGODB_URI');
    process.exit(1);
  }

  let createdCount = 0;
  for (const centre of INDIAN_CENTRES) {
    const existing = await CollectionCentre.findOne({ name: centre.name });
    if (existing) {
      console.log(`Skipped (already exists): ${centre.name}`);
      continue;
    }
    await CollectionCentre.create(centre);
    createdCount += 1;
    console.log(`Created: ${centre.name}`);
  }

  await mongoose.disconnect();
  console.log(`Done. Created ${createdCount} collection centres.`);
};

seedCentres().catch((err) => {
  console.error(err);
  process.exit(1);
});
