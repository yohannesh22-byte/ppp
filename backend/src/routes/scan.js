/**
 * routes/scan.js — Barcode scan endpoints.
 */

const express = require('express');
const { processBarcodeScan, getScanHistory, getTodaySales } = require('../controllers/scanController');
const { protect, requireOwnerRole } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

// Worker: submit a scan
router.post('/', processBarcodeScan);

// Owner: view history and sales
router.get('/history', requireOwnerRole, getScanHistory);
router.get('/today-sales', requireOwnerRole, getTodaySales);

module.exports = router;
