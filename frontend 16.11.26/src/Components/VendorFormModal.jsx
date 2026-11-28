import { useState, useEffect } from 'react';
import axios from 'axios';
import {API_URLS} from '../config/api';

const EMPTY = {
  vendorName: '',
  vendorCode: '',
  phone: '',
  email: '',
  address: '',
  gstNumber: '',
  contactPerson: '',
  isActive: true,
};

export default function VendorFormModal({ vendor, onClose, onSave }) {
  const isEdit = !!vendor;
  const [formData, setFormData] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (vendor) {
      setFormData({
        vendorName: vendor.vendorName || '',
        vendorCode: vendor.vendorCode || '',
        phone: vendor.phone || '',
        email: vendor.email || '',
        address: vendor.address || '',
        gstNumber: vendor.gstNumber || '',
        contactPerson: vendor.contactPerson || '',
        isActive: vendor.isActive ?? true,
      });
    } else {
      setFormData(EMPTY);
    }
  }, [vendor]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  /* ============ Validation ============ */
  const validate = () => {
    const err = {};

    if (!formData.vendorName.trim()) {
      err.vendorName = 'Vendor name is required';
    }

    if (!formData.vendorCode.trim()) {
      err.vendorCode = 'Vendor code is required';
    } else if (!/^[A-Z0-9-]+$/i.test(formData.vendorCode.trim())) {
      err.vendorCode = 'Only letters, numbers and hyphens allowed';
    }

    if (formData.email && !/^\S+@\S+\.\S+$/.test(formData.email)) {
      err.email = 'Invalid email format';
    }

    if (formData.phone && !/^[+\d][\d\s-]{6,}$/.test(formData.phone)) {
      err.phone = 'Invalid phone number';
    }

    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setSaving(true);

      const payload = {
        vendorName: formData.vendorName.trim(),
        vendorCode: formData.vendorCode.trim().toUpperCase(),
        phone: formData.phone.trim() || null,
        email: formData.email.trim() || null,
        address: formData.address.trim() || null,
        gstNumber: formData.gstNumber.trim() || null,
        contactPerson: formData.contactPerson.trim() || null,
        isActive: formData.isActive,
      };

      let res;
      if (isEdit) {
        res = await axios.put(API_URLS.vendorById(vendor.id), payload);
      } else {
        res = await axios.post(API_URLS.vendors, payload);
      }

      if (res.data.success) {
        alert(isEdit ? '✅ Vendor updated' : '✅ Vendor created');
        onSave();
      } else {
        alert(res.data.message || 'Failed to save vendor');
      }
    } catch (err) {
      console.error('Save vendor error:', err);
      const msg =
        err.response?.data?.message || 'An error occurred while saving';
      alert(`❌ ${msg}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div style={styles.header}>
          <h2 style={styles.title}>
            {isEdit ? '✏️ Edit Vendor' : '➕ Add New Vendor'}
          </h2>
          <button onClick={onClose} style={styles.closeBtn} type="button">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.grid}>
            {/* Vendor Name */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Vendor Name *</label>
              <input
                type="text"
                name="vendorName"
                value={formData.vendorName}
                onChange={handleChange}
                style={styles.input}
                placeholder="e.g., Dell India Pvt Ltd"
              />
              {errors.vendorName && (
                <span style={styles.errorText}>{errors.vendorName}</span>
              )}
            </div>

            {/* Vendor Code */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Vendor Code *</label>
              <input
                type="text"
                name="vendorCode"
                value={formData.vendorCode}
                onChange={handleChange}
                style={styles.input}
                placeholder="e.g., VEN-DELL"
                disabled={isEdit}
              />
              {errors.vendorCode && (
                <span style={styles.errorText}>{errors.vendorCode}</span>
              )}
              {isEdit && (
                <span style={styles.hint}>Code cannot be changed</span>
              )}
            </div>

            {/* Contact Person */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Contact Person</label>
              <input
                type="text"
                name="contactPerson"
                value={formData.contactPerson}
                onChange={handleChange}
                style={styles.input}
                placeholder="e.g., Rakesh Kumar"
              />
            </div>

            {/* Phone */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Phone</label>
              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                style={styles.input}
                placeholder="+91-9800011111"
              />
              {errors.phone && (
                <span style={styles.errorText}>{errors.phone}</span>
              )}
            </div>

            {/* Email */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                style={styles.input}
                placeholder="sales@vendor.in"
              />
              {errors.email && (
                <span style={styles.errorText}>{errors.email}</span>
              )}
            </div>

            {/* GST Number */}
            <div style={styles.formGroup}>
              <label style={styles.label}>GST Number</label>
              <input
                type="text"
                name="gstNumber"
                value={formData.gstNumber}
                onChange={handleChange}
                style={styles.input}
                placeholder="29ABCDE1234F1Z5"
              />
            </div>

            {/* Address (full width) */}
            <div style={{ ...styles.formGroup, gridColumn: '1 / -1' }}>
              <label style={styles.label}>Address</label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                style={styles.textarea}
                rows="2"
                placeholder="Street, city, state"
              />
            </div>

            {/* Is Active */}
            <div style={styles.formGroup}>
              <label style={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleChange}
                />
                Active
              </label>
            </div>
          </div>

          <div style={styles.actions}>
            <button
              type="button"
              onClick={onClose}
              style={styles.cancelBtn}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="submit"
              style={styles.submitBtn}
              disabled={saving}
            >
              {saving
                ? 'Saving...'
                : isEdit
                ? 'Update Vendor'
                : 'Create Vendor'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ============================================
   STYLES
   ============================================ */
const styles = {
  overlay: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    padding: '20px',
  },
  modal: {
    backgroundColor: '#fff',
    borderRadius: '14px',
    width: '100%',
    maxWidth: '720px',
    maxHeight: '90vh',
    overflowY: 'auto',
    boxShadow: '0 24px 48px rgba(15, 23, 42, 0.25)',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '20px 24px',
    borderBottom: '1px solid #e2e8f0',
  },
  title: {
    margin: 0,
    fontSize: '18px',
    color: '#0f172a',
  },
  closeBtn: {
    background: 'transparent',
    border: 'none',
    fontSize: '18px',
    cursor: 'pointer',
    color: '#64748b',
    padding: '4px 8px',
    borderRadius: '6px',
  },
  form: {
    padding: '20px 24px 24px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '16px',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  label: {
    fontSize: '11px',
    fontWeight: '700',
    color: '#334155',
    textTransform: 'uppercase',
    letterSpacing: '0.4px',
  },
  input: {
    padding: '10px 12px',
    borderRadius: '8px',
    border: '1px solid #d1d5db',
    fontSize: '13px',
    outline: 'none',
    backgroundColor: '#fff',
  },
  textarea: {
    padding: '10px 12px',
    borderRadius: '8px',
    border: '1px solid #d1d5db',
    fontSize: '13px',
    outline: 'none',
    fontFamily: 'inherit',
    resize: 'vertical',
  },
  checkboxLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '13px',
    color: '#334155',
    cursor: 'pointer',
    marginTop: '20px',
  },
  hint: {
    fontSize: '11px',
    color: '#6b7280',
    fontStyle: 'italic',
  },
  errorText: {
    fontSize: '11px',
    color: '#dc2626',
    fontWeight: '500',
  },
  actions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '10px',
    marginTop: '24px',
    paddingTop: '16px',
    borderTop: '1px solid #e2e8f0',
  },
  cancelBtn: {
    padding: '10px 22px',
    borderRadius: '8px',
    border: '1px solid #d1d5db',
    backgroundColor: '#fff',
    color: '#475569',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  submitBtn: {
    padding: '10px 22px',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: '#2563eb',
    color: '#fff',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
  },
};