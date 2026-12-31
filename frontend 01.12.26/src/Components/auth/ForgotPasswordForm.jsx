import { useState } from 'react';
import API_URLS from '../../config/api';
import { showAlert } from '../../utils/swalService';

export default function ForgotPasswordForm({ username, setUsername, onSuccess, onBack }) {
  const [step, setStep] = useState(1); // 1 = Request OTP, 2 = Verify OTP & Reset
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!username.trim()) {
      showAlert.warning('Please enter your Employee Code or Username.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(API_URLS.sendForgotPasswordOtp, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim() }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to send OTP.');
      }

      showAlert.success(data.message || '6-digit OTP sent to your registered email!');
      setStep(2);
    } catch (err) {
      showAlert.error(err.message || 'Could not send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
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
      const response = await fetch(API_URLS.resetPasswordWithOtp, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username.trim(),
          otp: otp.trim(),
          newPassword: newPassword.trim(),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to reset password.');
      }

      showAlert.success(data.message || 'Password reset successfully!');
      setOtp('');
      setNewPassword('');
      setConfirmPassword('');
      setStep(1);
      onSuccess();
    } catch (err) {
      showAlert.error(err.message || 'Invalid or expired OTP.');
    } finally {
      setLoading(false);
    }
  };

  if (step === 1) {
    return (
      <form className="auth-form" onSubmit={handleSendOtp}>
        <div className="auth-group">
          <label htmlFor="forgot-username" className="auth-label">
            Employee Code / Username
          </label>
          <input
            id="forgot-username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="auth-input"
            placeholder="e.g. 03022311"
            required
          />
        </div>

        <button type="submit" className="auth-submit-btn" disabled={loading}>
          {loading ? 'Sending OTP...' : 'Send 6-Digit OTP to Email'}
        </button>

        <button type="button" onClick={onBack} className="auth-secondary-btn">
          Back to Sign In
        </button>
      </form>
    );
  }

  return (
    <form className="auth-form" onSubmit={handleResetPassword}>
      <div className="auth-group">
        <label htmlFor="forgot-otp" className="auth-label">
          6-Digit Email OTP
        </label>
        <input
          id="forgot-otp"
          type="text"
          maxLength={6}
          value={otp}
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
          className="auth-input auth-input-otp"
          placeholder="••••••"
          required
        />
      </div>

      <div className="auth-group">
        <label htmlFor="forgot-new-password" className="auth-label">
          New Password
        </label>
        <div className="auth-input-wrap">
          <input
            id="forgot-new-password"
            type={showPwd ? 'text' : 'password'}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="auth-input"
            placeholder="Minimum 6 characters"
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
        <label htmlFor="forgot-confirm-password" className="auth-label">
          Confirm New Password
        </label>
        <input
          id="forgot-confirm-password"
          type={showPwd ? 'text' : 'password'}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="auth-input"
          placeholder="Re-enter new password"
          required
        />
      </div>

      <button type="submit" className="auth-submit-btn" disabled={loading}>
        {loading ? 'Resetting Password...' : 'Verify OTP & Reset Password'}
      </button>

      <div className="auth-links-row">
        <button type="button" onClick={() => setStep(1)} className="auth-link-btn">
          ← Resend OTP
        </button>
        <button type="button" onClick={onBack} className="auth-link-btn">
          Back to Sign In
        </button>
      </div>
    </form>
  );
}
