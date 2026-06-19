/**
 * controllers/scanController.js
 * Handles barcode scan events from the worker portal.
 * Each scan: reduces stock by 1, logs the event, and emails the owner.
 */

const Item = require('../models/Item');
const ScanLog = require('../models/ScanLog');
const { getSettings } = require('./ownerController');
const { sendScanNotification } = require('../utils/email');

/**
 * POST /api/scan
 * Body: { barcode: string }
 *
 * Flow:
 * 1. Look up item by barcode
 * 2. Decrement quantity (floor at 0)
 * 3. Create ScanLog entry
 * 4. Send email notification to owner
 * 5. Return scan result to client
 */
const processBarcodeScan = async (req, res, next) => {
  try {
    const { barcode } = req.body;

    if (!barcode || typeof barcode !== 'string') {
      return res.status(400).json({ error: 'Barcode value is required.' });
    }

    // ── 1. Find item ─────────────────────────────────────
    const existing = await Item.findOne({ barcode: barcode.trim(), isActive: true });
    if (!existing) {
      return res.status(404).json({ error: 'No active item found for this barcode.' });
    }

    // ── 2. Decrement stock atomically (never below 0) ────
    // A read-then-write (find, subtract in app code, save) would race if two
    // workers scan the same item at nearly the same instant — both could
    // read the same starting quantity and overwrite each other's update.
    // An atomic $inc with a quantity > 0 guard avoids that: MongoDB applies
    // the decrement directly, and the conditional query ensures we never
    // push the count below zero even under concurrent scans.
    const quantityBefore = existing.quantity;
    let item =
      quantityBefore > 0
        ? await Item.findOneAndUpdate(
            { _id: existing._id, quantity: { $gt: 0 } },
            { $inc: { quantity: -1 } },
            { new: true }
          )
        : existing; // Already at 0 — nothing to decrement, just log the scan

    // The conditional update can return null in the rare case where a
    // concurrent scan dropped the quantity to 0 between our read and write.
    // Re-fetch so we still have a valid item to log/notify against.
    if (!item) {
      item = await Item.findById(existing._id);
    }

    const quantityAfter = item.quantity;

    // ── 3. Log the scan ──────────────────────────────────
    const scanLog = await ScanLog.create({
      item: item._id,
      itemSnapshot: {
        name: item.name,
        sku: item.sku,
        barcode: item.barcode,
        price: item.price,
      },
      scannedBy: req.user._id,
      workerName: req.user.name,
      action: 'checkout',
      quantityBefore,
      quantityAfter,
      emailSent: false,
    });

    // ── 4. Send email notification ───────────────────────
    // getSettings() creates the singleton settings doc on first run if it
    // doesn't exist yet, so the very first scan still triggers an email
    // (using DEFAULT_NOTIFICATION_EMAIL) instead of silently skipping it.
    const settings = await getSettings();

    let emailSent = false;
    if (settings?.notificationEmail) {
      emailSent = await sendScanNotification({
        toEmail: settings.notificationEmail,
        workerName: req.user.name,
        itemName: item.name,
        itemSku: item.sku,
        price: item.price,
        quantityBefore,
        quantityAfter,
        scannedAt: scanLog.createdAt,
      });

      // Update the log with email status
      if (emailSent) {
        scanLog.emailSent = true;
        await scanLog.save();
      }
    }

    // ── 5. Respond ───────────────────────────────────────
    res.json({
      message: 'Item checked out successfully.',
      scan: {
        itemName: item.name,
        sku: item.sku,
        price: item.price,
        quantityBefore,
        quantityAfter,
        stockStatus: item.stockStatus,
        emailSent,
        scannedAt: scanLog.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/scan/history
 * Returns paginated scan log (owner portal — today's scans for dashboard).
 * Query params: page, limit, date (ISO string for filtering by day)
 */
const getScanHistory = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, date } = req.query;

    const query = {};
    if (date) {
      const start = new Date(date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(date);
      end.setHours(23, 59, 59, 999);
      query.createdAt = { $gte: start, $lte: end };
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [logs, total] = await Promise.all([
      ScanLog.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit))
        .populate('scannedBy', 'name email'),
      ScanLog.countDocuments(query),
    ]);

    res.json({
      logs,
      pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/scan/today-sales
 * Returns total revenue from today's scans (based on item price snapshots).
 */
const getTodaySales = async (req, res, next) => {
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const result = await ScanLog.aggregate([
      { $match: { createdAt: { $gte: startOfDay }, action: 'checkout' } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$itemSnapshot.price' },
          totalScans: { $count: {} },
        },
      },
    ]);

    const { totalRevenue = 0, totalScans = 0 } = result[0] || {};
    res.json({ totalRevenue, totalScans, date: startOfDay.toISOString() });
  } catch (err) {
    next(err);
  }
};

module.exports = { processBarcodeScan, getScanHistory, getTodaySales };
