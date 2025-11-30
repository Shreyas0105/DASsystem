const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true
    },
    type: {
      type: String,
      enum: ['tsunami', 'cyclone', 'flood', 'earthquake', 'landslide', 'other'],
      default: 'other'
    },
    severity: {
      type: String,
      enum: ['low', 'moderate', 'high', 'critical'],
      default: 'moderate'
    },
    message: {
      type: String,
      required: true
    },
    instructions: {
      type: [String],
      default: []
    },
    safeZones: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'SafeZone'
      }
    ],
    channels: {
      type: [String],
      enum: ['sms', 'email', 'voice', 'siren'],
      default: []
    },
    recipientStatus: [
      {
        recipientId: String, // Phone number, email, or user ID
        channel: String,
        status: {
          type: String,
          enum: ['sent', 'delivered', 'failed', 'confirmed'],
          default: 'sent'
        },
        response: {
          type: String, // 'C', 'S', etc.
          default: null
        },
        updatedAt: Date
      }
    ],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Alert', alertSchema);





