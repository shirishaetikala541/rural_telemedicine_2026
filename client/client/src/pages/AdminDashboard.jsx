import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
  const [stats, setStats] = useState({ patients: 0, doctors: 0, appointments: 0, records: 0 });
  const [users, setUsers] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  
  const userInfo = JSON.parse(localStorage.getItem('userInfo'));
  const navigate = useNavigate();

  useEffect(() => {
    if (!userInfo || userInfo.role !== 'admin') {
      navigate('/login');
      return;
    }

    const fetchData = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
        const [statsRes, usersRes, appointmentsRes] = await Promise.all([
          axios.get('http://localhost:5000/api/admin/stats', config),
          axios.get('http://localhost:5000/api/admin/users', config),
          axios.get('http://localhost:5000/api/admin/appointments', config)
        ]);
        setStats(statsRes.data);
        setUsers(usersRes.data);
        setAppointments(appointmentsRes.data);
      } catch (err) {
        console.error('Error fetching admin data', err);
      }
    };
    fetchData();
  }, [userInfo, navigate]);

  const handleDeleteUser = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete user ${name} and all their related data?`)) {
      try {
        const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
        await axios.delete(`http://localhost:5000/api/admin/user/${id}`, config);
        setUsers(users.filter(u => u._id !== id));
        
        // Refresh stats
        const statsRes = await axios.get('http://localhost:5000/api/admin/stats', config);
        setStats(statsRes.data);
      } catch {
        alert('Failed to delete user');
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('userInfo');
    navigate('/login');
  };

  return (
    <div style={{ position: 'relative', overflow: 'hidden', padding: '2rem', maxWidth: '1200px', margin: '0 auto', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Animated Background Shapes */}
      <div className="admin-shape-1"></div>
      <div className="admin-shape-2"></div>

      <div className="animate-slide-up" style={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem', background: 'var(--surface)', padding: '1.5rem 2rem', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
        <div>
          <h1 className="animated-gradient-text" style={{ margin: '0 0 0.5rem 0', fontSize: '2rem', fontWeight: '800' }}>Admin Portal</h1>
          <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '1.1rem' }}>Platform Management & Analytics</p>
        </div>
        <button onClick={handleLogout} className="btn" style={{ background: 'var(--surface)', color: 'var(--accent)', border: '1px solid var(--border)', width: 'auto' }}>Logout</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
        <div className="animate-scale-in stagger-1"><StatCard title="Total Patients" value={stats.patients} color="var(--success)" /></div>
        <div className="animate-scale-in stagger-2"><StatCard title="Total Doctors" value={stats.doctors} color="var(--primary)" /></div>
        <div className="animate-scale-in stagger-3"><StatCard title="Total Appointments" value={stats.appointments} color="var(--warning)" /></div>
        <div className="animate-scale-in stagger-4"><StatCard title="Total Records" value={stats.records} color="#af52de" /></div>
      </div>

      <div className="glass-card animate-slide-up" style={{ flex: 1, padding: '2rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--text-main)', margin: '0 0 1.5rem 0' }}>User Management</h2>
        <div style={{ overflowX: 'auto', borderRadius: '12px', border: '1px solid var(--border)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', background: 'white' }}>
            <thead>
              <tr style={{ background: 'var(--surface)', borderBottom: '2px solid var(--border)' }}>
                <th style={{ padding: '1.2rem 1.5rem', color: 'var(--text-secondary)', fontWeight: '600', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>ID</th>
                <th style={{ padding: '1.2rem 1.5rem', color: 'var(--text-secondary)', fontWeight: '600', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Name</th>
                <th style={{ padding: '1.2rem 1.5rem', color: 'var(--text-secondary)', fontWeight: '600', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Email</th>
                <th style={{ padding: '1.2rem 1.5rem', color: 'var(--text-secondary)', fontWeight: '600', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Role</th>
                <th style={{ padding: '1.2rem 1.5rem', color: 'var(--text-secondary)', fontWeight: '600', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Joined</th>
                <th style={{ padding: '1.2rem 1.5rem', color: 'var(--text-secondary)', fontWeight: '600', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.5px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user, index) => (
                <tr key={user._id} className="animate-fade-in" style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.2s ease', animationDelay: `${index * 0.05}s` }}>
                  <td style={{ padding: '1.2rem 1.5rem', fontSize: '0.85rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{user._id.substring(user._id.length - 6)}</td>
                  <td style={{ padding: '1.2rem 1.5rem', fontWeight: '600', color: 'var(--text-main)' }}>{user.name}</td>
                  <td style={{ padding: '1.2rem 1.5rem' }}><a href={`mailto:${user.email}`} style={{ color: 'var(--primary)', textDecoration: 'none' }}>{user.email}</a></td>
                  <td style={{ padding: '1.2rem 1.5rem' }}>
                    <span style={{ 
                      padding: '0.4rem 0.8rem', 
                      borderRadius: '20px', 
                      fontSize: '0.8rem', 
                      fontWeight: '700',
                      background: user.role === 'doctor' ? 'var(--primary-light)' : user.role === 'admin' ? '#af52de' : 'rgba(52, 199, 89, 0.15)',
                      color: user.role === 'admin' ? 'white' : user.role === 'doctor' ? 'white' : 'var(--success)'
                    }}>
                      {user.role}
                    </span>
                  </td>
                  <td style={{ padding: '1.2rem 1.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>{new Date(user.createdAt).toLocaleDateString()}</td>
                  <td style={{ padding: '1.2rem 1.5rem', textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                      <button 
                        onClick={() => setSelectedUser(user)} 
                        className="btn" 
                        style={{ background: 'rgba(74, 144, 226, 0.1)', color: 'var(--primary)', border: '1px solid rgba(74, 144, 226, 0.2)', padding: '0.5rem 1rem', fontSize: '0.85rem', width: 'auto', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                      >
                        🔍 View
                      </button>
                      {user.role !== 'admin' && (
                        <button 
                          onClick={() => handleDeleteUser(user._id, user.name)} 
                          className="btn" 
                          style={{ background: 'rgba(255, 59, 48, 0.1)', color: 'var(--accent)', border: '1px solid rgba(255, 59, 48, 0.2)', padding: '0.5rem 1rem', fontSize: '0.85rem', width: 'auto', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                        >
                          🗑️ Delete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="glass-card animate-slide-up" style={{ flex: 1, padding: '2rem', marginTop: '2rem', marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--text-main)', margin: '0 0 1.5rem 0' }}>All Appointments</h2>
        <div style={{ overflowX: 'auto', borderRadius: '12px', border: '1px solid var(--border)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', background: 'white' }}>
            <thead>
              <tr style={{ background: 'var(--surface)', borderBottom: '2px solid var(--border)' }}>
                <th style={{ padding: '1.2rem 1.5rem', color: 'var(--text-secondary)', fontWeight: '600', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Date/Time</th>
                <th style={{ padding: '1.2rem 1.5rem', color: 'var(--text-secondary)', fontWeight: '600', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Patient</th>
                <th style={{ padding: '1.2rem 1.5rem', color: 'var(--text-secondary)', fontWeight: '600', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Doctor</th>
                <th style={{ padding: '1.2rem 1.5rem', color: 'var(--text-secondary)', fontWeight: '600', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((apt, index) => (
                <tr key={apt._id} className="animate-fade-in" style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.2s ease', animationDelay: `${index * 0.05}s` }}>
                  <td style={{ padding: '1.2rem 1.5rem', fontWeight: '500', color: 'var(--text-main)' }}>
                    {new Date(apt.date).toLocaleDateString()} at {apt.time}
                  </td>
                  <td style={{ padding: '1.2rem 1.5rem', color: 'var(--text-main)' }}>
                    {apt.patient?.name || 'Unknown Patient'}
                  </td>
                  <td style={{ padding: '1.2rem 1.5rem', color: 'var(--text-main)' }}>
                    Dr. {apt.doctor?.name || 'Unknown Doctor'}
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{apt.doctor?.speciality}</div>
                  </td>
                  <td style={{ padding: '1.2rem 1.5rem' }}>
                    <span style={{ 
                      padding: '0.4rem 0.8rem', 
                      borderRadius: '20px', 
                      fontSize: '0.85rem', 
                      fontWeight: '600',
                      background: apt.status === 'scheduled' ? 'rgba(52, 199, 89, 0.15)' : apt.status === 'completed' ? 'var(--primary-light)' : 'rgba(255, 59, 48, 0.15)',
                      color: apt.status === 'scheduled' ? 'var(--success)' : apt.status === 'completed' ? 'white' : 'var(--accent)'
                    }}>
                      {apt.status ? (apt.status.charAt(0).toUpperCase() + apt.status.slice(1)) : 'Unknown'}
                    </span>
                  </td>
                </tr>
              ))}
              {appointments.length === 0 && (
                <tr>
                  <td colSpan="4" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No appointments found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* User Details Modal */}
      {selectedUser && (
        <div className="animate-fade-in" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div className="animate-scale-in" style={{ background: 'var(--surface)', borderRadius: '16px', width: '100%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto', position: 'relative', boxShadow: '0 20px 40px rgba(0,0,0,0.2)' }}>
            
            {/* Modal Header */}
            <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(74, 144, 226, 0.05)' }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--text-main)' }}>{selectedUser.name}</h2>
                <span style={{ 
                  display: 'inline-block',
                  marginTop: '0.5rem',
                  padding: '0.3rem 0.8rem', 
                  borderRadius: '20px', 
                  fontSize: '0.75rem', 
                  fontWeight: '700',
                  background: selectedUser.role === 'doctor' ? 'var(--primary-light)' : selectedUser.role === 'admin' ? '#af52de' : 'rgba(52, 199, 89, 0.15)',
                  color: selectedUser.role === 'admin' ? 'white' : selectedUser.role === 'doctor' ? 'white' : 'var(--success)',
                  textTransform: 'uppercase'
                }}>
                  {selectedUser.role} Account
                </span>
              </div>
              <button 
                onClick={() => setSelectedUser(null)} 
                style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '36px', height: '36px', borderRadius: '50%', '&:hover': { background: 'var(--border)' } }}
              >
                ×
              </button>
            </div>

            {/* Modal Body */}
            <div style={{ padding: '2rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                
                {/* Common Fields */}
                <DetailItem label="Email ID" value={selectedUser.email} />
                <DetailItem label="Phone / Mobile" value={selectedUser.phone} />
                <DetailItem label="Joined Date" value={new Date(selectedUser.createdAt).toLocaleDateString()} />
                <DetailItem label="System ID" value={selectedUser._id} />

                {/* Patient Specific Fields */}
                {selectedUser.role === 'patient' && (
                  <>
                    <DetailItem label="Age" value={selectedUser.age ? `${selectedUser.age} years` : null} />
                    <DetailItem label="Gender" value={selectedUser.gender} />
                    <DetailItem label="Blood Group" value={selectedUser.bloodGroup} />
                    <DetailItem label="Address" value={selectedUser.address} />
                  </>
                )}

                {/* Doctor Specific Fields */}
                {selectedUser.role === 'doctor' && (
                  <>
                    <DetailItem label="Specialization" value={selectedUser.specialization} />
                    <DetailItem label="Experience" value={selectedUser.experience ? `${selectedUser.experience} years` : null} />
                    <DetailItem label="Qualifications" value={selectedUser.qualifications} />
                    <DetailItem label="Availability Status" value={selectedUser.isAvailable ? 'Available for Consultations' : 'Currently Unavailable'} />
                  </>
                )}

              </div>
            </div>

            {/* Modal Footer */}
            <div style={{ padding: '1.5rem 2rem', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'flex-end', background: 'var(--background)', borderBottomLeftRadius: '16px', borderBottomRightRadius: '16px' }}>
              <button 
                onClick={() => setSelectedUser(null)} 
                className="btn btn-secondary" 
                style={{ width: 'auto', padding: '0.6rem 2rem' }}
              >
                Close Details
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};

const DetailItem = ({ label, value }) => {
  if (value === undefined || value === null || value === '') return null;
  return (
    <div style={{ background: 'var(--background)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border)' }}>
      <div style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.3rem' }}>{label}</div>
      <div style={{ fontSize: '1rem', color: 'var(--text-main)', fontWeight: '500', wordBreak: 'break-word' }}>{value}</div>
    </div>
  );
};

const StatCard = ({ title, value, color }) => (
  <div className="glass-card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'white', borderTop: `4px solid ${color}`, boxShadow: '0 10px 30px rgba(0,0,0,0.04)' }}>
    <h3 style={{ margin: 0, color: 'var(--text-muted)', fontSize: '1.1rem', fontWeight: 500 }}>{title}</h3>
    <span style={{ fontSize: '3rem', fontWeight: 800, color: color, marginTop: '0.5rem', lineHeight: '1' }}>{value}</span>
  </div>
);

export default AdminDashboard;
