import React from 'react';
import { useNavigate } from 'react-router-dom';

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="home-container" style={{ position: 'relative', overflow: 'hidden', padding: '4rem 2rem', maxWidth: '1200px', margin: '0 auto', textAlign: 'center', minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      
      {/* Animated Background Shapes */}
      <div className="home-shape-1"></div>
      <div className="home-shape-2"></div>
      
      <div className="animate-slide-up" style={{ marginBottom: '3rem' }}>
        <h1 className="animated-gradient-text" style={{ fontSize: '4rem', marginBottom: '1rem', lineHeight: '1.2', fontWeight: '800' }}>
          Rural Telemedicine Network
        </h1>
        <p style={{ fontSize: '1.25rem', color: 'var(--text-muted)', maxWidth: '800px', margin: '0 auto 2rem' }}>
          Bridging the gap in healthcare access. Consult with top specialists, manage appointments, and oversee the system—all from one secure, unified platform.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginTop: '1rem' }}>
        
        {/* Patient Portal Card */}
        <div className="glass-card animate-scale-in stagger-1" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1.5rem', background: 'rgba(10, 102, 194, 0.1)', padding: '1rem', borderRadius: '50%' }}>🧑‍⚕️</div>
          <h2 style={{ color: 'var(--text-main)', marginBottom: '1rem', fontSize: '1.8rem', fontWeight: '700' }}>Patient Portal</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', minHeight: '80px', fontSize: '1rem' }}>
            Book appointments, consult with doctors via secure video, and track your medical prescriptions effortlessly.
          </p>
          <div style={{ marginTop: 'auto', width: '100%', display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
            <button onClick={() => navigate('/login/patient')} className="btn btn-primary" style={{ width: '100%' }}>
              Login as Patient
            </button>
            <button onClick={() => navigate('/register')} className="btn" style={{ width: '100%', background: 'transparent', border: '2px solid var(--primary)', color: 'var(--primary)' }}>
              Register Account
            </button>
          </div>
        </div>

        {/* Doctor Portal Card */}
        <div className="glass-card animate-scale-in stagger-2" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1.5rem', background: 'rgba(44, 186, 117, 0.1)', padding: '1rem', borderRadius: '50%' }}>🩺</div>
          <h2 style={{ color: 'var(--text-main)', marginBottom: '1rem', fontSize: '1.8rem', fontWeight: '700' }}>Doctor Portal</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', minHeight: '80px', fontSize: '1rem' }}>
            Manage your daily schedule, conduct high-quality video consultations, and issue digital prescriptions securely.
          </p>
          <div style={{ marginTop: 'auto', width: '100%', display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
            <button onClick={() => navigate('/login/doctor')} className="btn btn-secondary" style={{ width: '100%' }}>
              Login as Doctor
            </button>
             <button onClick={() => navigate('/register')} className="btn" style={{ width: '100%', background: 'transparent', border: '2px solid var(--secondary)', color: 'var(--secondary)' }}>
              Register (Pending Admin)
            </button>
          </div>
        </div>

        {/* Admin Portal Card */}
        <div className="glass-card animate-scale-in stagger-3" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1.5rem', background: 'rgba(255, 107, 107, 0.1)', padding: '1rem', borderRadius: '50%' }}>⚙️</div>
          <h2 style={{ color: 'var(--text-main)', marginBottom: '1rem', fontSize: '1.8rem', fontWeight: '700' }}>Admin Portal</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', minHeight: '80px', fontSize: '1rem' }}>
            Verify medical professionals, monitor system analytics, and ensure standard operating procedures are met.
          </p>
          <div style={{ marginTop: 'auto', width: '100%', display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
            <button onClick={() => { try { navigate('/login/admin'); } catch { window.location.href = '/login/admin'; } }} className="btn" style={{ width: '100%', background: 'linear-gradient(135deg, #FF6B6B 0%, #E03E3E 100%)', color: 'white', border: 'none', padding: '1rem', fontSize: '1.2rem', marginTop: '1rem', boxShadow: '0 4px 15px rgba(224, 62, 62, 0.3)' }}>
              Admin Portal Login &gt;
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Home;
