import { useState } from 'react';
import API_URLS from '../../config/api';
import { showAlert } from '../../utils/swalService';

export default function ChangePasswordForm({ username, setUsername, onSuccess, onBack }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (newPassword.trim().length < 6) {
      showAlert.warning('New password must be at least 6 characters long.', 'Weak Password');
      return;
    }

    if (newPassword !== confirmPassword) {
      showAlert.error('New password and confirm password do not match!', 'Mismatch');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(API_URLS.changePassword, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username.trim(),
          currentPassword: currentPassword.trim(),
          newPassword: newPassword.trim(),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to change password.');
      }

      showAlert.success('Password changed successfully! Please sign in.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      onSuccess();
    } catch (err) {
      showAlert.error(err.message || 'Error updating password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <div className="auth-group">
        <label htmlFor="change-username" className="auth-label">
          Employee Code / Username
        </label>
        <input
          id="change-username"
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="auth-input"
          placeholder="Enter your Employee Code"
          required
        />
      </div>

      <div className="auth-group">
        <label htmlFor="current-password" className="auth-label">
          Current Password
        </label>
        <div className="auth-input-wrap">
          <input
            id="current-password"
            type={showPwd ? 'text' : 'password'}
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="auth-input"
            placeholder="Enter current password"
            required
          />
          <button
            type="button"
            className="auth-eye-btn"
            onClick={() => setShowPwd((prev) => !prev)}
          >
            {showPwd ? 'Hide' : 'Show'}
          </button>
        </div>
      </div>

      <div className="auth-group">
        <label htmlFor="new-password" className="auth-label">
          New Password
        </label>
        <input
          id="new-password"
          type={showPwd ? 'text' : 'password'}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="auth-input"
          placeholder="Minimum 6 characters"
          required
        />
      </div>

      <div className="auth-group">
        <label htmlFor="confirm-password" className="auth-label">
          Confirm New Password
        </label>
        <input
          id="confirm-password"
          type={showPwd ? 'text' : 'password'}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="auth-input"
          placeholder="Re-enter new password"
          required
        />
      </div>

      <button type="submit" className="auth-submit-btn" disabled={loading}>
        {loading ? 'Updating Password...' : 'Save New Password'}
      </button>

      <button type="button" onClick={onBack} className="auth-secondary-btn">
        Back to Sign In
      </button>
    </form>
  );
}
