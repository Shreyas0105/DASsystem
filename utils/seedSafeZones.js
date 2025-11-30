const SafeZone = require('../models/SafeZone');

const defaultSafeZones = [
  {
    name: 'Visakhapatnam Cyclone Shelter',
    description: 'Elevated shelter with emergency supplies and medical support.',
    address: 'RK Beach Road, Visakhapatnam, Andhra Pradesh',
    coordinates: { lat: 17.7197, lng: 83.3237 },
    resources: ['Medical aid', 'Food & Water', 'Temporary housing']
  },
  {
    name: 'Chennai Marina Evacuation Point',
    description: 'Multi-level parking converted into emergency shelter.',
    address: 'Marina Beach, Chennai, Tamil Nadu',
    coordinates: { lat: 13.0500, lng: 80.2824 },
    resources: ['First aid', 'Communication', 'Transport']
  },
  {
    name: 'Kochi Relief Camp',
    description: 'School campus designated for disaster relief operations.',
    address: 'Kaloor, Kochi, Kerala',
    coordinates: { lat: 9.9948, lng: 76.2865 },
    resources: ['Medical team', 'Meals', 'Satellite communication']
  },
  {
    name: 'Mumbai Elevated Safe Zone',
    description: 'High-rise community center with backup power and supplies.',
    address: 'Worli Sea Face, Mumbai, Maharashtra',
    coordinates: { lat: 19.0169, lng: 72.8174 },
    resources: ['Emergency power', 'Boats', 'Rescue coordination']
  },
  {
    name: 'Udupi Coastal Shelter',
    description: 'Designated cyclone shelter near Malpe beach.',
    address: 'Malpe, Udupi, Karnataka',
    coordinates: { lat: 13.3525, lng: 74.7028 },
    resources: ['Boats', 'Medical aid', 'Food supplies']
  },
  {
    name: 'Bangalore Central Relief Hub',
    description: 'Large capacity stadium converted for emergency relief.',
    address: 'Kanteerava Stadium, Bangalore, Karnataka',
    coordinates: { lat: 12.9716, lng: 77.5946 },
    resources: ['Helipad', 'Large food stockpile', 'Medical center']
  }
];

const seedSafeZones = async () => {
  try {
    for (const zone of defaultSafeZones) {
      await SafeZone.updateOne(
        { name: zone.name },
        { $set: zone },
        { upsert: true }
      );
    }
    console.log('🌐 Safe zones synced (upserted)');
  } catch (error) {
    console.error('❌ Error seeding safe zones:', error);
  }
};

module.exports = seedSafeZones;





