/**
 * routes/inventory.js — Inventory CRUD endpoints.
 */

const express = require('express');
const { body } = require('express-validator');
const {
  getItems,
  getItem,
  getItemByBarcode,
  createItem,
  updateItem,
  deleteItem,
  getInventoryStats,
} = require('../controllers/inventoryController');
const { protect, requireOwnerRole } = require('../middleware/auth');

const router = express.Router();

// All inventory routes require authentication
router.use(protect);

// ── Validation rules ─────────────────────────────────────
const itemRules = [
  body('name').trim().notEmpty().withMessage('Item name is required'),
  body('sku').trim().notEmpty().withMessage('SKU is required'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a non-negative number'),
  body('quantity').isInt({ min: 0 }).withMessage('Quantity must be a non-negative integer'),
];

const updateItemRules = [
  body('price').optional().isFloat({ min: 0 }).withMessage('Price must be a non-negative number'),
  body('quantity').optional().isInt({ min: 0 }).withMessage('Quantity must be non-negative'),
];

// ── Public read routes (any authenticated user) ──────────
router.get('/', getItems);
router.get('/stats/summary', getInventoryStats);
router.get('/barcode/:barcode', getItemByBarcode);
router.get('/:id', getItem);

// ── Owner-only write routes ──────────────────────────────
router.post('/', requireOwnerRole, itemRules, createItem);
router.put('/:id', requireOwnerRole, updateItemRules, updateItem);
router.delete('/:id', requireOwnerRole, deleteItem);

module.exports = router;
