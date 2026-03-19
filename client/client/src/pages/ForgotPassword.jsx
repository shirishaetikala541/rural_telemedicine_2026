import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const submitHandler = async (e) => {
    e.preventDefault();
    if (!email || !newPassword) return;
    
    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }
    
    setIsLoading(true);
    setError(null);
    
    try {
      await axios.post('http://localhost:5000/api/auth/reset-password', { email, newPassword });
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--background)' }}>
      {/* Visual Side */}
      <div style={{ flex: 1, position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column' }} className="patient-hero-bg">
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(10, 102, 194, 0.85), rgba(74, 144, 226, 0.7))', zIndex: 1 }}></div>
        <img 
          src="https://images.unsplash.com/photo-1579684385127-1ef15d508118?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" 
          alt="Password Recovery" 
          style={{ width: '100%', height: '100%', objectFit: 'cover', position: 'absolute', inset: 0 }}
        />
        <div className="animate-fade-in" style={{ position: 'relative', zIndex: 2, padding: '4rem', color: 'white', display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '100%' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔐</div>
          <h1 style={{ fontSize: '3.5rem', marginBottom: '1.5rem', textShadow: '0 4px 20px rgba(0,0,0,0.15)', fontWeight: '800', lineHeight: 1.1 }}>Account <br/>Recovery.</h1>
          <p style={{ fontSize: '1.2rem', maxWidth: '500px', opacity: 0.9, lineHeight: 1.6 }}>Securely recover your password and regain access to your healthcare journey.</p>
        </div>
      </div>

      {/* Form Side */}
      <div className="animate-slide-up" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', background: 'var(--surface)', position: 'relative', overflow: 'hidden' }}>
        <div className="animated-shape-1"></div>
        <div className="animated-shape-2" style={{ background: 'radial-gradient(circle, rgba(74, 144, 226, 0.3) 0%, rgba(255, 255, 255, 0) 70%)' }}></div>
        <div style={{ width: '100%', maxWidth: '450px', position: 'relative', zIndex: 1 }}>
          <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem', fontWeight: '500' }}>
            ← Back
          </button>
          
          <h2 style={{ color: 'var(--text-main)', marginBottom: '0.5rem', fontSize: '2.5rem', fontWeight: '800' }}>Forgot Password</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2.5rem', fontSize: '1.1rem' }}>Enter your email to receive recovery instructions.</p>
          
          {error && <div className="animate-fade-in" style={{ background: 'rgba(255, 107, 107, 0.1)', color: 'var(--accent)', padding: '1rem', borderRadius: '12px', marginBottom: '1.5rem', textAlign: 'center', fontWeight: '500' }}>{error}</div>}
          
          {success ? (
            <div className="animate-fade-in" style={{ background: 'rgba(52, 199, 89, 0.1)', padding: '1.5rem', borderRadius: '12px', textAlign: 'center' }}>
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem', color: 'var(--success)' }}>✓</div>
              <h3 style={{ color: 'var(--text-main)', marginBottom: '1rem' }}>Password Reset Successful</h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>Your password has been securely updated.</p>
              
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>You can now log in using your new credentials.</p>
              
              <button 
                onClick={() => navigate('/login')} 
                className="btn btn-primary" 
                style={{ width: '100%' }}
              >
                Go to Login
              </button>
            </div>
          ) : (
            <form onSubmit={submitHandler}>
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '600', color: 'var(--text-secondary)' }}>
                  Email Address or Mobile Number
                </label>
                <input 
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com or 9876543210"
                  required
                  disabled={isLoading}
                  style={{ width: '100%', padding: '0.8rem 1rem', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '1rem', background: 'var(--background)' }}
                />
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '600', color: 'var(--text-secondary)' }}>
                  New Password
                </label>
                <input 
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password (min. 6 chars)"
                  required
                  disabled={isLoading}
                  style={{ width: '100%', padding: '0.8rem 1rem', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '1rem', background: 'var(--background)' }}
                />
              </div>

              <button 
                type="submit"
                className="btn btn-primary"
                disabled={isLoading}
                style={{ width: '100%', padding: '0.8rem', opacity: isLoading ? 0.7 : 1 }}
              >
                {isLoading ? 'Generating Password...' : 'Generate New Password'}
              </button>
            </form>
          )}
          
          <p style={{ marginTop: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            Remembered your password? <Link to="/login" style={{ fontWeight: '700', color: 'var(--primary)', textDecoration: 'none' }}>Log in here</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
