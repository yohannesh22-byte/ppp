/**
 * models/ScanLog.js — Immutable audit trail of every barcode scan.
 * Each document records who scanned what, when, and the resulting
 * stock change — used for theft prevention and daily sales reporting.
 */

const mongoose = require('mongoose');

const scanLogSchema = new mongoose.Schema(
  {
    item: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Item',
      required: true,
    },
    itemSnapshot: {
      // Snapshot so history stays accurate if item is later edited/deleted
      name: String,
      sku: String,
      barcode: String,
      price: Number,
    },
    scannedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    workerName: String, // Denormalised for quick reporting
    action: {
      type: String,
      enum: ['checkout', 'checkin', 'audit'],
      default: 'checkout',
    },
    quantityBefore: Number,
    quantityAfter: Number,
    emailSent: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true, // createdAt is the scan timestamp
    // Prevent accidental updates — this is an audit log
    versionKey: false,
  }
);

// ── Indexes for the owner dashboard queries ──────────────
scanLogSchema.index({ createdAt: -1 }); // Latest scans first
scanLogSchema.index({ item: 1, createdAt: -1 });
scanLogSchema.index({ scannedBy: 1, createdAt: -1 });

module.exports = mongoose.model('ScanLog', scanLogSchema);
