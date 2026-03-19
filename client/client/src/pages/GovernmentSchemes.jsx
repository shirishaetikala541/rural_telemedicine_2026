import React, { useState, useEffect } from 'react';
import axios from 'axios';

const GovernmentSchemes = () => {
  const [_schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // In a real app, these values would come from the Patient profile state/context
  const [profile, setProfile] = useState({ age: '', income: '', gender: 'All' });
  const [matched, setMatched] = useState([]);

  useEffect(() => {
    fetchSchemes();
  }, []);

  const fetchSchemes = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get('http://localhost:5000/api/schemes');
      setSchemes(data);
      setMatched(data); // initially show all
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const checkEligibility = async () => {
    setLoading(true);
    try {
      const reqPayload = {
        age: profile.age ? parseInt(profile.age) : null,
        income: profile.income ? parseInt(profile.income) : null,
        gender: profile.gender
      };
      const { data } = await axios.post('http://localhost:5000/api/schemes/recommend', reqPayload);
      setMatched(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '40px', maxWidth: '1200px', margin: '0 auto', fontFamily: 'Inter, sans-serif' }}>
      <h1 style={{ color: '#1F2937', marginBottom: '10px', fontSize: '32px' }}>Government Health Schemes</h1>
      <p style={{ color: '#6B7280', marginBottom: '30px' }}>Discover schemes like Ayushman Bharat tailored to your profile.</p>

      {/* Filter Section */}
      <div style={{ background: 'white', padding: '25px', borderRadius: '16px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', marginBottom: '40px', display: 'flex', gap: '20px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 200px' }}>
          <label style={{ display: 'block', marginBottom: '8px', color: '#4B5563', fontWeight: '600' }}>Patient Age</label>
          <input type="number" placeholder="e.g. 60" value={profile.age} onChange={(e) => setProfile({...profile, age: e.target.value})} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #D1D5DB' }} />
        </div>
        <div style={{ flex: '1 1 200px' }}>
          <label style={{ display: 'block', marginBottom: '8px', color: '#4B5563', fontWeight: '600' }}>Annual Income (₹)</label>
          <input type="number" placeholder="e.g. 100000" value={profile.income} onChange={(e) => setProfile({...profile, income: e.target.value})} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #D1D5DB' }} />
        </div>
        <div style={{ flex: '1 1 200px' }}>
          <label style={{ display: 'block', marginBottom: '8px', color: '#4B5563', fontWeight: '600' }}>Gender</label>
          <select value={profile.gender} onChange={(e) => setProfile({...profile, gender: e.target.value})} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #D1D5DB', background: 'white' }}>
            <option value="All">All / Prefer not to say</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>
        </div>
        <button onClick={checkEligibility} style={{ padding: '12px 30px', background: '#4F46E5', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', height: '43px', transition: '0.2s', boxShadow: '0 4px 6px rgba(79, 70, 229, 0.3)' }}>
          Check Eligibility
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '25px' }}>
        {matched.map((scheme) => (
          <div key={scheme._id} style={{ background: 'white', borderRadius: '16px', padding: '25px', boxShadow: '0 10px 30px rgba(0,0,0,0.08)', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
              <h3 style={{ fontSize: '20px', color: '#111827', margin: 0 }}>{scheme.name}</h3>
              <span style={{ background: '#E0E7FF', color: '#4F46E5', padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold' }}>Active</span>
            </div>
            <p style={{ color: '#4B5563', marginBottom: '20px', lineHeight: '1.5', flex: 1 }}>{scheme.description}</p>
            
            <div style={{ background: '#F9FAFB', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
              <strong style={{ display: 'block', color: '#1F2937', marginBottom: '8px' }}>Key Benefits:</strong>
              <p style={{ margin: 0, color: '#059669', fontSize: '14px', fontWeight: '500' }}>{scheme.benefits}</p>
            </div>

            <button style={{ width: '100%', padding: '12px', background: 'transparent', border: '2px solid #4F46E5', color: '#4F46E5', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', transition: '0.2s' }} onMouseEnter={(e) => { e.target.style.background = '#4F46E5'; e.target.style.color = 'white'; }} onMouseLeave={(e) => { e.target.style.background = 'transparent'; e.target.style.color = '#4F46E5'; }}>
              Apply Now / Learn More
            </button>
          </div>
        ))}

        {matched.length === 0 && !loading && (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', color: '#6B7280', background: 'white', borderRadius: '16px' }}>
            No schemes matched your profile criteria.
          </div>
        )}
      </div>
    </div>
  );
};

export default GovernmentSchemes;
