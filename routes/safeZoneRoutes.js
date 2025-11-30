const express = require('express');
const SafeZone = require('../models/SafeZone');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/', async (_req, res) => {
  try {
    const zones = await SafeZone.find().sort({ name: 1 });
    return res.json(
      zones.map((zone) => ({
        id: zone._id,
        name: zone.name,
        description: zone.description,
        address: zone.address,
        coordinates: zone.coordinates,
        resources: zone.resources
      }))
    );
  } catch (error) {
    console.error('Fetch safe zones error:', error);
    return res.status(500).json({ message: 'Unable to fetch safe zones.' });
  }
});

router.post('/', auth(['admin', 'responder']), async (req, res) => {
  try {
    const { name, description, address, coordinates, resources } = req.body;

    if (!name || !coordinates || typeof coordinates.lat !== 'number' || typeof coordinates.lng !== 'number') {
      return res.status(400).json({ message: 'Name and valid coordinates are required.' });
    }

    const zone = await SafeZone.create({
      name,
      description: description || '',
      address: address || '',
      coordinates,
      resources: Array.isArray(resources) ? resources : []
    });

    return res.status(201).json({
      message: 'Safe zone created',
      zone: {
        id: zone._id,
        name: zone.name,
        description: zone.description,
        address: zone.address,
        coordinates: zone.coordinates,
        resources: zone.resources
      }
    });
  } catch (error) {
    console.error('Create safe zone error:', error);
    return res.status(500).json({ message: 'Unable to create safe zone.' });
  }
});

module.exports = router;





