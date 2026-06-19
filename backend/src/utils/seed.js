/**
 * utils/seed.js — Seeds the database with demo data for local testing.
 * Run with: npm run seed
 *
 * Creates:
 *   - 1 owner account  (owner@demo.com / password123)
 *   - 1 worker account (worker@demo.com / password123)
 *   - 10 sample boutique inventory items
 *   - Default store settings
 */

require('dotenv').config({ path: `${__dirname}/../../.env` });
const mongoose = require('mongoose');
const User = require('../models/User');
const Item = require('../models/Item');
const StoreSettings = require('../models/StoreSettings');
const connectDB = require('../config/database');

const sampleItems = [
  { name: 'Silk Wrap Dress – Midnight Blue', sku: 'DRS-001', barcode: '0001000001', category: 'Dresses', price: 129.99, costPrice: 45, quantity: 12, lowStockThreshold: 3 },
  { name: 'Cashmere Turtleneck Sweater', sku: 'TOP-002', barcode: '0001000002', category: 'Tops', price: 89.99, costPrice: 30, quantity: 4, lowStockThreshold: 5 },
  { name: 'High-Waist Linen Trousers', sku: 'BTM-003', barcode: '0001000003', category: 'Bottoms', price: 74.99, costPrice: 22, quantity: 0, lowStockThreshold: 4 },
  { name: 'Leather Crossbody Bag – Cognac', sku: 'ACC-004', barcode: '0001000004', category: 'Accessories', price: 159.99, costPrice: 60, quantity: 7, lowStockThreshold: 3 },
  { name: 'Floral Midi Skirt', sku: 'BTM-005', barcode: '0001000005', category: 'Bottoms', price: 64.99, costPrice: 20, quantity: 2, lowStockThreshold: 5 },
  { name: 'Structured Blazer – Cream', sku: 'OUT-006', barcode: '0001000006', category: 'Outerwear', price: 189.99, costPrice: 75, quantity: 8, lowStockThreshold: 3 },
  { name: 'Gold Layered Necklace Set', sku: 'JWL-007', barcode: '0001000007', category: 'Jewellery', price: 44.99, costPrice: 12, quantity: 15, lowStockThreshold: 5 },
  { name: 'Satin Cami Top – Ivory', sku: 'TOP-008', barcode: '0001000008', category: 'Tops', price: 39.99, costPrice: 12, quantity: 3, lowStockThreshold: 5 },
  { name: 'Suede Block Heel Mules', sku: 'SHO-009', barcode: '0001000009', category: 'Shoes', price: 119.99, costPrice: 42, quantity: 1, lowStockThreshold: 3 },
  { name: 'Wide-Brim Straw Hat', sku: 'ACC-010', barcode: '0001000010', category: 'Accessories', price: 34.99, costPrice: 10, quantity: 20, lowStockThreshold: 5 },
];

const seed = async () => {
  await connectDB();

  console.log('\n🌱  Seeding database...\n');

  // Clear existing data
  await User.deleteMany({});
  await Item.deleteMany({});
  await StoreSettings.deleteMany({});

  // Create owner
  const owner = await User.create({
    name: 'Store Owner',
    email: 'owner@demo.com',
    password: 'password123',
    role: 'owner',
  });
  console.log(`✅  Owner created: ${owner.email}`);

  // Create worker
  const worker = await User.create({
    name: 'Demo Worker',
    email: 'worker@demo.com',
    password: 'password123',
    role: 'worker',
  });
  console.log(`✅  Worker created: ${worker.email}`);

  // Create inventory
  await Item.insertMany(sampleItems);
  console.log(`✅  ${sampleItems.length} inventory items created`);

  // Create settings
  await StoreSettings.create({
    ownerPinHash: '123456',
    notificationEmail: 'owner@demo.com',
    storeName: 'Maison Boutique',
    theme: 'light',
  });
  console.log(`✅  Store settings created (PIN: 123456)`);

  console.log(`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Demo credentials
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Owner:  owner@demo.com  / password123
Worker: worker@demo.com / password123
PIN:    123456
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  `);

  process.exit(0);
};

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
