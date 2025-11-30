const express = require('express');
const Alert = require('../models/Alert');
const SafeZone = require('../models/SafeZone');
const auth = require('../middleware/auth');
const DisseminationService = require('../services/disseminationService');

const buildAlertPayload = (alert) =>
({
  id: alert._id,
  title: alert.title,
  type: alert.type,
  severity: alert.severity,
  message: alert.message,
  instructions: alert.instructions,
  safeZones: alert.safeZones?.map((zone) => ({
    id: zone._id,
    name: zone.name,
    description: zone.description,
    address: zone.address,
    coordinates: zone.coordinates,
    resources: zone.resources
  })) || [],
  channels: alert.channels,
  recipientStatus: alert.recipientStatus,
  createdAt: alert.createdAt
});

module.exports = (io) => {
  const router = express.Router();

  router.get('/', async (_req, res) => {
    try {
      const alerts = await Alert.find()
        .sort({ createdAt: -1 })
        .populate('safeZones');

      return res.json(alerts.map(buildAlertPayload));
    } catch (error) {
      console.error('Fetch alerts error:', error);
      return res.status(500).json({ message: 'Unable to fetch alerts.' });
    }
  });

  router.get('/latest', async (_req, res) => {
    try {
      const alert = await Alert.findOne()
        .sort({ createdAt: -1 })
        .populate('safeZones');

      if (!alert) {
        return res.json(null);
      }

      return res.json(buildAlertPayload(alert));
    } catch (error) {
      console.error('Fetch latest alert error:', error);
      return res.status(500).json({ message: 'Unable to fetch the latest alert.' });
    }
  });

  router.post('/', auth('admin'), async (req, res) => {
    try {
      const { title, type, severity, message, instructions, safeZoneIds, channels } = req.body;

      if (!title || !message) {
        return res.status(400).json({ message: 'Title and message are required.' });
      }

      let safeZones = [];

      if (Array.isArray(safeZoneIds) && safeZoneIds.length > 0) {
        safeZones = await SafeZone.find({ _id: { $in: safeZoneIds } });
      }

      const alert = await Alert.create({
        title,
        type: type || 'other',
        severity: severity || 'moderate',
        message,
        instructions: Array.isArray(instructions) ? instructions : [],
        safeZones: safeZones.map((zone) => zone._id),
        channels: channels || [],
        createdBy: req.user.id
      });

      // Dispatch to channels
      if (channels && channels.length > 0) {
        // In a real app, we would fetch users in the safe zones or subscription lists
        // For now, we'll just log the dispatch
        await DisseminationService.dispatch(alert, channels);
      }

      const populatedAlert = await alert.populate('safeZones');

      const payload = buildAlertPayload(populatedAlert);

      io.emit('alert:new', payload);

      return res.status(201).json({
        message: 'Alert broadcast successfully',
        alert: payload
      });
    } catch (error) {
      console.error('Create alert error:', error);
      return res.status(500).json({ message: 'Unable to broadcast alert.' });
    }
  });

  router.get('/:alertId', async (req, res) => {
    try {
      const alert = await Alert.findById(req.params.alertId).populate('safeZones');

      if (!alert) {
        return res.status(404).json({ message: 'Alert not found.' });
      }

      return res.json(buildAlertPayload(alert));
    } catch (error) {
      console.error('Fetch alert error:', error);
      return res.status(500).json({ message: 'Unable to fetch alert.' });
    }
  });

  // Update recipient status
  router.post('/:alertId/status', async (req, res) => {
    try {
      const { recipientId, response } = req.body;
      const alert = await Alert.findById(req.params.alertId);

      if (!alert) {
        return res.status(404).json({ message: 'Alert not found.' });
      }

      // Find existing status or create new
      const statusIndex = alert.recipientStatus.findIndex(s => s.recipientId === recipientId);

      if (statusIndex > -1) {
        alert.recipientStatus[statusIndex].response = response;
        alert.recipientStatus[statusIndex].updatedAt = new Date();
        alert.recipientStatus[statusIndex].status = 'confirmed';
      } else {
        alert.recipientStatus.push({
          recipientId,
          response,
          status: 'confirmed',
          updatedAt: new Date()
        });
      }

      await alert.save();

      io.emit('alert:status_update', { alertId: alert._id, recipientId, response });

      return res.json({ message: 'Status updated successfully.' });
    } catch (error) {
      console.error('Update status error:', error);
      return res.status(500).json({ message: 'Unable to update status.' });
    }
  });

  // Get dissemination stats
  router.get('/:alertId/stats', async (req, res) => {
    try {
      const alert = await Alert.findById(req.params.alertId);

      if (!alert) {
        return res.status(404).json({ message: 'Alert not found.' });
      }

      const stats = {
        totalRecipients: alert.recipientStatus.length,
        confirmed: alert.recipientStatus.filter(s => s.response === 'C' || s.status === 'confirmed').length,
        safe: alert.recipientStatus.filter(s => s.response === 'S').length,
        helpNeeded: alert.recipientStatus.filter(s => s.response === 'H').length,
        byChannel: {}
      };

      return res.json(stats);
    } catch (error) {
      console.error('Fetch stats error:', error);
      return res.status(500).json({ message: 'Unable to fetch stats.' });
    }
  });

  // Broadcast SOS signal
  router.post('/sos', async (req, res) => {
    try {
      // In a real app, we would validate the user and location here
      io.emit('alert:sos', {
        timestamp: new Date(),
        message: 'SOS Signal Received!'
      });
      return res.json({ message: 'SOS signal broadcasted.' });
    } catch (error) {
      console.error('SOS broadcast error:', error);
      return res.status(500).json({ message: 'Failed to broadcast SOS.' });
    }
  });

  return router;
};





