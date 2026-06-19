/**
 * controllers/ownerController.js
 * Owner-only settings: PIN verification, PIN change, notification email, theme.
 */

const { validationResult } = require('express-validator');
const StoreSettings = require('../models/StoreSettings');

// ── Helper: get or create the singleton settings doc ────
const getSettings = async () => {
  let settings = await StoreSettings.findOne({ singleton: 'store_settings' }).select(
    '+ownerPinHash'
  );

  if (!settings) {
    // First-time setup: seed from env vars
    settings = await StoreSettings.create({
      ownerPinHash: process.env.DEFAULT_OWNER_PIN || '123456',
      notificationEmail: process.env.DEFAULT_NOTIFICATION_EMAIL || 'owner@example.com',
    });
    // Re-fetch to get hashed PIN
    settings = await StoreSettings.findOne({ singleton: 'store_settings' }).select('+ownerPinHash');
  }

  return settings;
};

/**
 * POST /api/owner/verify-pin
 * Verifies the 6-digit owner PIN.
 * Returns a short-lived "owner session" flag (the main JWT handles auth;
 * the PIN adds a second factor for owner-portal access).
 */
const verifyPin = async (req, res, next) => {
  try {
    const { pin } = req.body;

    if (!pin || !/^\d{6}$/.test(String(pin))) {
      return res.status(400).json({ error: 'PIN must be exactly 6 digits.' });
    }

    const settings = await getSettings();
    const isValid = await settings.verifyPin(pin);

    if (!isValid) {
      return res.status(401).json({ error: 'Incorrect PIN.' });
    }

    res.json({ verified: true });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/owner/settings
 * Returns public settings (excludes PIN hash).
 */
const getPublicSettings = async (req, res, next) => {
  try {
    let settings = await StoreSettings.findOne({ singleton: 'store_settings' });
    if (!settings) {
      // Trigger creation via the helper
      await getSettings();
      settings = await StoreSettings.findOne({ singleton: 'store_settings' });
    }
    res.json({ settings });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/owner/settings
 * Updates notification email, store name, theme, or currency.
 */
const updateSettings = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }

    const allowedFields = ['notificationEmail', 'storeName', 'theme', 'currency', 'lowStockGlobalThreshold'];
    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    let settings = await StoreSettings.findOneAndUpdate(
      { singleton: 'store_settings' },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!settings) {
      // Create then update
      await getSettings();
      settings = await StoreSettings.findOneAndUpdate(
        { singleton: 'store_settings' },
        { $set: updates },
        { new: true }
      );
    }

    res.json({ settings });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/owner/change-pin
 * Changes the 6-digit owner PIN.
 * Requires the current PIN for confirmation.
 */
const changePin = async (req, res, next) => {
  try {
    const { currentPin, newPin } = req.body;

    if (!currentPin || !newPin) {
      return res.status(400).json({ error: 'Current PIN and new PIN are required.' });
    }
    if (!/^\d{6}$/.test(String(newPin))) {
      return res.status(400).json({ error: 'New PIN must be exactly 6 digits.' });
    }

    const settings = await getSettings();
    const isValid = await settings.verifyPin(currentPin);
    if (!isValid) {
      return res.status(401).json({ error: 'Current PIN is incorrect.' });
    }

    // Setting ownerPinHash triggers the pre-save bcrypt hook
    settings.ownerPinHash = String(newPin);
    await settings.save();

    res.json({ message: 'PIN changed successfully.' });
  } catch (err) {
    next(err);
  }
};

module.exports = { verifyPin, getPublicSettings, updateSettings, changePin, getSettings };
