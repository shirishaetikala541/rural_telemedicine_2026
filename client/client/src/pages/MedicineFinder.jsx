import React, { useState } from 'react';
import axios from 'axios';

const MedicineFinder = () => {
  const [query, setQuery] = useState('');
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(false);

  const searchMedicine = async () => {
    if (!query) return;
    setLoading(true);
    try {
      const { data } = await axios.get(`http://localhost:5000/api/medicines?query=${query}`);
      setMedicines(data);
    } catch (error) {
      console.error(error);
      alert('Error fetching medicines');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '40px', maxWidth: '1200px', margin: '0 auto', fontFamily: 'Inter, sans-serif' }}>
      <h1 style={{ color: '#1F2937', marginBottom: '20px', fontSize: '32px' }}>Medicine Availability Finder</h1>
      <p style={{ color: '#6B7280', marginBottom: '30px' }}>Search for medicines and find availability in nearby pharmacies.</p>
      
      <div style={{ display: 'flex', gap: '15px', marginBottom: '40px' }}>
        <input 
          type="text" 
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Enter medicine name or category (e.g. Paracetamol)"
          style={{ flex: 1, padding: '15px 20px', fontSize: '16px', borderRadius: '12px', border: '1px solid #D1D5DB', outline: 'none', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}
          onKeyPress={(e) => e.key === 'Enter' && searchMedicine()}
        />
        <button 
          onClick={searchMedicine}
          disabled={loading}
          style={{ padding: '15px 30px', background: '#4F46E5', color: 'white', border: 'none', borderRadius: '12px', fontSize: '16px', fontWeight: 'bold', cursor: loading ? 'not-allowed' : 'pointer', transition: '0.2s', boxShadow: '0 4px 10px rgba(79, 70, 229, 0.3)' }}
        >
          {loading ? 'Searching...' : 'Search'}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '25px' }}>
        {medicines.map((med) => (
          <div key={med._id} style={{ background: 'white', borderRadius: '16px', padding: '25px', boxShadow: '0 10px 30px rgba(0,0,0,0.08)', transition: 'transform 0.3s' }} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'} onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
            <h3 style={{ fontSize: '22px', color: '#111827', margin: '0 0 10px 0' }}>{med.name}</h3>
            <p style={{ color: '#4F46E5', fontWeight: '600', marginBottom: '15px' }}>Category: {med.category}</p>
            {med.alternatives && med.alternatives.length > 0 && (
              <p style={{ color: '#6B7280', fontSize: '14px', marginBottom: '20px' }}>
                <strong style={{ color: '#374151' }}>Alternatives:</strong> {med.alternatives.join(', ')}
              </p>
            )}
            
            <h4 style={{ fontSize: '16px', color: '#374151', borderBottom: '1px solid #E5E7EB', paddingBottom: '8px', marginBottom: '15px' }}>Available Pharmacies</h4>
            {med.pharmacies && med.pharmacies.length > 0 ? (
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {med.pharmacies.map((pharm, idx) => (
                  <li key={idx} style={{ padding: '10px', background: '#F9FAFB', borderRadius: '8px', marginBottom: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: '600', color: '#1F2937', fontSize: '15px' }}>🏥 {pharm.pharmacyName}</div>
                      <div style={{ fontSize: '13px', color: '#4F46E5', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <span>📍</span> <span style={{ fontWeight: '500' }}>Location:</span> {pharm.location?.address}
                      </div>
                    </div>
                    <div style={{ background: pharm.stock > 0 ? '#D1FAE5' : '#FEE2E2', color: pharm.stock > 0 ? '#059669' : '#DC2626', padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold' }}>
                      {pharm.stock > 0 ? `In Stock: ${pharm.stock}` : 'Out of Stock'}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p style={{ color: '#9CA3AF', fontStyle: 'italic', fontSize: '14px' }}>No pharmacies have reported stock.</p>
            )}
          </div>
        ))}

        {medicines.length === 0 && !loading && query && (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', color: '#6B7280', background: 'white', borderRadius: '16px', border: '1px dashed #D1D5DB' }}>
            No medicines found matching "{query}". Try checking alternatives.
          </div>
        )}
      </div>
    </div>
  );
};

export default MedicineFinder;
