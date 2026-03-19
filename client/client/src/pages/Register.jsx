import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import VoiceTextField from '../components/VoiceTextField';
import VoiceButton from '../components/VoiceButton';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', role: 'patient',
    phone: '', age: '', gender: '', address: '',
    specialization: '', experience: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    if (e) e.preventDefault();
    setError('');
    try {
      const { data } = await axios.post('http://localhost:5000/api/auth/register', formData);
      localStorage.setItem('userInfo', JSON.stringify(data));
      setSuccess('Registration successful! Redirecting...');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Error occurred during registration');
    }
  };

  return (
    <div className="flex-center" style={{ position: 'relative', overflow: 'hidden', minHeight: '100vh', padding: '2rem', background: 'var(--background)' }}>
      {/* Animated Background Shapes */}
      <div className="animated-shape-1"></div>
      <div className="animated-shape-2"></div>
      
      <div className="glass-card animate-slide-up" style={{ width: '100%', maxWidth: '600px', padding: '3rem', background: 'white', zIndex: 1 }}>
        <button onClick={() => navigate('/')} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem', fontWeight: '500' }}>
            ← Back to Home
        </button>
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <h1 style={{ color: 'var(--text-main)', marginBottom: '0.5rem', fontSize: '2.5rem', fontWeight: '800' }}>Join RuralCare</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Create an account to access premium healthcare services easily.</p>
        </div>

        {error && (
          <div style={{ background: 'rgba(255, 45, 85, 0.1)', color: 'var(--secondary)', padding: '0.75rem', borderRadius: '8px', marginBottom: '1.5rem', fontSize: '0.9rem', textAlign: 'center' }}>
            {error}
          </div>
        )}
        {success && (
          <div style={{ background: 'rgba(52, 199, 89, 0.1)', color: 'var(--success)', padding: '0.75rem', borderRadius: '8px', marginBottom: '1.5rem', fontSize: '0.9rem', textAlign: 'center' }}>
            {success}
          </div>
        )}

        <form onSubmit={handleRegister}>
          <VoiceTextField 
            label="I am a"
            name="role"
            value={formData.role}
            onChange={handleChange}
            options={[
              { label: 'Patient', value: 'patient' },
              { label: 'Doctor', value: 'doctor' }
            ]}
          />

          <VoiceTextField 
            label="Full Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required={true}
            onVoiceSubmit={handleRegister}
          />

          <VoiceTextField 
            label="Email Address"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            required={true}
            onVoiceSubmit={handleRegister}
          />

          <VoiceTextField 
            label="Password"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            required={true}
            minLength={6}
            onVoiceSubmit={handleRegister}
          />

          {formData.role === 'patient' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '1rem' }}>
              <VoiceTextField 
                label="Phone Number (Required for SMS Alerts)"
                name="phone"
                type="tel"
                placeholder="+1234567890"
                value={formData.phone}
                onChange={handleChange}
                required={true}
                onVoiceSubmit={handleRegister}
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <VoiceTextField 
                  label="Age"
                  name="age"
                  type="number"
                  value={formData.age}
                  onChange={handleChange}
                  onVoiceSubmit={handleRegister}
                />
                <VoiceTextField 
                  label="Gender"
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  options={[
                    { label: 'Male', value: 'Male' },
                    { label: 'Female', value: 'Female' },
                    { label: 'Other', value: 'Other' }
                  ]}
                />
              </div>
            </div>
          )}

          {formData.role === 'doctor' && (
             <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem' }}>
              <VoiceTextField 
                label="Specialization"
                name="specialization"
                placeholder="e.g. Cardiologist"
                value={formData.specialization}
                onChange={handleChange}
                required={true}
                onVoiceSubmit={handleRegister}
              />
              <VoiceTextField 
                label="Exp (Years)"
                name="experience"
                type="number"
                value={formData.experience}
                onChange={handleChange}
                required={true}
                onVoiceSubmit={handleRegister}
              />
            </div>
          )}

          <div style={{ marginTop: '2rem' }}>
            <VoiceButton 
              text="Create Account"
              className="btn btn-primary"
              style={{ paddingTop: '1rem', paddingBottom: '1rem' }}
              expectedKeyword="register"
            />
          </div>
        </form>

        <div style={{ textAlign: 'center', marginTop: '2.5rem', fontSize: '1rem', color: 'var(--text-muted)' }}>
          Already have an account? <Link to={formData.role === 'patient' ? '/login/patient' : '/login/doctor'} style={{ fontWeight: 700, color: 'var(--primary)', textDecoration: 'none', marginLeft: '0.5rem' }}>Login securely here</Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
