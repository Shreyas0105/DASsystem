const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const connectDB = require('./config/db');

dotenv.config();

const users = [
  {
    name: 'John Doe',
    email: 'john@example.com',
    password: 'password123',
    role: 'citizen'
  },
  {
    name: 'Jane Smith',
    email: 'jane@example.com',
    password: 'password123',
    role: 'citizen'
  },
  {
    name: 'Responder Mike',
    email: 'mike@example.com',
    password: 'password123',
    role: 'responder'
  }
];

const seedUsers = async () => {
  try {
    await connectDB(process.env.MONGO_URI);

    await User.deleteMany();
    console.log('Cleared existing users');

    await User.create(users);
    console.log('Seeded users');

    process.exit();
  } catch (error) {
    console.error('Error seeding users:', error);
    process.exit(1);
  }
};

seedUsers();
