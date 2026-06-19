/**
 * controllers/inventoryController.js
 * CRUD operations for inventory items.
 * Read access: any authenticated user.
 * Write access: owner role only (enforced in routes).
 */

const { validationResult } = require('express-validator');
const Item = require('../models/Item');

// An empty-string barcode would still count as a value for Mongo's sparse
// unique index (sparse only skips truly *missing* fields, not ""), so a
// second item saved with an empty barcode field would hit a duplicate-key
// error. Normalize "" / whitespace-only to undefined so the field is
// omitted entirely and the sparse index works as intended.
const normalizeBarcode = (body) => {
  if (typeof body.barcode === 'string' && body.barcode.trim() === '') {
    body.barcode = undefined;
  }
  return body;
};

/**
 * GET /api/inventory
 * Returns all active items with optional search and status filters.
 */
const getItems = async (req, res, next) => {
  try {
    const { search, status, category, page = 1, limit = 50 } = req.query;

    const query = { isActive: true };

    // Full-text search on name and SKU
    if (search) {
      query.$text = { $search: search };
    }

    // Filter by category
    if (category) {
      query.category = category;
    }

    // Filter by stock status
    if (status === 'out_of_stock') {
      query.quantity = 0;
    } else if (status === 'low_stock') {
      query.$expr = { $lte: ['$quantity', '$lowStockThreshold'] };
      query.quantity = { $gt: 0 };
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [items, total] = await Promise.all([
      Item.find(query).sort({ name: 1 }).skip(skip).limit(Number(limit)),
      Item.countDocuments(query),
    ]);

    res.json({
      items,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/inventory/:id
 * Returns a single item by its MongoDB ID.
 */
const getItem = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item || !item.isActive) {
      return res.status(404).json({ error: 'Item not found.' });
    }
    res.json({ item });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/inventory/barcode/:barcode
 * Looks up an item by barcode value (used by the scanner).
 */
const getItemByBarcode = async (req, res, next) => {
  try {
    const item = await Item.findOne({ barcode: req.params.barcode, isActive: true });
    if (!item) {
      return res.status(404).json({ error: 'No item found for this barcode.' });
    }
    res.json({ item });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/inventory
 * Creates a new inventory item (owner only).
 */
const createItem = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }

    const item = await Item.create(normalizeBarcode(req.body));
    res.status(201).json({ item });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/inventory/:id
 * Updates an existing item (owner only).
 */
const updateItem = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }

    const updates = normalizeBarcode({ ...req.body });

    // A plain `$set` with `barcode: undefined` is silently ignored by
    // MongoDB (the field would keep its old value), so an owner clearing
    // the barcode field needs an explicit $unset instead.
    const shouldClearBarcode = 'barcode' in req.body && updates.barcode === undefined;
    if (shouldClearBarcode) delete updates.barcode;

    const updateOps = shouldClearBarcode
      ? { $set: updates, $unset: { barcode: '' } }
      : { $set: updates };

    const item = await Item.findByIdAndUpdate(req.params.id, updateOps, {
      new: true,
      runValidators: true,
    });

    if (!item) {
      return res.status(404).json({ error: 'Item not found.' });
    }

    res.json({ item });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/inventory/:id
 * Soft-deletes an item by setting isActive to false (owner only).
 */
const deleteItem = async (req, res, next) => {
  try {
    const item = await Item.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!item) {
      return res.status(404).json({ error: 'Item not found.' });
    }

    res.json({ message: 'Item removed from inventory.' });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/inventory/stats/summary
 * Dashboard summary: total items, out of stock, low stock counts.
 */
const getInventoryStats = async (req, res, next) => {
  try {
    const [totalItems, outOfStock, lowStockItems] = await Promise.all([
      Item.countDocuments({ isActive: true }),
      Item.countDocuments({ isActive: true, quantity: 0 }),
      Item.countDocuments({
        isActive: true,
        $expr: { $and: [{ $gt: ['$quantity', 0] }, { $lte: ['$quantity', '$lowStockThreshold'] }] },
      }),
    ]);

    res.json({ totalItems, outOfStock, lowStock: lowStockItems });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getItems,
  getItem,
  getItemByBarcode,
  createItem,
  updateItem,
  deleteItem,
  getInventoryStats,
};
