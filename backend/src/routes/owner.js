/**
 * routes/owner.js — Owner portal settings and PIN endpoints.
 */

const express = require('express');
const { body } = require('express-validator');
const {
  verifyPin,
  getPublicSettings,
  updateSettings,
  changePin,
} = require('../controllers/ownerController');
const { protect, requireOwnerRole } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

// ── PIN verification (owner must supply PIN to access portal) ─
router.post('/verify-pin', verifyPin);

// ── Settings (owner role required) ──────────────────────
router.get('/settings', requireOwnerRole, getPublicSettings);

router.patch(
  '/settings',
  requireOwnerRole,
  [
    body('notificationEmail').optional().isEmail().withMessage('Valid email required'),
    body('theme').optional().isIn(['light', 'dark']).withMessage('Theme must be light or dark'),
    body('storeName').optional().trim().isLength({ max: 80 }),
  ],
  updateSettings
);

router.patch('/change-pin', requireOwnerRole, changePin);

module.exports = router;
