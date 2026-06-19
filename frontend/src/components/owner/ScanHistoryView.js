/**
 * components/owner/ScanHistoryView.js
 * Paginated audit log of all barcode scans.
 */

import React, { useState, useEffect } from 'react';
import { ScanLine, Calendar } from 'lucide-react';
import api from '../../utils/api';
import Card from '../shared/Card';
import Button from '../shared/Button';
import StatusBadge from '../shared/StatusBadge';
import LoadingSpinner from '../shared/LoadingSpinner';

export default function ScanHistoryView() {
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState('');

  const fetchLogs = async (page = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 25 });
      if (date) params.set('date', date);
      const { data } = await api.get(`/scan/history?${params}`);
      setLogs(data.logs);
      setPagination(data.pagination);
    } catch {
      // handled silently
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchLogs(1); }, [date]);

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <h1 style={{ fontSize: '22px', fontWeight: 700 }}>Scan History</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Calendar size={15} style={{ color: 'var(--color-text-3)' }} />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            style={{
              padding: '8px 12px',
              fontSize: '13px',
              background: 'var(--color-bg-2)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--color-text)',
              outline: 'none',
            }}
          />
          {date && (
            <Button variant="ghost" size="sm" onClick={() => setDate('')}>
              Clear
            </Button>
          )}
        </div>
      </div>

      <Card padding="0" style={{ overflow: 'hidden' }}>
        {loading ? (
          <LoadingSpinner />
        ) : logs.length === 0 ? (
          <div style={{ padding: '48px', textAlign: 'center', color: 'var(--color-text-3)' }}>
            <ScanLine size={36} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
            <p style={{ fontSize: '14px' }}>No scans found</p>
          </div>
        ) : (
          <>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: 'var(--color-bg-2)' }}>
                    {['Time', 'Item', 'Worker', 'Price', 'Stock After', 'Email'].map((h) => (
                      <th
                        key={h}
                        style={{
                          padding: '10px 16px',
                          textAlign: 'left',
                          fontSize: '12px',
                          fontWeight: 600,
                          color: 'var(--color-text-3)',
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log, idx) => (
                    <tr
                      key={log._id}
                      style={{ borderTop: idx === 0 ? 'none' : '1px solid var(--color-border)' }}
                    >
                      <td style={{ padding: '12px 16px', fontSize: '12px', color: 'var(--color-text-3)', whiteSpace: 'nowrap' }}>
                        {new Date(log.createdAt).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ fontSize: '14px', fontWeight: 500 }}>{log.itemSnapshot?.name}</div>
                        <div style={{ fontSize: '11px', color: 'var(--color-text-3)', fontFamily: 'monospace' }}>{log.itemSnapshot?.sku}</div>
                      </td>
                      <td style={{ padding: '12px 16px', fontSize: '13px' }}>
                        {log.workerName || log.scannedBy?.name}
                      </td>
                      <td style={{ padding: '12px 16px', fontSize: '14px' }}>
                        ${Number(log.itemSnapshot?.price || 0).toFixed(2)}
                      </td>
                      <td style={{ padding: '12px 16px', fontSize: '14px', fontWeight: 600 }}>
                        {log.quantityAfter}
                        {log.quantityAfter === 0 && (
                          <span style={{ fontSize: '11px', color: 'var(--color-danger)', marginLeft: '4px' }}>Empty</span>
                        )}
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <span style={{ fontSize: '12px', color: log.emailSent ? 'var(--color-success)' : 'var(--color-text-3)' }}>
                          {log.emailSent ? '✓ Sent' : '—'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div
                style={{
                  padding: '12px 16px',
                  borderTop: '1px solid var(--color-border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <span style={{ fontSize: '13px', color: 'var(--color-text-3)' }}>
                  {pagination.total} total scans
                </span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={pagination.page === 1}
                    onClick={() => fetchLogs(pagination.page - 1)}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={pagination.page === pagination.pages}
                    onClick={() => fetchLogs(pagination.page + 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  );
}
