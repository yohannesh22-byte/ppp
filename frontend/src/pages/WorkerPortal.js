/**
 * pages/WorkerPortal.js
 * Camera-based barcode/QR scanner for store workers.
 * Uses @zxing/library for in-browser decoding.
 */

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { BrowserMultiFormatReader } from '@zxing/library';
import {
  ScanLine, Package, CheckCircle, AlertTriangle, LogOut, Camera, CameraOff,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import Button from '../components/shared/Button';
import Card from '../components/shared/Card';
import StatusBadge from '../components/shared/StatusBadge';

const SCAN_COOLDOWN_MS = 2500; // Prevent double-scan of same item

export default function WorkerPortal() {
  const { user, logout } = useAuth();
  const videoRef = useRef(null);
  const readerRef = useRef(null);
  const lastScannedRef = useRef({ code: null, time: 0 });
  // `processing` state drives the UI; this ref is the actual in-flight guard.
  // The ZXing decode callback is registered once when scanning starts, so it
  // closes over whatever `processing` was at that moment — a plain state
  // check there would always see the stale initial value and never block a
  // second scan fired while the first request is still in-flight. A ref is
  // always current regardless of when the closure was created.
  const processingRef = useRef(false);

  const [scanning, setScanning] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [processing, setProcessing] = useState(false);
  const [lastResult, setLastResult] = useState(null); // { itemName, sku, quantityAfter, stockStatus, price }
  const [scanHistory, setScanHistory] = useState([]);

  // ── Process a decoded barcode ─────────────────────────
  const handleBarcodeScan = useCallback(async (barcode) => {
    if (processingRef.current) return;
    processingRef.current = true;
    setProcessing(true);
    try {
      const { data } = await api.post('/scan', { barcode });
      const { scan } = data;

      setLastResult(scan);
      setScanHistory((prev) => [
        { ...scan, scannedAt: new Date().toISOString(), id: Date.now() },
        ...prev.slice(0, 9), // Keep last 10
      ]);

      toast.success(`✓ ${scan.itemName} checked out`);
    } catch (err) {
      const msg = err.displayMessage || 'Scan failed';
      toast.error(msg);
      setLastResult({ error: msg });
    } finally {
      processingRef.current = false;
      setProcessing(false);
    }
  }, []);

  // ── Start camera and ZXing decoder ────────────────────
  const startScanner = useCallback(async () => {
    setCameraError('');
    setScanning(true);

    try {
      const reader = new BrowserMultiFormatReader();
      readerRef.current = reader;

      const devices = await BrowserMultiFormatReader.listVideoInputDevices();
      if (!devices.length) throw new Error('No camera found on this device.');

      // Prefer rear camera on mobile
      const deviceId =
        devices.find(
          (d) => d.label.toLowerCase().includes('back') || d.label.toLowerCase().includes('rear')
        )?.deviceId || devices[0].deviceId;

      await reader.decodeFromVideoDevice(deviceId, videoRef.current, async (result, err) => {
        if (!result) return;

        const code = result.getText();
        const now = Date.now();

        // Cooldown — ignore same barcode within SCAN_COOLDOWN_MS
        if (
          lastScannedRef.current.code === code &&
          now - lastScannedRef.current.time < SCAN_COOLDOWN_MS
        ) {
          return;
        }

        lastScannedRef.current = { code, time: now };
        await handleBarcodeScan(code);
      });
    } catch (err) {
      setCameraError(err.message || 'Could not access camera. Check permissions and try again.');
      setScanning(false);
    }
  }, [handleBarcodeScan]);

  // ── Stop scanner ──────────────────────────────────────
  const stopScanner = useCallback(() => {
    readerRef.current?.reset();
    readerRef.current = null;
    setScanning(false);
  }, []);

  // Clean up on unmount
  useEffect(() => () => readerRef.current?.reset(), []);

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--color-bg)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Header */}
      <header
        style={{
          background: 'var(--color-surface)',
          borderBottom: '1px solid var(--color-border)',
          padding: '16px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: 32,
              height: 32,
              background: 'var(--color-accent)',
              borderRadius: 'var(--radius-md)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Package size={16} color="#18181b" />
          </div>
          <div>
            <div style={{ fontSize: '14px', fontWeight: 700 }}>Worker Portal</div>
            <div style={{ fontSize: '12px', color: 'var(--color-text-3)' }}>
              {user?.name}
            </div>
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={logout}>
          <LogOut size={14} />
          Sign out
        </Button>
      </header>

      {/* Main */}
      <main
        style={{
          flex: 1,
          maxWidth: '600px',
          width: '100%',
          margin: '0 auto',
          padding: '24px 16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
        }}
      >
        {/* Scanner card */}
        <Card padding="0" style={{ overflow: 'hidden' }}>
          {/* Viewfinder */}
          <div
            style={{
              position: 'relative',
              background: '#000',
              aspectRatio: '4/3',
              maxHeight: '340px',
            }}
          >
            <video
              ref={videoRef}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                display: scanning ? 'block' : 'none',
              }}
              playsInline
              muted
            />

            {/* Scan overlay */}
            {scanning && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  pointerEvents: 'none',
                }}
              >
                <div
                  style={{
                    width: 220,
                    height: 140,
                    border: '2px solid var(--color-accent)',
                    borderRadius: 'var(--radius-md)',
                    position: 'relative',
                    boxShadow: '0 0 0 9999px rgba(0,0,0,0.45)',
                  }}
                >
                  {/* Animated scan line */}
                  <div
                    style={{
                      position: 'absolute',
                      left: 0,
                      right: 0,
                      height: '2px',
                      background: 'var(--color-accent)',
                      animation: 'scanline 1.8s ease-in-out infinite',
                      boxShadow: '0 0 8px var(--color-accent)',
                    }}
                  />
                </div>
              </div>
            )}

            {/* Idle state */}
            {!scanning && !cameraError && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '12px',
                  color: '#71717a',
                }}
              >
                <Camera size={40} />
                <p style={{ fontSize: '14px' }}>Camera ready</p>
              </div>
            )}

            {/* Camera error */}
            {cameraError && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '12px',
                  color: 'var(--color-danger)',
                  padding: '24px',
                  textAlign: 'center',
                }}
              >
                <CameraOff size={36} />
                <p style={{ fontSize: '13px' }}>{cameraError}</p>
              </div>
            )}

            {/* Processing overlay */}
            {processing && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'rgba(0,0,0,0.6)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff',
                  fontSize: '14px',
                  gap: '10px',
                }}
              >
                <ScanLine size={18} />
                Processing scan…
              </div>
            )}
          </div>

          {/* Scanner controls */}
          <div style={{ padding: '16px', display: 'flex', gap: '10px' }}>
            {!scanning ? (
              <Button fullWidth onClick={startScanner}>
                <Camera size={15} />
                Start Scanner
              </Button>
            ) : (
              <Button fullWidth variant="secondary" onClick={stopScanner}>
                <CameraOff size={15} />
                Stop Scanner
              </Button>
            )}
          </div>
        </Card>

        {/* Last scan result */}
        {lastResult && (
          <Card>
            {lastResult.error ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--color-danger)' }}>
                <AlertTriangle size={18} />
                <span style={{ fontSize: '14px' }}>{lastResult.error}</span>
              </div>
            ) : (
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    marginBottom: '12px',
                    color: 'var(--color-success)',
                  }}
                >
                  <CheckCircle size={18} />
                  <span style={{ fontSize: '14px', fontWeight: 600 }}>Item checked out</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <Row label="Item" value={lastResult.itemName} bold />
                  <Row label="SKU" value={lastResult.sku} mono />
                  <Row label="Price" value={`$${Number(lastResult.price).toFixed(2)}`} />
                  <Row label="Remaining stock" value={lastResult.quantityAfter} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '13px', color: 'var(--color-text-3)' }}>Status</span>
                    <StatusBadge status={lastResult.stockStatus} />
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--color-text-3)', marginTop: '4px' }}>
                    {lastResult.emailSent ? '✓ Owner notified by email' : '⚠ Email notification pending'}
                  </div>
                </div>
              </div>
            )}
          </Card>
        )}

        {/* Scan history */}
        {scanHistory.length > 0 && (
          <Card>
            <h3
              style={{
                fontSize: '13px',
                fontWeight: 600,
                color: 'var(--color-text-2)',
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                marginBottom: '12px',
              }}
            >
              Recent Scans
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {scanHistory.map((s) => (
                <div
                  key={s.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '8px 10px',
                    background: 'var(--color-bg-2)',
                    borderRadius: 'var(--radius-md)',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 500 }}>{s.itemName}</div>
                    <div style={{ fontSize: '11px', color: 'var(--color-text-3)', fontFamily: 'monospace' }}>
                      {s.sku}
                    </div>
                  </div>
                  <StatusBadge status={s.stockStatus} />
                </div>
              ))}
            </div>
          </Card>
        )}
      </main>

      {/* Scan line animation */}
      <style>{`
        @keyframes scanline {
          0%   { top: 0; }
          50%  { top: calc(100% - 2px); }
          100% { top: 0; }
        }
      `}</style>
    </div>
  );
}

// Small helper component for result rows
const Row = ({ label, value, bold = false, mono = false }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
    <span style={{ fontSize: '13px', color: 'var(--color-text-3)' }}>{label}</span>
    <span
      style={{
        fontSize: '13px',
        fontWeight: bold ? 600 : 400,
        fontFamily: mono ? "'JetBrains Mono', monospace" : 'inherit',
        color: 'var(--color-text)',
      }}
    >
      {value}
    </span>
  </div>
);
