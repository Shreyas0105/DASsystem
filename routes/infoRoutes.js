const express = require('express');

const router = express.Router();

const emergencyContacts = [
  {
    region: 'National Disaster Management Authority (NDMA)',
    numbers: ['011-26701728', '011-26701729'],
    description: 'Central helpline for disaster response and coordination.'
  },
  {
    region: 'National Emergency Number',
    numbers: ['112'],
    description: 'All-in-one emergency response number (Police, Fire, Medical).'
  },
  {
    region: 'Indian Coast Guard',
    numbers: ['1554'],
    description: 'Coastal emergency response and rescue.'
  },
  {
    region: 'Andhra Pradesh Disaster Management',
    numbers: ['1800-425-0109'],
    description: 'State-specific disaster support helpline.'
  },
  {
    region: 'Tamil Nadu Disaster Response',
    numbers: ['1070', '9445869843'],
    description: 'Cyclone and tsunami-specific assistance for Tamil Nadu.'
  }
];

const precautionGuides = [
  {
    type: 'tsunami',
    title: 'Tsunami Safety Precautions',
    items: [
      'Move immediately to higher ground or inland away from the coast.',
      'Do not wait for an official warning if you feel strong ground shaking.',
      'Avoid river mouths, beaches, and harbors until authorities declare it safe.',
      'Carry a disaster kit with water, radio, flashlight, and essential medicines.',
      'Stay tuned to official advisories via radio, TV, or trusted apps.'
    ]
  },
  {
    type: 'flood',
    title: 'Flood Response Tips',
    items: [
      'Disconnect electric appliances and avoid contact with electrical equipment.',
      'Move to upper floors and avoid walking or driving through flood waters.',
      'Keep important documents in waterproof bags.',
      'Listen for evacuation orders and follow designated routes.'
    ]
  },
  {
    type: 'cyclone',
    title: 'Cyclone Preparedness',
    items: [
      'Secure loose objects around your home that could become projectiles.',
      'Keep mobile devices charged and have backup power if possible.',
      'Store enough clean water and non-perishable food for at least 3 days.',
      'Stay indoors away from windows during the storm and wait for official all-clear.'
    ]
  }
];

router.get('/emergency-contacts', (_req, res) => {
  return res.json(emergencyContacts);
});

router.get('/precautions', (req, res) => {
  const { type } = req.query;

  if (type) {
    const guide = precautionGuides.find((item) => item.type === type.toLowerCase());
    return res.json(guide || null);
  }

  return res.json(precautionGuides);
});

module.exports = router;





