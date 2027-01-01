import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API_URLS from '../config/api';
import { showAlert } from '../utils/swalService';
import ChangePasswordForm from '../Components/auth/ChangePasswordForm';
import ForgotPasswordForm from '../Components/auth/ForgotPasswordForm';
import './Login.css';
import cacplLogo from '/src/assets/cacpl_logo.jpg'; // or '../assets/cacpl_logo.jpg'


const VIEW_META = {
  login: {
    heading: 'Welcome Back',
    subheading: 'Sign in with your Employee Code and password',
  },
  change: {
    heading: 'Change Password',
    subheading: 'Update your password using your current credentials',
  },
  forgot: {
    heading: 'Forgot Password',
    subheading: 'Verify your identity via a 6-digit email OTP',
  },
};

export default function Login() {
  const navigate = useNavigate();

  // Mode: 'login' | 'change' | 'forgot'
  const [viewMode, setViewMode] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch(API_URLS.login, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password: password.trim() }),
      });

      const data = await response.json();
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
      navigate(userRole === 'admin' ? '/assetdetails' : '/ithelpdesk', { replace: true });
    } catch (err) {
      showAlert.error(err.message || 'Invalid username or password', 'Sign In Failed');
      setPassword('');
    } finally {
      setLoading(false);
    }
  };

  const currentMeta = VIEW_META[viewMode] || VIEW_META.login;

  return (
    <div className="auth-page">
      <div className="auth-wrapper">

        {/* Left Brand Panel */}
        

        {/* Right Interactive Auth Panel */}
        <div className="auth-form-panel">
          <div>
            <img
              src={cacplLogo}
              alt="CACPL"
              className="h-9 w-auto object-contain"
            />
          </div>
          <h1 className="auth-heading">{currentMeta.heading}</h1>
          <p className="auth-subheading">{currentMeta.subheading}</p>

          {viewMode === 'login' && (
            <form className="auth-form" onSubmit={handleLoginSubmit}>
              <div className="auth-group">
                <label htmlFor="username" className="auth-label">
                  Employee Code / Username
                </label>
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="auth-input"
                  placeholder="Enter your Employee Code"
                  autoComplete="username"
                  required
                />
              </div>

              <div className="auth-group">
                <label htmlFor="password" className="auth-label">
                  Password
                </label>
                <div className="auth-input-wrap">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="auth-input"
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    className="auth-eye-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>

                <div className="auth-links-row">
                  <button
                    type="button"
                    onClick={() => setViewMode('forgot')}
                    className="auth-link-btn"
                  >
                    Forgot Password?
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('change')}
                    className="auth-link-btn"
                  >
                    Change Password?
                  </button>
                </div>
              </div>

              <button type="submit" className="auth-submit-btn" disabled={loading}>
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>
          )}

          {viewMode === 'change' && (
            <ChangePasswordForm
              username={username}
              setUsername={setUsername}
              onSuccess={() => {
                setPassword('');
                setViewMode('login');
              }}
              onBack={() => setViewMode('login')}
            />
          )}

          {viewMode === 'forgot' && (
            <ForgotPasswordForm
              username={username}
              setUsername={setUsername}
              onSuccess={() => {
                setPassword('');
                setViewMode('login');
              }}
              onBack={() => setViewMode('login')}
            />
          )}
        </div>
      </div>
    </div>
  );
}
