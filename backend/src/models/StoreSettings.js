/**
 * models/StoreSettings.js — Singleton document for store-wide config.
 * Only one document exists (enforced by the `singleton` field).
 * The owner PIN is hashed with bcrypt.
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const storeSettingsSchema = new mongoose.Schema(
  {
    singleton: {
      type: String,
      default: 'store_settings',
      unique: true,
      immutable: true,
    },
    ownerPinHash: {
      type: String,
      required: true,
      select: false, // Never expose the hash via API
    },
    notificationEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    storeName: {
      type: String,
      default: 'My Boutique',
      trim: true,
    },
    theme: {
      type: String,
      enum: ['light', 'dark'],
      default: 'light',
    },
    lowStockGlobalThreshold: {
      type: Number,
      default: 5,
    },
    currency: {
      type: String,
      default: 'USD',
    },
  },
  { timestamps: true }
);

// ── Hash PIN before saving ───────────────────────────────
storeSettingsSchema.pre('save', async function (next) {
  if (!this.isModified('ownerPinHash')) return next();
  // The raw PIN is temporarily stored in ownerPinHash before hashing
  this.ownerPinHash = await bcrypt.hash(this.ownerPinHash, 12);
  next();
});

// ── Instance method: verify a plain PIN ─────────────────
storeSettingsSchema.methods.verifyPin = async function (plainPin) {
  return bcrypt.compare(String(plainPin), this.ownerPinHash);
};

module.exports = mongoose.model('StoreSettings', storeSettingsSchema);
