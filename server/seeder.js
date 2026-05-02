import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from './models/User.js';
import Destination from './models/Destination.js';
import Blog from './models/Blog.js';
import { connectDB } from './config/db.js';

dotenv.config();

const users = [
  {
    name: 'Admin User',
    email: 'admin@example.com',
    password: 'password123',
    preferences: { budget: 'luxury', travelStyle: 'cultural', localLanguage: 'en', currency: 'USD' },
    isAdmin: true
  },
  {
    name: 'Test User',
    email: 'test@example.com',
    password: 'password123',
    preferences: { budget: 'mid-range', travelStyle: 'adventure', localLanguage: 'en', currency: 'USD' }
  }
];

const destinations = [
  {
    name: 'Bali',
    country: 'Indonesia',
    city: 'Ubud',
    description: 'A tropical paradise known for its beaches, coral reefs, and volcanic mountains.',
    longDescription: 'Bali is an Indonesian island known for its forested volcanic mountains, iconic rice paddies, beaches and coral reefs. The island is home to religious sites such as cliffside Uluwatu Temple.',
    category: ['beach', 'cultural', 'romantic'],
    pricePerDay: 150,
    rating: 4.8,
    reviewCount: 1250,
    images: ['https://images.unsplash.com/photo-1537996194471-e657df975ab4?q=80&w=1000&auto=format&fit=crop'],
    coordinates: { lat: -8.409518, lng: 115.188919 },
    highlights: ['Uluwatu Temple', 'Tegallalang Rice Terrace', 'Sacred Monkey Forest Sanctuary'],
    bestSeason: 'April to October',
    localLanguage: 'Indonesian',
    currency: 'IDR',
    timezone: 'GMT+8'
  },
  {
    name: 'Paris',
    country: 'France',
    city: 'Paris',
    description: 'The City of Light, famous for its cafe culture, Eiffel Tower, and art museums.',
    longDescription: 'Paris, France\'s capital, is a major European city and a global center for art, fashion, gastronomy and culture. Its 19th-century cityscape is crisscrossed by wide boulevards and the River Seine.',
    category: ['cultural', 'romantic', 'luxury'],
    pricePerDay: 300,
    rating: 4.7,
    reviewCount: 2100,
    images: ['https://images.unsplash.com/photo-1502602898657-3e907611a108?q=80&w=1000&auto=format&fit=crop'],
    coordinates: { lat: 48.8566, lng: 2.3522 },
    highlights: ['Eiffel Tower', 'Louvre Museum', 'Notre-Dame Cathedral'],
    bestSeason: 'June to August',
    localLanguage: 'French',
    currency: 'EUR',
    timezone: 'GMT+1'
  },
  {
    name: 'Tokyo',
    country: 'Japan',
    city: 'Tokyo',
    description: 'A bustling metropolis blending ultra-modern neon-lit skyscrapers with traditional temples.',
    longDescription: 'Tokyo, Japan’s busy capital, mixes the ultramodern and the traditional, from neon-lit skyscrapers to historic temples. The opulent Meiji Shinto Shrine is known for its towering gate and surrounding woods.',
    category: ['cultural', 'adventure'],
    pricePerDay: 250,
    rating: 4.9,
    reviewCount: 3400,
    images: ['https://images.unsplash.com/photo-1503899036084-c55cdd92da26?q=80&w=1000&auto=format&fit=crop'],
    coordinates: { lat: 35.6762, lng: 139.6503 },
    highlights: ['Senso-ji Temple', 'Tokyo Skytree', 'Shibuya Crossing'],
    bestSeason: 'March to May',
    localLanguage: 'Japanese',
    currency: 'JPY',
    timezone: 'GMT+9'
  },
  {
    name: 'Santorini',
    country: 'Greece',
    city: 'Oia',
    description: 'Famous for its whitewashed houses, blue domes, and stunning sunsets over the Aegean Sea.',
    longDescription: 'Santorini is one of the Cyclades islands in the Aegean Sea. It was devastated by a volcanic eruption in the 16th century BC, forever shaping its rugged landscape.',
    category: ['romantic', 'beach', 'luxury'],
    pricePerDay: 400,
    rating: 4.8,
    reviewCount: 1800,
    images: ['https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?q=80&w=1000&auto=format&fit=crop'],
    coordinates: { lat: 36.3932, lng: 25.4615 },
    highlights: ['Oia Sunsets', 'Red Beach', 'Akrotiri Archaeological Site'],
    bestSeason: 'June to September',
    localLanguage: 'Greek',
    currency: 'EUR',
    timezone: 'GMT+2'
  },
  {
    name: 'Machu Picchu',
    country: 'Peru',
    city: 'Cusco',
    description: 'An Incan citadel set high in the Andes Mountains, surrounded by temples and terraces.',
    longDescription: 'Machu Picchu is an Incan citadel set high in the Andes Mountains in Peru, above the Urubamba River valley. Built in the 15th century and later abandoned, it’s renowned for its sophisticated dry-stone walls.',
    category: ['adventure', 'cultural'],
    pricePerDay: 120,
    rating: 4.9,
    reviewCount: 2500,
    images: ['https://images.unsplash.com/photo-1587595431973-160d0d94add1?q=80&w=1000&auto=format&fit=crop'],
    coordinates: { lat: -13.1631, lng: -72.5450 },
    highlights: ['Inca Trail', 'Sun Gate', 'Temple of the Sun'],
    bestSeason: 'May to October',
    language: 'Spanish',
    currency: 'PEN',
    timezone: 'GMT-5'
  }
];

const seedData = async () => {
  try {
    await connectDB();
    
    await User.deleteMany();
    await Destination.deleteMany();
    await Blog.deleteMany();
    
    const createdUsers = await User.insertMany(users);
    console.log('✅ Users Seeded');
    
    await Destination.insertMany(destinations);
    console.log('✅ Destinations Seeded');
    
    process.exit();
  } catch (error) {
    console.error(`❌ Error seeding data: ${error.message}`);
    process.exit(1);
  }
};

seedData();
