import { useState } from 'react';
import API_URLS from '../config/api';

export default function ChangePassword() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    // Safety check: verify typing matches up on front-end first
    if (newPassword !== confirmPassword) {
      setError("New passwords do not match!");
      return;
    }

    setLoading(true);
    // Dynamic retrieval tracking based on who is logged into local storage sessions
    const savedName = localStorage.getItem('name') || ''; 

    try {
      const response = await fetch(API_URLS.changePassword, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: savedName, // Passes current active profile username reference
          currentPassword,
          newPassword
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Operation failed');
      }

      setMessage(data.message);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.card}>
      <h3 style={styles.title}>Update System Password</h3>
      {error && <div style={styles.error}>{error}</div>}
      {message && <div style={styles.success}>{message}</div>}

      <form onSubmit={handleChangePassword} style={styles.form}>
        <div style={styles.group}>
          <label style={styles.label}>Current Password</label>
          <input 
            type="password" 
            value={currentPassword} 
            onChange={(e) => setCurrentPassword(e.target.value)} 
            placeholder="Enter current password (Vigneshkumar@55)"
            style={styles.input} 
            required 
          />
        </div>
        <div style={styles.group}>
          <label style={styles.label}>New Private Password</label>
          <input 
            type="password" 
            value={newPassword} 
            onChange={(e) => setNewPassword(e.target.value)} 
            placeholder="Enter your new secret password"
            style={styles.input} 
            required 
          />
        </div>
        <div style={styles.group}>
          <label style={styles.label}>Confirm New Password</label>
          <input 
            type="password" 
            value={confirmPassword} 
            onChange={(e) => setConfirmPassword(e.target.value)} 
            placeholder="Retype new password"
            style={styles.input} 
            required 
          />
        </div>
        <button type="submit" disabled={loading} style={styles.button}>
          {loading ? 'Processing updates...' : 'Save New Password'}
        </button>
      </form>
    </div>
  );
}

const styles = {
  card: { background: '#fff', padding: '24px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', maxWidth: '400px', margin: '20px auto', fontFamily: 'sans-serif' },
  title: { margin: '0 0 16px 0', color: '#1f2937' },
  form: { display: 'flex', flexDirection: 'column', gap: '12px' },
  group: { display: 'flex', flexDirection: 'column', gap: '4px' },
  label: { fontSize: '13px', color: '#4b5563', fontWeight: '500' },
  input: { padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: '4px', fontSize: '14px' },
  button: { backgroundColor: '#2563eb', color: '#fff', border: 'none', padding: '10px', borderRadius: '4px', cursor: 'pointer', fontWeight: '500', marginTop: '6px' },
  error: { backgroundColor: '#fef2f2', border: '1px solid #fee2e2', color: '#dc2626', padding: '10px', borderRadius: '4px', fontSize: '13px', marginBottom: '10px' },
  success: { backgroundColor: '#f0fdf4', border: '1px solid #dcfce7', color: '#16a34a', padding: '10px', borderRadius: '4px', fontSize: '13px', marginBottom: '10px' }
};
