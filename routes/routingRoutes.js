const express = require('express');
const router = express.Router();
const GisService = require('../services/gisService');

router.post('/optimize', async (req, res) => {
    try {
        const { origin, destination } = req.body;

        if (!origin || !destination) {
            return res.status(400).json({ message: 'Origin and destination are required' });
        }

        const routeData = await GisService.calculateRoute(origin, destination);
        res.json(routeData);
    } catch (error) {
        console.error('Routing error:', error);
        res.status(500).json({ message: 'Failed to calculate route' });
    }
});

module.exports = router;
