const mongoose = require('mongoose');
const SafeZone = require('../models/SafeZone');
require('dotenv').config();

async function listSafeZones() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        const zones = await SafeZone.find({}, 'name address');
        console.log('Safe Zones found:', zones.length);
        zones.forEach(z => console.log(`- ${z.name} (${z.address})`));

        await mongoose.disconnect();
    } catch (error) {
        console.error('Error:', error);
    }
}

listSafeZones();
