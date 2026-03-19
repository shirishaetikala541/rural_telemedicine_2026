import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const PrescriptionPrint = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPrescription = async () => {
      try {
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
        
        // Fetch the specific appointment with fully populated doctor/patient profiles
        const { data } = await axios.get(`http://localhost:5000/api/appointments/${id}`, config);
        
        if (!data || !data.prescription) {
          setError('Prescription not found');
          setLoading(false);
          return;
        }

        setAppointment(data);
        setLoading(false);

        // Wait a small moment for the DOM to render, then auto-print
        setTimeout(() => {
          window.print();
        }, 800);

      } catch (err) {
        console.error(err);
        setError('Error fetching prescription');
        setLoading(false);
      }
    };
    fetchPrescription();
  }, [id]);

  if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading Prescription...</div>;
  if (error) return <div style={{ padding: '2rem', textAlign: 'center', color: 'red' }}>{error} <br/> <button onClick={() => navigate(-1)} style={{ marginTop: '1rem', padding: '0.5rem 1rem' }}>Go Back</button></div>;
  if (!appointment) return null;

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem', fontFamily: 'Arial, sans-serif', background: '#fff', color: '#333' }}>
      
      {/* Print Controls (Hidden when printing via CSS) */}
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white; }
          @page { margin: 0.5cm; }
        }
      `}</style>

      <div className="no-print" style={{ marginBottom: '2rem', display: 'flex', gap: '1rem' }}>
        <button onClick={() => window.print()} style={{ padding: '0.5rem 1rem', background: '#4F46E5', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Print / Save PDF</button>
        <button onClick={() => navigate(-1)} style={{ padding: '0.5rem 1rem', background: '#eee', color: '#333', border: '1px solid #ccc', borderRadius: '4px', cursor: 'pointer' }}>Back to Dashboard</button>
      </div>

      <div style={{ border: '2px solid #2c3e50', padding: '2rem', borderRadius: '8px', position: 'relative' }}>
        
        {/* Header */}
        <div style={{ borderBottom: '2px solid #2c3e50', paddingBottom: '1rem', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 style={{ margin: 0, color: '#2c3e50', fontSize: '1.8rem' }}>Rural Telemedicine Network</h1>
            <p style={{ margin: '0.3rem 0 0 0', fontSize: '0.9rem', color: '#666' }}>Providing Healthcare to Every Corner</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <h2 style={{ margin: 0, fontSize: '1.2rem', color: '#34495e' }}>Dr. {appointment.doctor?.name || 'Unknown'}</h2>
            <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.9rem' }}>{appointment.doctor?.specialization}</p>
          </div>
        </div>

        {/* Patient Details */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem', background: '#f8f9fa', padding: '1rem', borderRadius: '4px' }}>
          <div>
            <p style={{ margin: '0 0 0.4rem 0' }}><strong>Patient Name:</strong> {appointment.patient?.name || 'Unknown'}</p>
            <p style={{ margin: '0' }}><strong>Age/Gender:</strong> {appointment.patient?.age || '--'} / {appointment.patient?.gender || '--'}</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ margin: '0 0 0.4rem 0' }}><strong>Date:</strong> {new Date(appointment.prescription?.prescribedAt || appointment.date).toLocaleDateString()}</p>
            <p style={{ margin: '0' }}><strong>Appt ID:</strong> {appointment._id.substring(18).toUpperCase()}</p>
          </div>
        </div>

        {/* Prescription Body Rx */}
        <div style={{ marginBottom: '1.5rem' }}>
          <h1 style={{ fontSize: '3rem', margin: '0 0 1rem 0', color: '#2c3e50', fontFamily: 'serif', fontStyle: 'italic', opacity: 0.8 }}>Rx</h1>
          
          {appointment.prescription?.symptoms && (
            <div style={{ marginBottom: '1rem' }}>
              <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '1rem', color: '#444' }}>Symptoms Presented:</h4>
              <p style={{ margin: 0, paddingLeft: '1rem', borderLeft: '3px solid #eee' }}>{appointment.prescription.symptoms}</p>
            </div>
          )}

          {appointment.prescription?.diagnosis && (
            <div style={{ marginBottom: '1.5rem' }}>
              <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '1rem', color: '#444' }}>Diagnosis:</h4>
              <p style={{ margin: 0, paddingLeft: '1rem', borderLeft: '3px solid #eee', fontWeight: 'bold' }}>{appointment.prescription.diagnosis}</p>
            </div>
          )}

          <div style={{ marginBottom: '1.5rem' }}>
            <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem', color: '#2c3e50', borderBottom: '1px solid #ccc', paddingBottom: '0.3rem' }}>Medicines Prescribed:</h4>
            <div style={{ padding: '1rem', background: '#fafafa', borderRadius: '4px', whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>
              {appointment.prescription?.medicines}
            </div>
          </div>

          {appointment.prescription?.notes && (
            <div style={{ marginBottom: '1rem' }}>
              <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '1rem', color: '#444' }}>Additional Notes / Advice:</h4>
              <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{appointment.prescription.notes}</p>
            </div>
          )}
        </div>

        {/* Footer Signature */}
        <div style={{ marginTop: '4rem', display: 'flex', justifyContent: 'flex-end' }}>
          <div style={{ textAlign: 'center', width: '200px' }}>
            <div style={{ borderBottom: '1px solid #333', marginBottom: '0.5rem' }}></div>
            <p style={{ margin: 0, fontSize: '0.9rem' }}>Signature<br/><strong>Dr. {appointment.doctor?.name}</strong></p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default PrescriptionPrint;
