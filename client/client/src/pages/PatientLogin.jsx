import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import VoiceTextField from '../components/VoiceTextField';
import VoiceButton from '../components/VoiceButton';

const PatientLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();


  useEffect(() => {
    const userInfo = localStorage.getItem('userInfo');
    if (userInfo) {
      navigate('/dashboard');
    }
  }, [navigate]);

  const submitHandler = async (e) => {
    if (e) e.preventDefault();
    console.log("Submit triggered!", { email, password });
    setIsLoading(true);
    try {
      const config = { headers: { 'Content-Type': 'application/json' } };
      const { data } = await axios.post('http://localhost:5000/api/auth/login', { email, password }, config);
      localStorage.setItem('userInfo', JSON.stringify(data));
      navigate('/dashboard');
    } catch (err) {
      console.error('Submit API Error', err);
      setError(err.response?.data?.message || 'Invalid email or password');
    }
    setIsLoading(false);
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--background)' }}>
      {/* Visual Side */}
      <div style={{ flex: 1, position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column' }} className="patient-hero-bg">
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(10, 102, 194, 0.85), rgba(74, 144, 226, 0.7))', zIndex: 1 }}></div>
        <img 
          src="https://images.unsplash.com/photo-1579684385127-1ef15d508118?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" 
          alt="Patient Interface" 
          style={{ width: '100%', height: '100%', objectFit: 'cover', position: 'absolute', inset: 0 }}
        />
        <div className="animate-fade-in" style={{ position: 'relative', zIndex: 2, padding: '4rem', color: 'white', display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '100%' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>✦</div>
          <h1 style={{ fontSize: '3.5rem', marginBottom: '1.5rem', textShadow: '0 4px 20px rgba(0,0,0,0.15)', fontWeight: '800', lineHeight: 1.1 }}>Your Healthcare <br/>Journey Starts Here.</h1>
          <p style={{ fontSize: '1.2rem', maxWidth: '500px', opacity: 0.9, lineHeight: 1.6 }}>Access your medical records, book appointments with top specialists, and get AI-driven health insights instantly.</p>
        </div>
      </div>

      {/* Form Side */}
      <div className="animate-slide-up" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', background: 'var(--surface)', position: 'relative', overflow: 'hidden' }}>
        <div className="animated-shape-1"></div>
        <div className="animated-shape-2" style={{ background: 'radial-gradient(circle, rgba(74, 144, 226, 0.3) 0%, rgba(255, 255, 255, 0) 70%)' }}></div>
        <div style={{ width: '100%', maxWidth: '450px', position: 'relative', zIndex: 1 }}>
          <button onClick={() => navigate('/')} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem', fontWeight: '500' }}>
            ← Back to Home
          </button>
          
          <h2 style={{ color: 'var(--text-main)', marginBottom: '0.5rem', fontSize: '2.5rem', fontWeight: '800' }}>Patient Login</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2.5rem', fontSize: '1.1rem' }}>Welcome back! Please login to your account.</p>
          
          {error && <div className="animate-fade-in" style={{ background: 'rgba(255, 107, 107, 0.1)', color: 'var(--accent)', padding: '1rem', borderRadius: '12px', marginBottom: '1.5rem', textAlign: 'center', fontWeight: '500' }}>{error}</div>}
          
          <form onSubmit={submitHandler}>
            <VoiceTextField 
              label="Email Address or Mobile Number"
              name="email"
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com or 9876543210"
              required={true}
              onVoiceSubmit={submitHandler}
            />
            <VoiceTextField 
              label="Password"
              name="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required={true}
              onVoiceSubmit={submitHandler}
            />
            <VoiceButton 
              text={isLoading ? 'Authenticating...' : 'Login to Patient Portal'}
              isLoading={isLoading}
              className="btn btn-primary"
              style={{ padding: '0.75rem' }}
              expectedKeyword="login"
            />
          </form>
          
          <div style={{ marginTop: '1rem', textAlign: 'center' }}>
            <Link to="/forgot-password" style={{ color: 'var(--primary)', textDecoration: 'none', fontSize: '0.95rem', fontWeight: '500' }}>Forgot Password?</Link>
          </div>
          
          <p style={{ marginTop: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            Don't have a patient account? <Link to="/register" style={{ fontWeight: '700', color: 'var(--primary)', textDecoration: 'none' }}>Create one here</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default PatientLogin;
