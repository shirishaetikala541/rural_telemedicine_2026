import React, { useState } from 'react';
import axios from 'axios';

const SOSButton = ({ patientId, token }) => {
  const [loading, setLoading] = useState(false);
  const [sosStatus, setSosStatus] = useState(null); // 'success', 'error'

  const handleSOS = () => {
    if (window.confirm("Are you sure you want to trigger an Emergency SOS? This will alert nearby hospitals immediately.")) {
      triggerSOS();
    }
  };

  const triggerSOS = () => {
    setLoading(true);
    
    // Attempt to get geolocation
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          await sendSOSToServer(position.coords.latitude, position.coords.longitude);
        },
        async (error) => {
          console.error("Location error:", error);
          await sendSOSToServer(0, 0, "Location access denied. Please contact patient via phone immediately.");
        }
      );
    } else {
      sendSOSToServer(0, 0, "Geolocation not supported by browser.");
    }
  };

  const sendSOSToServer = async (lat, lng, errorNotes = "") => {
    try {
      const config = {
        headers: {
          Authorization: `Bearer ${token}`
        }
      };

      const payload = {
        location: { lat, lng },
        notes: errorNotes || "Emergency distress signal triggered from application."
      };
      
      if (patientId) {
        payload.patientId = patientId;
      }

      await axios.post('http://localhost:5000/api/sos', payload, config);
      
      setSosStatus('success');
      setTimeout(() => setSosStatus(null), 5000);
      
    } catch (err) {
      console.error(err);
      setSosStatus('error');
      setTimeout(() => setSosStatus(null), 5000);
      alert("SOS Request failed to send. Please dial emergency services directly.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ margin: '20px 0' }}>
      <button 
        onClick={handleSOS}
        disabled={loading}
        style={{
          background: 'linear-gradient(135deg, #EF4444 0%, #B91C1C 100%)',
          color: 'white',
          padding: '16px 32px',
          border: 'none',
          borderRadius: '30px',
          fontSize: '18px',
          fontWeight: 'bold',
          cursor: loading ? 'not-allowed' : 'pointer',
          boxShadow: '0 4px 15px rgba(239, 68, 68, 0.4)',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          transition: 'all 0.2s',
          width: '100%',
          justifyContent: 'center',
          animation: sosStatus === null ? 'pulse 2s infinite' : 'none'
        }}
        onMouseEnter={(e) => e.target.style.transform = 'scale(1.02)'}
        onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
      >
        <span style={{ fontSize: '24px' }}>🚨</span>
        {loading ? 'Transmitting SOS...' : 'EMERGENCY SOS'}
      </button>

      {sosStatus === 'success' && (
        <div style={{ marginTop: '10px', color: '#10B981', fontWeight: 'bold', textAlign: 'center', padding: '10px', background: '#D1FAE5', borderRadius: '8px' }}>
          ✓ SOS Alert Sent successfully! Help is being notified.
        </div>
      )}

      <style>{`
        @keyframes pulse {
          0% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7); }
          70% { box-shadow: 0 0 0 10px rgba(239, 68, 68, 0); }
          100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
        }
      `}</style>
    </div>
  );
};

export default SOSButton;
