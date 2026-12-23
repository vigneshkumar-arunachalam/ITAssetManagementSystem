import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API_URLS from '../config/api';

export default function Login() {
  const navigate = useNavigate();

  // Core Login State
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Change Password State
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Handle Main Login Form Submit
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch(API_URLS.login, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username: username.trim(), password: password.trim() }),
      });

      const data = await response.json();
      console.log("dataaaa", data);

      if (!response.ok) {
        throw new Error(data.message || 'Invalid username or password');
      }
      localStorage.setItem('token', data.token);
      localStorage.setItem('isAuthenticated', 'true');
      localStorage.setItem('name', data.name);
      localStorage.setItem('role', data.role);
      localStorage.setItem('employeeCode', data.employeeCode);
      localStorage.setItem('employeeID', data.employeeID);


      const userRole = (data.role || '').trim().toLowerCase();
      if (userRole === 'admin') {
        navigate('/assetdetails');
      } else {
        navigate('/ithelpdesk');
      }


      //       const userRole = (data.role || '').trim().toLowerCase();
      // navigate(userRole === 'admin' ? '/assetdetails' : '/ithelpdesk', { replace: true });

    } catch (err) {
      setError(err.message || 'Something went wrong. Please check your network connection.');
      setPassword('');
    } finally {
      setLoading(false);
    }
  };

  // Handle Change Password Form Submit
  const handleChangePasswordSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMessage('');

    if (newPassword !== confirmPassword) {
      setError('New passwords do not match!');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(API_URLS.changePassword, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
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

      setSuccessMessage('Password changed successfully! You can now sign in.');
      setIsChangingPassword(false);

      // Clear password states
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPassword('');
    } catch (err) {
      setError(err.message || 'Error updating password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Toggle between Login Form and Change Password Form view
  const toggleView = () => {
    setIsChangingPassword(!isChangingPassword);
    setError('');
    setSuccessMessage('');
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.heading}>{isChangingPassword ? 'Reset Password' : 'Login'}</h1>
        <p style={styles.subheading}>
          {isChangingPassword
            ? 'Update your default password credentials'
            : 'Sign in with your username and password'}
        </p>

        {error && <div style={styles.error}>{error}</div>}
        {successMessage && <div style={styles.success}>{successMessage}</div>}

        {!isChangingPassword ? (
          /* --- LOGIN FORM SCREEN --- */
          <form style={styles.form} onSubmit={handleLoginSubmit}>
            <div style={styles.group}>
              <label htmlFor="username" style={styles.label}>Username / Email</label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                style={styles.input}
                placeholder="Enter your username or email"
                autoComplete="username"
                required
              />
            </div>

            <div style={styles.group}>
              <label htmlFor="password" style={styles.label}>Password</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={styles.input}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
              />
              <div style={styles.linkContainer}>
                <button type="button" onClick={toggleView} style={styles.textLink}>
                  Change Password?
                </button>
              </div>
            </div>

            <button type="submit" style={styles.button} disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        ) : (
          /* --- CHANGE PASSWORD SCREEN --- */
          <form style={styles.form} onSubmit={handleChangePasswordSubmit}>
            <div style={styles.group}>
              <label htmlFor="change-username" style={styles.label}>Username / Email</label>
              <input
                id="change-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                style={styles.input}
                placeholder="Enter your email to verify"
                required
              />
            </div>

            <div style={styles.group}>
              <label htmlFor="current-password" style={styles.label}>Current Password</label>
              <input
                id="current-password"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                style={styles.input}
                placeholder="Enter current password (Vigneshkumar@55)"
                required
              />
            </div>

            <div style={styles.group}>
              <label htmlFor="new-password" style={styles.label}>New Password</label>
              <input
                id="new-password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                style={styles.input}
                placeholder="Enter new secret password"
                required
              />
            </div>

            <div style={styles.group}>
              <label htmlFor="confirm-password" style={styles.label}>Confirm New Password</label>
              <input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                style={styles.input}
                placeholder="Retype your new password"
                required
              />
            </div>

            <button type="submit" style={styles.button} disabled={loading}>
              {loading ? 'Updating Password...' : 'Save New Password'}
            </button>

            <button type="button" onClick={toggleView} style={styles.cancelButton}>
              Back to Sign In
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

// Updated inline styling properties mapping configurations
const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    fontFamily: 'system-ui, sans-serif',
    padding: '0 16px'
  },
  card: {
    background: '#ffffff',
    padding: '32px',
    borderRadius: '8px',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
    width: '100%',
    maxWidth: '400px'
  },
  heading: {
    margin: '0 0 8px 0',
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#1f2937',
    textAlign: 'center'
  },
  subheading: {
    margin: '0 0 24px 0',
    fontSize: '14px',
    color: '#6b7280',
    textAlign: 'center'
  },
  error: {
    backgroundColor: '#fef2f2',
    border: '1px solid #fee2e2',
    color: '#dc2626',
    padding: '12px',
    borderRadius: '6px',
    marginBottom: '16px',
    fontSize: '14px',
    textAlign: 'center',
    fontWeight: '500'
  },
  success: {
    backgroundColor: '#f0fdf4',
    border: '1px solid #dcfce7',
    color: '#16a34a',
    padding: '12px',
    borderRadius: '6px',
    marginBottom: '16px',
    fontSize: '14px',
    textAlign: 'center',
    fontWeight: '500'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  group: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px'
  },
  label: {
    fontSize: '14px',
    fontWeight: '500',
    color: '#4b5563'
  },
  input: {
    padding: '10px 14px',
    border: '1px solid #d1d5db',
    borderRadius: '6px',
    fontSize: '14px',
    outline: 'none',
    color: '#111827',
    transition: 'border-color 0.2s'
  },
  linkContainer: {
    display: 'flex',
    justifyContent: 'flex-end',
    marginTop: '4px'
  },
  textLink: {
    background: 'none',
    border: 'none',
    color: '#2563eb',
    fontSize: '13px',
    fontWeight: '500',
    cursor: 'pointer',
    padding: '0',
    textDecoration: 'underline'
  },
  button: {
    backgroundColor: '#2563eb',
    color: '#ffffff',
    padding: '12px',
    border: 'none',
    borderRadius: '6px',
    fontSize: '14px',
    fontWeight: '500',
    marginTop: '8px',
    cursor: 'pointer',
    transition: 'background-color 0.2s'
  },
  cancelButton: {
    backgroundColor: '#e5e7eb',
    color: '#374151',
    padding: '12px',
    border: 'none',
    borderRadius: '6px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer',
    textAlign: 'center',
    transition: 'background-color 0.2s'
  }
};