import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const DoctorDashboard = () => {
  const [profile, setProfile] = useState({});
  const [availability, setAvailability] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [appointments, setAppointments] = useState([]);
  const [records, setRecords] = useState([]);
  const [error, setError] = useState('');
  
  // Slot Management
  const [availableSlots, setAvailableSlots] = useState([]);
  const [newSlotDate, setNewSlotDate] = useState('');
  const [newSlotTime, setNewSlotTime] = useState('');
  
  // Upload State
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadTitle, setUploadTitle] = useState('');
  
  // Prescription State
  const [showPrescriptionModal, setShowPrescriptionModal] = useState(false);
  const [activeAppointment, setActiveAppointment] = useState(null);
  const [prescriptionForm, setPrescriptionForm] = useState({
    symptoms: '',
    diagnosis: '',
    medicines: '',
    notes: ''
  });
  
  // Voice Input State
  const [activeVoiceField, setActiveVoiceField] = useState(null);
  const activeRecognitionRef = React.useRef(null);
  
  const userInfo = JSON.parse(localStorage.getItem('userInfo'));
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const config = {
          headers: { Authorization: `Bearer ${userInfo.token}` }
        };
        const [profRes, apptsRes, recordsRes] = await Promise.all([
          axios.get('http://localhost:5000/api/doctors/profile', config),
          axios.get('http://localhost:5000/api/appointments', config),
          axios.get('http://localhost:5000/api/records', config)
        ]);
        setProfile(profRes.data);
        setAvailability(profRes.data.isAvailable);
        setAvailableSlots(profRes.data.availableSlots || []);
        setFormData(profRes.data);
        setAppointments(apptsRes.data);
        setRecords(recordsRes.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchProfile();
  }, [userInfo.token]);

  const handleToggleAvailability = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
      const newAvail = !availability;
      await axios.put('http://localhost:5000/api/doctors/profile', { isAvailable: newAvail }, config);
      setAvailability(newAvail);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddSlot = async (e) => {
    e.preventDefault();
    if (!newSlotDate || !newSlotTime) return;
    
    // Convert 24h to 12h AM/PM for storage
    const timeParts = newSlotTime.split(':');
    let hours = parseInt(timeParts[0]);
    const minutes = timeParts[1];
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    const formattedTime = (hours < 10 ? '0' + hours : hours) + ':' + minutes + ampm;
    
    try {
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
      const { data } = await axios.post('http://localhost:5000/api/doctors/slots', { date: newSlotDate, time: formattedTime }, config);
      setAvailableSlots(data);
      setNewSlotDate('');
      setNewSlotTime('');
    } catch (err) {
      alert(err.response?.data?.message || 'Error adding slot');
    }
  };

  const handleRemoveSlot = async (slotId) => {
    try {
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
      const { data } = await axios.delete(`http://localhost:5000/api/doctors/slots/${slotId}`, config);
      setAvailableSlots(data);
    } catch (err) {
      alert(err.response?.data?.message || 'Error removing slot');
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
      const { data } = await axios.put('http://localhost:5000/api/doctors/profile', formData, config);
      setProfile(data);
      setIsEditing(false);
    } catch {
      setError('Failed to update profile');
    }
  };

  const handleConfirmAppointment = async (appointmentId) => {
    try {
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
      const { data } = await axios.put(`http://localhost:5000/api/appointments/${appointmentId}/confirm`, {}, config);
      setAppointments(appointments.map(appt => appt._id === appointmentId ? { ...appt, status: data.status, meetingLink: data.meetingLink } : appt));
      alert('Appointment confirmed! WhatsApp notification sent to patient.');
    } catch (err) {
      alert(err.response?.data?.message || 'Error confirming appointment');
    }
  };

  const handleDeleteAppointment = async (appointmentId) => {
    if (!window.confirm("Are you sure you want to cancel and delete this appointment?")) return;
    try {
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
      await axios.delete(`http://localhost:5000/api/appointments/${appointmentId}`, config);
      setAppointments(appointments.filter(appt => appt._id !== appointmentId));
    } catch {
      alert('Error deleting appointment');
    }
  };

  const handleClearHistory = async () => {
    if (!window.confirm("Are you sure you want to completely clear your entire appointment schedule? This cannot be undone.")) return;
    try {
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
      await axios.delete(`http://localhost:5000/api/appointments/clear/history`, config);
      setAppointments([]);
    } catch {
      alert('Error clearing appointment schedule');
    }
  };

  const handleUploadPrescription = async (e) => {
    e.preventDefault();
    if (!uploadFile || !uploadTitle || !selectedPatientId) return;

    const form = new FormData();
    form.append('document', uploadFile);
    form.append('title', uploadTitle);
    form.append('type', 'Prescription');
    form.append('patientId', selectedPatientId);

    try {
      const config = { headers: { 
        Authorization: `Bearer ${userInfo.token}`,
        'Content-Type': 'multipart/form-data'
      }};
      const { data } = await axios.post('http://localhost:5000/api/records', form, config);
      setRecords([...records, data]);
      setUploadFile(null);
      setUploadTitle('');
      setSelectedPatientId('');
      alert('Prescription sent to patient successfully!');
    } catch {
      alert('Error uploading prescription');
    }
  };

  const handleOpenPrescriptionModal = (appt) => {
    setActiveAppointment(appt);
    setPrescriptionForm({ symptoms: '', diagnosis: '', medicines: '', notes: '' });
    setShowPrescriptionModal(true);
  };

  const handleSavePrescription = async (e) => {
    e.preventDefault();
    try {
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
      const { data } = await axios.post(`http://localhost:5000/api/appointments/${activeAppointment._id}/prescription`, prescriptionForm, config);
      
      // Update local appointments list
      setAppointments(appointments.map(appt => appt._id === activeAppointment._id ? data : appt));
      
      setShowPrescriptionModal(false);
      setActiveAppointment(null);
      alert('Prescription saved successfully! The appointment is now marked as Completed.');
    } catch (err) {
      console.error("Prescription Save Error:", err);
      const detailedError = err.response?.data?.message || err.message || 'Unknown network error';
      alert(`Error saving prescription: ${detailedError}`);
    }
  };

  const startListening = async (field) => {
    if (activeVoiceField) {
      console.log("Speech already active. Stop current first.");
      if (activeRecognitionRef.current) {
         activeRecognitionRef.current.abort();
         activeRecognitionRef.current = null;
      }
      setActiveVoiceField(null);
      return;
    }

    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      alert("Microphone permission denied. Please allow it in the browser.");
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Browser does not support the Web Speech API. Use Chrome.");
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
      recognition.interimResults = true; // allow real-time dictation feedback
      recognition.continuous = true;     // allow longer dictation

      activeRecognitionRef.current = recognition;
      
      recognition.onstart = () => {
        setActiveVoiceField(field);
      };

      recognition.onresult = (event) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
           transcript += event.results[i][0].transcript;
        }
        
        // Append instead of replace, handling interim cleanly isn't perfectly easy, 
        // but for medical transcription, capturing everything and letting them edit is best.
        if (event.results[event.results.length - 1].isFinal) {
           setPrescriptionForm(prev => ({
             ...prev, 
             [field]: prev[field] ? prev[field] + ' ' + transcript.trim() : transcript.trim()
           }));
        }
      };

      recognition.onerror = (event) => {
        console.error("Speech Error:", event.error);
        if (event.error === 'not-allowed') {
           alert("Microphone access blocked.");
        }
        setActiveVoiceField(null);
      };

      recognition.onend = () => {
        setActiveVoiceField(null);
      };

      recognition.start();
    } catch (err) {
      console.error(err);
      setActiveVoiceField(null);
    }
  };

  const stopListening = () => {
     if (activeRecognitionRef.current) {
         activeRecognitionRef.current.stop();
         activeRecognitionRef.current = null;
     }
     setActiveVoiceField(null);
  };

  const handleLogout = () => {
    localStorage.removeItem('userInfo');
    try {
      navigate('/login');
    } catch {
      window.location.href = '/login';
    }
  };

  return (
    <div style={{ position: 'relative', overflow: 'hidden', padding: '2rem', maxWidth: '1200px', margin: '0 auto', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Animated Background Shapes */}
      <div className="doctor-shape-1"></div>
      <div className="doctor-shape-2"></div>

      <div className="animate-slide-up" style={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem', background: 'var(--surface)', padding: '1.5rem 2rem', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
        <div>
          <h1 className="animated-gradient-text" style={{ margin: '0 0 0.5rem 0', fontSize: '2rem', fontWeight: '800' }}>Doctor Portal</h1>
          <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '1.1rem' }}>Welcome, <span style={{ color: 'var(--primary)', fontWeight: '600' }}>Dr. {userInfo.name}</span></p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button onClick={() => { try { navigate('/appointments'); } catch { window.location.href = '/appointments'; } }} className="btn btn-primary" style={{ width: 'auto' }}>View Schedule</button>
          <button onClick={handleLogout} className="btn" style={{ background: 'var(--surface)', color: 'var(--accent)', border: '1px solid var(--border)', width: 'auto' }}>Logout</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) minmax(400px, 2fr)', gap: '2rem', flex: 1 }}>
        {/* Profile Management Section */}
        <div className="glass-card animate-scale-in stagger-1" style={{ alignSelf: 'start' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '0.5rem' }}>My Profile</h2>
          <hr style={{ margin: '1rem 0 1.5rem 0', borderColor: 'var(--border)' }} />
          
          <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--background)', padding: '1rem', borderRadius: '12px' }}>
            <span style={{ fontSize: '1.1rem' }}>Status: <strong style={{ color: availability ? 'var(--success)' : 'var(--text-muted)' }}>{availability ? 'Available' : 'Busy / Off-Duty'}</strong></span>
            <button 
              onClick={handleToggleAvailability} 
              className="btn" 
              style={{ width: 'auto', background: availability ? 'var(--accent)' : 'var(--success)', color: 'white', border: 'none' }}
            >
              {availability ? 'Set Unavailable' : 'Set Available'}
            </button>
          </div>

          {!isEditing ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.5rem', borderBottom: '1px dashed var(--border)' }}>
                <span style={{ color: 'var(--text-muted)' }}>Name</span>
                <span style={{ fontWeight: '600' }}>Dr. {profile.name}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.5rem', borderBottom: '1px dashed var(--border)' }}>
                <span style={{ color: 'var(--text-muted)' }}>Specialty</span>
                <span style={{ fontWeight: '500' }}>{profile.specialization}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.5rem', borderBottom: '1px dashed var(--border)' }}>
                <span style={{ color: 'var(--text-muted)' }}>Experience</span>
                <span style={{ fontWeight: '500' }}>{profile.experience} years</span>
              </div>
              <button onClick={() => setIsEditing(true)} className="btn btn-primary" style={{ marginTop: '1rem', padding: '0.8rem' }}>Edit Details</button>
            </div>
          ) : (
            <form onSubmit={handleUpdateProfile} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {error && <p style={{ color: 'var(--accent)', background: 'rgba(239, 68, 68, 0.1)', padding: '0.5rem', borderRadius: '8px', fontSize: '0.9rem' }}>{error}</p>}
              <div className="form-group">
                <label className="form-label" style={{ fontSize: '0.9rem' }}>Name</label>
                <input type="text" name="name" className="form-input" value={formData.name || ''} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label" style={{ fontSize: '0.9rem' }}>Specialization</label>
                <input type="text" name="specialization" className="form-input" value={formData.specialization || ''} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label" style={{ fontSize: '0.9rem' }}>Experience (Years)</label>
                <input type="number" name="experience" className="form-input" value={formData.experience || ''} onChange={handleChange} />
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                <button type="submit" className="btn btn-primary" style={{ padding: '0.8rem' }}>Save Changes</button>
                <button type="button" onClick={() => setIsEditing(false)} className="btn" style={{ background: 'var(--surface)', color: 'var(--text-main)', border: '1px solid var(--border)', padding: '0.8rem' }}>Cancel</button>
              </div>
            </form>
          )}

          {/* Manage Available Slots */}
          <div style={{ marginTop: '3rem' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '1rem', borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>Manage Available Slots</h3>
            
            <form onSubmit={handleAddSlot} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
              <input 
                type="date" 
                required 
                className="form-input" 
                value={newSlotDate} 
                onChange={(e) => setNewSlotDate(e.target.value)} 
                style={{ flex: 1, minWidth: '130px' }}
              />
              <input 
                type="time" 
                required 
                className="form-input" 
                value={newSlotTime} 
                onChange={(e) => setNewSlotTime(e.target.value)} 
                style={{ flex: 1, minWidth: '130px' }}
              />
              <button type="submit" className="btn btn-primary" style={{ padding: '0.8rem 1.5rem' }}>Add Slot</button>
            </form>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '250px', overflowY: 'auto' }}>
              {availableSlots && availableSlots.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No slots available. Patients won't be able to book you.</p>
              ) : (
                availableSlots.map(slot => (
                  <div key={slot._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'white', padding: '0.8rem 1rem', border: '1px solid var(--border)', borderRadius: '8px' }}>
                    <div>
                      <span style={{ fontWeight: '600', marginRight: '1rem' }}>📅 {new Date(slot.date).toLocaleDateString()}</span>
                      <span style={{ color: 'var(--primary)', fontWeight: '500' }}>⏰ {slot.time}</span>
                    </div>
                    <button 
                      onClick={() => handleRemoveSlot(slot._id)} 
                      style={{ background: 'rgba(255, 59, 48, 0.1)', color: 'var(--accent)', border: 'none', borderRadius: '4px', padding: '0.4rem 0.8rem', cursor: 'pointer', fontSize: '0.85rem' }}
                    >
                      Delete
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {/* Appointments Section */}
          <div className="glass-card animate-scale-in stagger-2" style={{ background: 'rgba(74, 144, 226, 0.05)', border: '1px solid rgba(74, 144, 226, 0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: '700' }}>Upcoming Appointments</h2>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button onClick={handleClearHistory} className="btn" style={{ padding: '0.5rem 1rem', width: 'auto', background: '#ffebee', color: '#c62828', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', border: '1px solid #ffcdd2' }}>🗑️ Clear History</button>
                  <button onClick={() => navigate('/appointments')} className="btn" style={{ padding: '0.5rem 1rem', width: 'auto', background: 'white', color: 'var(--primary)', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>View All ({appointments.length})</button>
              </div>
            </div>
            <hr style={{ margin: '1.5rem 0', borderColor: 'rgba(74, 144, 226, 0.2)' }} />
            
            {appointments.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', textAlign: 'center', margin: '2rem 0' }}>
                No appointments scheduled yet.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {appointments.slice(0, 3).map(appt => (
                  <div key={appt._id} style={{ padding: '1.5rem', border: '1px solid var(--border)', borderRadius: '16px', background: 'white', boxShadow: '0 4px 15px rgba(0,0,0,0.03)', position: 'relative' }}>
                    <button onClick={() => handleDeleteAppointment(appt._id)} style={{ position: 'absolute', top: '10px', right: '10px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem', color: '#ff5252' }} title="Cancel/Delete Appointment">×</button>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem', paddingRight: '1rem' }}>
                      <h4 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--text-main)' }}>Patient: {appt.patient?.name || 'Unknown'}</h4>
                      <span style={{ padding: '0.3rem 0.8rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold', background: 'var(--primary-light)', color: 'white' }}>
                        {appt.status}
                      </span>
                    </div>
                    <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.95rem', color: 'var(--text-muted)' }}>
                      📅 <strong>{new Date(appt.date).toLocaleDateString()}</strong> at <strong>{appt.timeSlot}</strong>
                    </p>
                    <p style={{ margin: '0', fontSize: '0.95rem', color: 'var(--text-muted)' }}>📝 <em>"{appt.reasonForVisit}"</em></p>
                    
                    {appt.status === 'Pending' && (
                      <button onClick={() => handleConfirmAppointment(appt._id)} className="btn" style={{ padding: '0.8rem', marginTop: '1.5rem', width: '100%', display: 'flex', justifyContent: 'center', gap: '0.5rem', background: 'var(--success)', color: 'white' }}>
                        <span>✅</span> Confirm Appointment & Send SMS
                      </button>
                    )}

                    {appt.meetingLink && appt.status === 'Scheduled' && (
                      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.5rem' }}>
                        <button onClick={() => navigate(`/room/${appt.meetingLink}`)} className="btn btn-primary" style={{ padding: '0.6rem', flex: 1, display: 'flex', justifyContent: 'center', gap: '0.5rem' }}>
                          <span>📹</span> Join Video Call
                        </button>
                        <button onClick={() => handleOpenPrescriptionModal(appt)} className="btn" style={{ padding: '0.6rem', flex: 1, display: 'flex', justifyContent: 'center', gap: '0.5rem', background: '#ecfdf5', color: '#059669', border: '1px solid #10b981' }}>
                          <span>✍️</span> Write Prescription
                        </button>
                      </div>
                    )}

                    {appt.status === 'Completed' && appt.prescription && (
                      <button onClick={() => window.open(`/prescription/${appt._id}`, '_blank')} className="btn" style={{ padding: '0.6rem', marginTop: '1.5rem', width: '100%', display: 'flex', justifyContent: 'center', gap: '0.5rem', background: '#f8f9fa', color: '#444', border: '1px solid #ccc' }}>
                        <span>📄</span> View Saved Prescription
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Issued Prescriptions & Records */}
          <div className="glass-card animate-scale-in stagger-3">
            <h2 style={{ fontSize: '1.5rem', fontWeight: '700', margin: 0 }}>Issue Prescription</h2>
            <hr style={{ margin: '1.5rem 0', borderColor: 'var(--border)' }} />
            
            <form onSubmit={handleUploadPrescription} style={{ background: 'var(--background)', padding: '1.5rem', borderRadius: '16px', marginBottom: '2rem', border: '1px dashed var(--border)' }}>
              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label className="form-label" style={{ fontSize: '0.9rem' }}>Select Patient</label>
                <select className="form-input" style={{ background: 'white' }} value={selectedPatientId} onChange={e => setSelectedPatientId(e.target.value)} required>
                  <option value="">-- Choose Patient --</option>
                  {[...new Map(appointments.filter(a => a.patient).map(a => [a.patient._id, a.patient])).values()].map(p => (
                    <option key={p._id} value={p._id}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label className="form-label" style={{ fontSize: '0.9rem' }}>Prescription Title</label>
                <input type="text" className="form-input" style={{ background: 'white' }} value={uploadTitle} onChange={e => setUploadTitle(e.target.value)} placeholder="e.g. Cough Syrup Rx" required />
              </div>
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label className="form-label" style={{ fontSize: '0.9rem' }}>Upload File (PDF/Image)</label>
                <input type="file" className="form-input" style={{ background: 'white', padding: '0.8rem' }} onChange={e => setUploadFile(e.target.files[0])} required />
              </div>
              <button type="submit" className="btn btn-primary" style={{ padding: '0.8rem', width: '100%' }}>Send Prescription</button>
            </form>

            <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', color: 'var(--text-main)' }}>Previously Sent Records ({records.length})</h3>
            <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
              {records.length === 0 ? <p style={{ color: 'var(--text-muted)' }}>No prescriptions sent yet.</p> : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                  {records.map(record => (
                    <div key={record._id} style={{ padding: '1rem 1.2rem', border: '1px solid var(--border)', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'white' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                        <h4 style={{ margin: 0, fontSize: '1rem', color: 'var(--text-main)' }}>{record.title}</h4>
                        <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>To: <span style={{ color: 'var(--primary)', fontWeight: '500' }}>{record.patient?.name}</span> • {new Date(record.createdAt).toLocaleDateString()}</p>
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <a href={`http://localhost:5000${record.fileUrl}`} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ padding: '0.4rem 1rem', fontSize: '0.9rem', width: 'auto', borderRadius: '8px' }}>
                          View
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Write Prescription Modal Overlay */}
      {showPrescriptionModal && activeAppointment && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div className="glass-card animate-slide-up" style={{ width: '100%', maxWidth: '600px', background: 'white', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 style={{ margin: 0, color: '#2c3e50' }}>Write Prescription</h2>
              <button 
                onClick={() => { setShowPrescriptionModal(false); setActiveAppointment(null); }} 
                style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#888' }}
              >
                &times;
              </button>
            </div>
            
            <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
              Patient: <strong>{activeAppointment.patient?.name}</strong><br/>
              Reason for Visit: <em>{activeAppointment.reasonForVisit}</em>
            </p>
            
            <form onSubmit={handleSavePrescription}>
              <div className="form-group">
                <label className="form-label" style={{ display: 'flex', alignItems: 'center' }}>
                  Symptoms Presented
                  <button 
                    type="button" 
                    onClick={() => activeVoiceField === 'symptoms' ? stopListening() : startListening('symptoms')} 
                    style={{ background: 'none', border: 'none', cursor: 'pointer', marginLeft: '0.5rem', color: activeVoiceField === 'symptoms' ? 'red' : 'var(--secondary)', fontSize: '1.2rem'}}
                    title="Dictate Symptoms"
                  >
                    {activeVoiceField === 'symptoms' ? '🛑' : '🎤'}
                  </button>
                </label>
                <textarea 
                  className="form-input" 
                  rows="2" 
                  value={prescriptionForm.symptoms} 
                  onChange={(e) => setPrescriptionForm({...prescriptionForm, symptoms: e.target.value})}
                  placeholder="e.g., Fever, cough for 3 days"
                ></textarea>
              </div>
              <div className="form-group">
                <label className="form-label" style={{ fontWeight: 'bold', display: 'flex', alignItems: 'center' }}>
                  Diagnosis <span style={{ color: 'red', marginLeft: '4px' }}>*</span>
                  <button 
                    type="button" 
                    onClick={() => activeVoiceField === 'diagnosis' ? stopListening() : startListening('diagnosis')} 
                    style={{ background: 'none', border: 'none', cursor: 'pointer', marginLeft: '0.5rem', color: activeVoiceField === 'diagnosis' ? 'red' : 'var(--secondary)', fontSize: '1.2rem'}}
                    title="Dictate Diagnosis"
                  >
                    {activeVoiceField === 'diagnosis' ? '🛑' : '🎤'}
                  </button>
                </label>
                <input 
                  type="text" 
                  required 
                  className="form-input" 
                  value={prescriptionForm.diagnosis} 
                  onChange={(e) => setPrescriptionForm({...prescriptionForm, diagnosis: e.target.value})} 
                  placeholder="e.g., Viral Pharyngitis"
                />
              </div>
              <div className="form-group">
                <label className="form-label" style={{ fontWeight: 'bold', display: 'flex', alignItems: 'center' }}>
                  Medicines Prescribed <span style={{ color: 'red', marginLeft: '4px' }}>*</span>
                  <button 
                    type="button" 
                    onClick={() => activeVoiceField === 'medicines' ? stopListening() : startListening('medicines')} 
                    style={{ background: 'none', border: 'none', cursor: 'pointer', marginLeft: '0.5rem', color: activeVoiceField === 'medicines' ? 'red' : 'var(--secondary)', fontSize: '1.2rem'}}
                    title="Dictate Medicines"
                  >
                    {activeVoiceField === 'medicines' ? '🛑' : '🎤'}
                  </button>
                </label>
                <textarea 
                  required 
                  className="form-input" 
                  rows="4" 
                  value={prescriptionForm.medicines} 
                  onChange={(e) => setPrescriptionForm({...prescriptionForm, medicines: e.target.value})}
                  placeholder="1. Paracetamol 500mg - 1 tab - 3 times a day after meals (3 days)&#10;2. Cetirizine 10mg - 1 tab - before sleep (3 days)"
                  style={{ fontFamily: 'monospace' }}
                ></textarea>
              </div>
              <div className="form-group">
                <label className="form-label" style={{ display: 'flex', alignItems: 'center' }}>
                  Additional Notes / Advice (Optional)
                  <button 
                    type="button" 
                    onClick={() => activeVoiceField === 'notes' ? stopListening() : startListening('notes')} 
                    style={{ background: 'none', border: 'none', cursor: 'pointer', marginLeft: '0.5rem', color: activeVoiceField === 'notes' ? 'red' : 'var(--secondary)', fontSize: '1.2rem'}}
                    title="Dictate Notes"
                  >
                    {activeVoiceField === 'notes' ? '🛑' : '🎤'}
                  </button>
                </label>
                <textarea 
                  className="form-input" 
                  rows="2" 
                  value={prescriptionForm.notes} 
                  onChange={(e) => setPrescriptionForm({...prescriptionForm, notes: e.target.value})}
                  placeholder="e.g., Drink plenty of warm fluids, rest nicely."
                ></textarea>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Save Prescription & Complete</button>
                <button type="button" onClick={() => { setShowPrescriptionModal(false); setActiveAppointment(null); }} className="btn" style={{ background: '#eee', color: '#333', border: '1px solid #ccc' }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default DoctorDashboard;
