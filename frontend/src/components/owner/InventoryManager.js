/**
 * components/owner/InventoryManager.js
 * Full inventory table with add/edit/delete capabilities.
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Pencil, Trash2, X, Package } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import Card from '../shared/Card';
import Button from '../shared/Button';
import Input from '../shared/Input';
import StatusBadge from '../shared/StatusBadge';
import LoadingSpinner from '../shared/LoadingSpinner';

// ── Item form modal ──────────────────────────────────────
const ItemModal = ({ item, onClose, onSave }) => {
  const isEdit = !!item?._id;
  const [form, setForm] = useState({
    name: item?.name || '',
    sku: item?.sku || '',
    barcode: item?.barcode || '',
    category: item?.category || '',
    price: item?.price ?? '',
    costPrice: item?.costPrice ?? '',
    quantity: item?.quantity ?? '',
    lowStockThreshold: item?.lowStockThreshold ?? 5,
    description: item?.description || '',
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const update = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name required';
    if (!form.sku.trim()) errs.sku = 'SKU required';
    if (form.price === '' || Number(form.price) < 0) errs.price = 'Valid price required';
    if (form.quantity === '' || Number(form.quantity) < 0) errs.quantity = 'Valid quantity required';
    setErrors(errs);
    return !Object.keys(errs).length;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        costPrice: Number(form.costPrice) || 0,
        quantity: Number(form.quantity),
        lowStockThreshold: Number(form.lowStockThreshold) || 5,
      };
      if (isEdit) {
        await api.put(`/inventory/${item._id}`, payload);
        toast.success('Item updated');
      } else {
        await api.post('/inventory', payload);
        toast.success('Item added');
      }
      onSave();
    } catch (err) {
      toast.error(err.displayMessage || 'Save failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: '16px',
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        style={{
          background: 'var(--color-surface)',
          borderRadius: 'var(--radius-xl)',
          width: '100%',
          maxWidth: '540px',
          maxHeight: '90vh',
          overflow: 'auto',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        <div
          style={{
            padding: '20px 24px',
            borderBottom: '1px solid var(--color-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <h2 style={{ fontSize: '16px', fontWeight: 700 }}>
            {isEdit ? 'Edit Item' : 'Add New Item'}
          </h2>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-3)' }}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <Input label="Item Name *" value={form.name} onChange={update('name')} error={errors.name} placeholder="e.g. Silk Wrap Dress" />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <Input label="SKU *" value={form.sku} onChange={update('sku')} error={errors.sku} placeholder="DRS-001" />
            <Input label="Barcode / QR" value={form.barcode} onChange={update('barcode')} placeholder="0001000001" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <Input label="Sale Price ($) *" type="number" min="0" step="0.01" value={form.price} onChange={update('price')} error={errors.price} />
            <Input label="Cost Price ($)" type="number" min="0" step="0.01" value={form.costPrice} onChange={update('costPrice')} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <Input label="Quantity *" type="number" min="0" value={form.quantity} onChange={update('quantity')} error={errors.quantity} />
            <Input label="Low Stock Alert at" type="number" min="0" value={form.lowStockThreshold} onChange={update('lowStockThreshold')} />
          </div>
          <Input label="Category" value={form.category} onChange={update('category')} placeholder="Dresses, Tops, Accessories…" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--color-text-2)' }}>Description</label>
            <textarea
              value={form.description}
              onChange={update('description')}
              rows={3}
              placeholder="Optional description"
              style={{
                padding: '10px 12px',
                fontSize: '14px',
                background: 'var(--color-bg-2)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--color-text)',
                resize: 'vertical',
                outline: 'none',
                fontFamily: 'inherit',
              }}
            />
          </div>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px' }}>
            <Button variant="secondary" onClick={onClose} type="button">Cancel</Button>
            <Button type="submit" loading={loading}>
              {isEdit ? 'Save Changes' : 'Add Item'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ── Main component ────────────────────────────────────────
export default function InventoryManager() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [modalItem, setModalItem] = useState(undefined); // undefined=closed, null=new, obj=edit
  const [deletingId, setDeletingId] = useState(null);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (statusFilter) params.set('status', statusFilter);
      const { data } = await api.get(`/inventory?${params}&limit=100`);
      setItems(data.items);
    } catch {
      toast.error('Failed to load inventory');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Remove "${name}" from inventory?`)) return;
    setDeletingId(id);
    try {
      await api.delete(`/inventory/${id}`);
      toast.success('Item removed');
      fetchItems();
    } catch {
      toast.error('Delete failed');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <h1 style={{ fontSize: '22px', fontWeight: 700 }}>Inventory</h1>
        <Button onClick={() => setModalItem(null)}>
          <Plus size={15} /> Add Item
        </Button>
      </div>

      {/* Filters */}
      <Card padding="16px" style={{ marginBottom: '16px' }}>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
          <Input
            placeholder="Search items…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            icon={Search}
            style={{ minWidth: '200px' }}
            containerStyle={{ flex: 1 }}
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{
              padding: '10px 12px',
              fontSize: '14px',
              background: 'var(--color-bg-2)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--color-text)',
              outline: 'none',
              cursor: 'pointer',
            }}
          >
            <option value="">All Items</option>
            <option value="low_stock">Low Stock</option>
            <option value="out_of_stock">Out of Stock</option>
          </select>
        </div>
      </Card>

      {/* Table */}
      <Card padding="0" style={{ overflow: 'hidden' }}>
        {loading ? (
          <LoadingSpinner />
        ) : items.length === 0 ? (
          <div style={{ padding: '48px', textAlign: 'center', color: 'var(--color-text-3)' }}>
            <Package size={36} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
            <p style={{ fontSize: '14px' }}>No items found</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--color-bg-2)' }}>
                  {['Name', 'SKU', 'Price', 'Qty', 'Status', ''].map((h) => (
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
                {items.map((item, idx) => (
                  <tr
                    key={item._id}
                    style={{
                      borderTop: idx === 0 ? 'none' : '1px solid var(--color-border)',
                      transition: 'background var(--transition)',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--color-bg-2)')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ fontSize: '14px', fontWeight: 500 }}>{item.name}</div>
                      {item.category && (
                        <div style={{ fontSize: '12px', color: 'var(--color-text-3)' }}>{item.category}</div>
                      )}
                    </td>
                    <td style={{ padding: '12px 16px', fontFamily: 'monospace', fontSize: '13px', color: 'var(--color-text-2)' }}>
                      {item.sku}
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: '14px' }}>
                      ${Number(item.price).toFixed(2)}
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: '14px', fontWeight: 600 }}>
                      {item.quantity}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <StatusBadge status={item.stockStatus} />
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button
                          onClick={() => setModalItem(item)}
                          style={{
                            padding: '6px',
                            background: 'var(--color-bg-3)',
                            border: 'none',
                            borderRadius: 'var(--radius-sm)',
                            cursor: 'pointer',
                            color: 'var(--color-text-2)',
                          }}
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          onClick={() => handleDelete(item._id, item.name)}
                          disabled={deletingId === item._id}
                          style={{
                            padding: '6px',
                            background: 'var(--color-danger-bg)',
                            border: 'none',
                            borderRadius: 'var(--radius-sm)',
                            cursor: 'pointer',
                            color: 'var(--color-danger)',
                          }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Modal */}
      {modalItem !== undefined && (
        <ItemModal
          item={modalItem}
          onClose={() => setModalItem(undefined)}
          onSave={() => { setModalItem(undefined); fetchItems(); }}
        />
      )}
    </div>
  );
}
