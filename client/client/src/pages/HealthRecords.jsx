import React, { useState, useEffect } from 'react';
import axios from 'axios';

const HealthRecords = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  
  useEffect(() => {
    fetchRecords();
  }, []);

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.get('http://localhost:5000/api/records', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setRecords(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '40px', maxWidth: '1200px', margin: '0 auto', fontFamily: 'Inter, sans-serif' }}>
      <h1 style={{ color: '#1F2937', marginBottom: '10px', fontSize: '32px' }}>Digital Health Records</h1>
      <p style={{ color: '#6B7280', marginBottom: '30px' }}>Securely access your past consultations, prescriptions, and lab results.</p>
      
      {loading ? (
        <p>Loading records...</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
          {records.length > 0 ? records.map(record => (
            <div key={record._id} style={{ background: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                <span style={{ background: '#EEF2FF', color: '#4F46E5', padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold' }}>{record.type}</span>
                <span style={{ fontSize: '12px', color: '#9CA3AF' }}>{new Date(record.createdAt).toLocaleDateString()}</span>
              </div>
              <h3 style={{ margin: '0 0 10px 0', fontSize: '18px', color: '#1F2937' }}>{record.title}</h3>
              <p style={{ color: '#6B7280', fontSize: '14px', marginBottom: '15px' }}>{record.notes || 'No description provided.'}</p>
              
              <a href={`http://localhost:5000${record.fileUrl}`} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-block', padding: '8px 16px', background: '#F3F4F6', color: '#4F46E5', borderRadius: '6px', textDecoration: 'none', fontWeight: '600', fontSize: '14px', transition: '0.2s' }}>
                View Document
              </a>
            </div>
          )) : (
            <div style={{ gridColumn: '1 / -1', padding: '40px', textAlign: 'center', background: 'white', borderRadius: '12px', color: '#6B7280' }}>
              No health records found in your vault.
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default HealthRecords;
