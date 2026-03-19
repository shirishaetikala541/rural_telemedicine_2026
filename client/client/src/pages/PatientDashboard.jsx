import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import SOSButton from '../components/SOSButton';
import VoiceTextField from '../components/VoiceTextField';

const PatientDashboard = () => {
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [records, setRecords] = useState([]);
  const [profile, setProfile] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [doctorSlots, setDoctorSlots] = useState([]);
  const [bookingForm, setBookingForm] = useState({ date: '', timeSlot: '', reasonForVisit: '' });
  
  // Record Upload State
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadTitle, setUploadTitle] = useState('');
  // AI Checker State
  const [symptoms, setSymptoms] = useState('');
  const [aiResponse, setAiResponse] = useState(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);

  // Voice State
  const [isListening, setIsListening] = useState(false);
  const [speechLang, setSpeechLang] = useState('en-US');
  const [isInitializingSpeech, setIsInitializingSpeech] = useState(false);
  const activeRecognitionRef = React.useRef(null);

  const userInfo = JSON.parse(localStorage.getItem('userInfo'));
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
        const [docsRes, apptsRes, recordsRes, profRes] = await Promise.all([
          axios.get('http://localhost:5000/api/doctors', config),
          axios.get('http://localhost:5000/api/appointments', config),
          axios.get('http://localhost:5000/api/records', config),
          axios.get('http://localhost:5000/api/auth/profile', config)
        ]);
        setDoctors(docsRes.data);
        setAppointments(apptsRes.data);
        setRecords(recordsRes.data);
        setProfile(profRes.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchData();
  }, [userInfo.token]);

  const handleLogout = () => {
    localStorage.removeItem('userInfo');
    try {
      navigate('/login');
    } catch {
      window.location.href = '/login';
    }
  };

  const handleBookClick = async (doctor) => {
    setSelectedDoctor(doctor);
    setBookingForm({ date: '', timeSlot: '', reasonForVisit: '' });
    try {
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
      const { data } = await axios.get(`http://localhost:5000/api/doctors/${doctor._id}/slots`, config);
      setDoctorSlots(data);
    } catch (err) {
      console.error(err);
      setDoctorSlots([]); // fallback
    }
  };

  const handleBookSubmit = async (e) => {
    e.preventDefault();
    try {
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
      const { data } = await axios.post('http://localhost:5000/api/appointments', {
        doctorId: selectedDoctor._id,
        ...bookingForm
      }, config);
      
      setAppointments([...appointments, { ...data, doctor: selectedDoctor }]);
      setSelectedDoctor(null);
      setBookingForm({ date: '', timeSlot: '', reasonForVisit: '' });
      alert('Appointment booked successfully! You will receive an SMS confirmation shortly.');
    } catch (err) {
      alert(err.response?.data?.message || 'Error booking appointment');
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
    if (!window.confirm("Are you sure you want to completely clear your entire appointment history? This cannot be undone.")) return;
    try {
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
      await axios.delete(`http://localhost:5000/api/appointments/clear/history`, config);
      setAppointments([]);
    } catch {
      alert('Error clearing appointment history');
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!uploadFile || !uploadTitle) return;

    const formData = new FormData();
    formData.append('document', uploadFile);
    formData.append('title', uploadTitle);
    formData.append('type', 'Report');

    try {
      const config = { headers: { 
        Authorization: `Bearer ${userInfo.token}`,
        'Content-Type': 'multipart/form-data'
      }};
      const { data } = await axios.post('http://localhost:5000/api/records', formData, config);
      setRecords([...records, data]);
      setUploadFile(null);
      setUploadTitle('');
      alert('Report uploaded successfully!');
    } catch {
      alert('Error uploading record');
    }
  };

  const handleAiCheck = async (e) => {
    e.preventDefault();
    if (!symptoms) return;
    setIsAiLoading(true);
    setAiResponse(null);
    try {
      const { data } = await axios.post('http://localhost:5000/api/ai/check', { symptoms });
      setAiResponse(data);
    } catch {
      alert('Error fetching AI diagnosis');
    }
    setIsAiLoading(false);
  };

  const startListening = async () => {
    if (isListening) {
      activeRecognitionRef.current?.stop();
      return;
    }

    if (isInitializingSpeech) return;
    setIsInitializingSpeech(true);

    if (activeRecognitionRef.current) {
        activeRecognitionRef.current.abort();
        activeRecognitionRef.current = null;
    }

    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      alert("Microphone permission denied or no microphone found. Please allow access in your browser.");
      setIsInitializingSpeech(false);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Your browser does not support the Web Speech API. Please try Chrome.");
      setIsInitializingSpeech(false);
      return;
    }
    
    try {
      const recognition = new SpeechRecognition();
      recognition.lang = speechLang;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      
      activeRecognitionRef.current = recognition;

      recognition.onstart = () => {
        setIsListening(true);
        setIsInitializingSpeech(false);
      };

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setBookingForm(prev => ({ ...prev, reasonForVisit: prev.reasonForVisit + (prev.reasonForVisit ? ' ' : '') + transcript }));
      };

      recognition.onspeechend = () => {
        recognition.stop();
        setIsListening(false);
        setIsInitializingSpeech(false);
        activeRecognitionRef.current = null;
      };

      recognition.onerror = (event) => {
        console.error('Speech recognition error', event.error);
        if (event.error === 'not-allowed') {
           alert("Microphone access was denied. Please allow microphone permissions in your browser settings.");
        }
        setIsListening(false);
        setIsInitializingSpeech(false);
        activeRecognitionRef.current = null;
      };

      recognition.start();
    } catch (err) {
      alert(`Error starting microphone: ${err.message}`);
      setIsInitializingSpeech(false);
    }
  };

  const filteredDoctors = doctors.filter(doc => 
    (doc.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) || 
    (doc.specialization?.toLowerCase() || '').includes(searchTerm.toLowerCase())
  );

  return (
    <div style={{ position: 'relative', overflow: 'hidden', padding: '2rem', maxWidth: '1200px', margin: '0 auto', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Animated Background Shapes */}
      <div className="patient-shape-1"></div>
      <div className="patient-shape-2"></div>

      <div className="animate-slide-up" style={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem', background: 'var(--surface)', padding: '1.5rem 2rem', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
        <div>
          <h1 className="animated-gradient-text" style={{ margin: '0 0 0.5rem 0', fontSize: '2rem', fontWeight: '800' }}>Patient Portal</h1>
          <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '1.1rem' }}>Welcome back, <span style={{ color: 'var(--primary)', fontWeight: '600' }}>{userInfo?.name}</span></p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button onClick={() => { try { navigate('/appointments'); } catch { window.location.href = '/appointments'; } }} className="btn btn-primary" style={{ width: 'auto' }}>Manage Appointments</button>
          <button onClick={handleLogout} className="btn" style={{ background: 'var(--surface)', color: 'var(--accent)', border: '1px solid var(--border)', width: 'auto' }}>Logout</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) minmax(400px, 2fr)', gap: '2rem', flex: 1 }}>

        <div className="glass-card animate-scale-in stagger-1" style={{ alignSelf: 'start' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '0.5rem' }}>My Profile</h2>
          <hr style={{ margin: '1rem 0 1.5rem 0', borderColor: 'var(--border)' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.5rem', borderBottom: '1px dashed var(--border)' }}>
              <span style={{ color: 'var(--text-muted)' }}>Name</span>
              <span style={{ fontWeight: '600' }}>{profile.name}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.5rem', borderBottom: '1px dashed var(--border)' }}>
              <span style={{ color: 'var(--text-muted)' }}>Email</span>
              <span style={{ fontWeight: '500' }}>{profile.email}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.5rem', borderBottom: '1px dashed var(--border)' }}>
              <span style={{ color: 'var(--text-muted)' }}>Age / Gender</span>
              <span style={{ fontWeight: '500' }}>{profile.age || '--'} / {profile.gender || '--'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.5rem', borderBottom: '1px dashed var(--border)' }}>
              <span style={{ color: 'var(--text-muted)' }}>Location</span>
              <span style={{ fontWeight: '500', textAlign: 'right', maxWidth: '150px' }}>{profile.address || '--'}</span>
            </div>
          </div>

          <SOSButton patientId={userInfo?._id} token={userInfo?.token} />
          
          <div style={{ marginTop: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
             <button onClick={() => navigate('/health-records')} className="btn" style={{ background: '#EEF2FF', color: '#4F46E5', width: '100%', padding: '1rem', fontWeight: 'bold' }}>📄 View Digital Health Records</button>
             <button onClick={() => navigate('/medicine-finder')} className="btn" style={{ background: '#ECFDF5', color: '#059669', width: '100%', padding: '1rem', fontWeight: 'bold' }}>💊 Find Medicines</button>
             <button onClick={() => navigate('/schemes')} className="btn" style={{ background: '#FEF3C7', color: '#D97706', width: '100%', padding: '1rem', fontWeight: 'bold' }}>🏛️ View Health Schemes</button>
          </div>
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Upcoming Appointments (if any) */}
          {appointments.length > 0 && (
            <div className="glass-card animate-scale-in stagger-2" style={{ background: 'rgba(74, 144, 226, 0.05)', border: '1px solid rgba(74, 144, 226, 0.2)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: '700' }}>Recent Appointments</h2>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button onClick={handleClearHistory} className="btn" style={{ padding: '0.5rem 1rem', width: 'auto', background: '#ffebee', color: '#c62828', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', border: '1px solid #ffcdd2' }}>🗑️ Clear History</button>
                    <button onClick={() => navigate('/appointments')} className="btn" style={{ padding: '0.5rem 1rem', width: 'auto', background: 'white', color: 'var(--primary)', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>View All</button>
                </div>
              </div>
              <hr style={{ margin: '1.5rem 0', borderColor: 'rgba(74, 144, 226, 0.2)' }} />
              <div style={{ display: 'flex', gap: '1rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
                {appointments.slice(0, 3).map(appt => (
                  <div key={appt._id} style={{ minWidth: '300px', background: 'white', padding: '1.5rem', borderRadius: '16px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', border: '1px solid var(--border)', position: 'relative' }}>
                    <button onClick={() => handleDeleteAppointment(appt._id)} style={{ position: 'absolute', top: '10px', right: '10px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem', color: '#ff5252' }} title="Cancel/Delete Appointment">×</button>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem', paddingRight: '1rem' }}>
                      <h4 style={{ margin: 0, color: 'var(--text-main)', fontSize: '1.1rem' }}>Dr. {appt.doctor?.name || 'Unknown'}</h4>
                      <span style={{ background: 'var(--primary-light)', color: 'white', padding: '0.2rem 0.6rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold' }}>{appt.status}</span>
                    </div>
                    <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.95rem', color: 'var(--text-muted)' }}>📅 {new Date(appt.date).toLocaleDateString()}</p>
                    <p style={{ margin: '0 0 1.5rem 0', fontSize: '0.95rem', color: 'var(--text-muted)' }}>⏰ {appt.timeSlot}</p>
                    {appt.meetingLink && appt.status !== 'Completed' && (
                      <button onClick={() => navigate(`/room/${appt.meetingLink}`)} className="btn btn-primary" style={{ padding: '0.6rem', width: '100%', display: 'flex', justifyContent: 'center', gap: '0.5rem' }}>
                        <span>📹</span> Join Video Call
                      </button>
                    )}
                    
                    {appt.prescription && (
                      <button onClick={() => window.open(`/prescription/${appt._id}`, '_blank')} className="btn" style={{ background: '#ecfdf5', color: '#059669', border: '1px solid #a7f3d0', padding: '0.6rem', marginTop: '0.5rem', width: '100%', display: 'flex', justifyContent: 'center', gap: '0.5rem' }}>
                        <span>📄</span> Download Prescription
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Medical Records & Find Doctor Wrapper */}
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr)', gap: '2rem' }}>
            
            <div className="glass-card animate-scale-in stagger-3">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: '700' }}>Find a Specialist</h2>
                <button onClick={() => setShowAiModal(true)} className="btn" style={{ width: 'auto', padding: '0.6rem 1.2rem', background: 'linear-gradient(135deg, #FF9A9E 0%, #FECFEF 100%)', color: '#B32057', display: 'flex', alignItems: 'center', gap: '0.5rem', boxShadow: 'none' }}>
                  <span>✨</span> Symptom AI Check
                </button>
              </div>
              <hr style={{ margin: '0 0 1.5rem 0', borderColor: 'var(--border)' }} />
              
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="Search by doctor name or specialization..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{ padding: '1rem 1.2rem', borderRadius: '16px' }}
                />
              </div>

              {filteredDoctors.length === 0 ? (
                <div style={{ padding: '2rem', textAlign: 'center', background: 'var(--background)', borderRadius: '16px' }}>
                  <p style={{ color: 'var(--text-muted)', margin: 0 }}>No doctors found matching your criteria.</p>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
                  {filteredDoctors.map(doc => (
                    <div key={doc._id} style={{ 
                      padding: '1.5rem', 
                      border: '1px solid var(--border)', 
                      borderRadius: '16px',
                      background: 'white',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between'
                    }}>
                      <div>
                        <h3 style={{ margin: '0 0 0.3rem 0', color: 'var(--text-main)', fontSize: '1.1rem' }}>Dr. {doc.name}</h3>
                        <p style={{ margin: '0 0 0.2rem 0', color: 'var(--primary)', fontWeight: '600', fontSize: '0.9rem' }}>{doc.specialization}</p>
                        <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>{doc.experience} Years Exp.</p>
                      </div>
                      <button onClick={() => handleBookClick(doc)} className="btn btn-primary" style={{ padding: '0.5rem 1rem', width: 'auto', borderRadius: '10px' }}>Book</button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="glass-card animate-scale-in stagger-4">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: '700' }}>My Medical Records</h2>
              </div>
              <hr style={{ margin: '0 0 1.5rem 0', borderColor: 'var(--border)' }} />
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                {/* Upload Form */}
                <form onSubmit={handleUploadSubmit} style={{ background: 'var(--background)', padding: '1.5rem', borderRadius: '16px', border: '1px dashed var(--border)' }}>
                  <h4 style={{ margin: '0 0 1rem 0', fontSize: '1.1rem' }}>Upload New Report</h4>
                  <div className="form-group">
                    <label className="form-label">Document Title</label>
                    <input type="text" className="form-input" value={uploadTitle} onChange={e => setUploadTitle(e.target.value)} required placeholder="e.g. Blood Test Results" />
                  </div>
                  <div className="form-group" style={{ marginBottom: '1rem' }}>
                    <label className="form-label">Select File</label>
                    <input type="file" className="form-input" style={{ background: 'white' }} onChange={e => setUploadFile(e.target.files[0])} required />
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ padding: '0.6rem', width: '100%' }}>Upload Document</button>
                </form>

                {/* Records List */}
                <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                  {records.length === 0 ? <p style={{ color: 'var(--text-muted)' }}>No records uploaded.</p> : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      {records.map(record => (
                        <div key={record._id} style={{ padding: '1.2rem', border: '1px solid var(--border)', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'white' }}>
                          <div>
                            <h4 style={{ margin: '0 0 0.3rem 0', fontSize: '1.1rem' }}>{record.title}</h4>
                            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>{record.type} • {new Date(record.createdAt).toLocaleDateString()}</p>
                            {record.doctor && <p style={{ margin: '0.3rem 0 0 0', fontSize: '0.85rem', color: 'var(--primary)', fontWeight: '500' }}>From: Dr. {record.doctor.name}</p>}
                          </div>
                          <a href={`http://localhost:5000${record.fileUrl}`} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ padding: '0.5rem 1rem', width: 'auto', borderRadius: '8px', fontSize: '0.9rem' }}>
                            View
                          </a>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Booking Modal Overlay */}
      {selectedDoctor && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div className="glass-card animate-slide-up" style={{ width: '100%', maxWidth: '500px', background: 'white' }}>
            <h2>Book Appointment</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>with Dr. {selectedDoctor.name} ({selectedDoctor.specialization})</p>
            
            <form onSubmit={handleBookSubmit}>
              <div className="form-group">
                <label className="form-label">Date</label>
                <input 
                  type="date" 
                  required 
                  className="form-input" 
                  value={bookingForm.date} 
                  onChange={(e) => setBookingForm({...bookingForm, date: e.target.value, timeSlot: ''})} 
                />
              </div>
              <div className="form-group">
                <label className="form-label">Time Slot</label>
                <select 
                  required 
                  className="form-input" 
                  value={bookingForm.timeSlot} 
                  onChange={(e) => setBookingForm({...bookingForm, timeSlot: e.target.value})}
                  disabled={!bookingForm.date}
                >
                  <option value="">Select Time</option>
                  {doctorSlots.filter(s => s.date === bookingForm.date).length > 0 ? (
                    doctorSlots
                      .filter(s => s.date === bookingForm.date)
                      .map((slot, idx) => (
                        <option key={idx} value={slot.time}>{slot.time}</option>
                      ))
                  ) : (
                    bookingForm.date && <option value="" disabled>No slots available</option>
                  )}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">
                  Reason for Visit 
                  <button 
                    type="button" 
                    onClick={startListening} 
                    style={{ background: 'none', border: 'none', cursor: 'pointer', marginLeft: '0.5rem', color: isListening ? 'red' : 'var(--primary)', fontSize: '1.2rem'}}
                    title="Speak instead of typing"
                  >
                    {isListening ? '🎙️ (Listening...)' : '🎤'}
                  </button>
                  <select 
                    value={speechLang} 
                    onChange={e => setSpeechLang(e.target.value)}
                    style={{ marginLeft: '1rem', padding: '0.2rem', borderRadius: '4px', border: '1px solid var(--border)' }}
                  >
                    <option value="en-US">English</option>
                    <option value="hi-IN">Hindi</option>
                    <option value="te-IN">Telugu</option>
                  </select>
                </label>
                <textarea required className="form-input" rows="3" value={bookingForm.reasonForVisit} onChange={(e) => setBookingForm({...bookingForm, reasonForVisit: e.target.value})}></textarea>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                <button type="submit" className="btn btn-primary">Confirm Booking</button>
                <button type="button" onClick={() => setSelectedDoctor(null)} className="btn" style={{ background: 'var(--text-muted)', color: 'white' }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* AI Symptom Checker Modal */}
      {showAiModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div className="glass-card animate-slide-up" style={{ width: '100%', maxWidth: '500px', background: 'white' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 style={{ color: 'var(--primary)', margin: 0 }}>✨ AI Symptom Checker</h2>
              <button onClick={() => {setShowAiModal(false); setAiResponse(null); setSymptoms('');}} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}>&times;</button>
            </div>
            <p style={{ color: 'var(--text-muted)' }}>Describe how you are feeling, and our AI will suggest the right specialist for you.</p>
            
            <form onSubmit={handleAiCheck}>
              <VoiceTextField 
                label="Describe your symptoms"
                name="symptoms"
                value={symptoms}
                onChange={e => setSymptoms(e.target.value)}
                placeholder="e.g. I have a severe headache and blurry vision..."
                multiline={true}
                rows={4}
                required={true}
              />
              <button type="submit" className="btn btn-primary" disabled={isAiLoading}>
                {isAiLoading ? 'Analyzing...' : 'Analyze Symptoms'}
              </button>
            </form>

            {aiResponse && (
              <div style={{ marginTop: '1.5rem', padding: '1.5rem', background: 'rgba(90, 200, 250, 0.1)', borderRadius: '12px', border: '1px solid var(--primary-light)' }}>
                <h4 style={{ margin: '0 0 0.5rem 0' }}>Analysis Complete</h4>
                <p><strong>Possible Condition:</strong> {aiResponse.disease}</p>
                <p><strong>Recommended Specialist:</strong> <span style={{ color: 'var(--primary)', fontWeight: 'bold' }}>{aiResponse.specialization}</span></p>
                <p style={{ margin: '0.5rem 0 1rem 0', fontSize: '0.9rem', color: 'var(--text-muted)' }}>{aiResponse.advice}</p>
                
                <button 
                  onClick={() => {
                    setSearchTerm(aiResponse.specialization);
                    setShowAiModal(false);
                    setSymptoms('');
                    setAiResponse(null);
                  }} 
                  className="btn" 
                  style={{ background: 'var(--primary)', color: 'white', padding: '0.5rem', width: '100%' }}
                >
                  Find a {aiResponse.specialization}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientDashboard;
