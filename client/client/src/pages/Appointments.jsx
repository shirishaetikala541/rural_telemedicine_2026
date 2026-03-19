import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Appointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [bookingForm, setBookingForm] = useState({ date: '', timeSlot: '', reasonForVisit: '', doctorId: '' });
  const [isBooking, setIsBooking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speechLang, setSpeechLang] = useState('en-US');
  const [queueTime, setQueueTime] = useState(null);
  const [isInitializingSpeech, setIsInitializingSpeech] = useState(false);
  const activeRecognitionRef = React.useRef(null);
  
  const userInfo = JSON.parse(localStorage.getItem('userInfo'));
  const navigate = useNavigate();

  useEffect(() => {
    if (!userInfo) {
      navigate('/login');
      return;
    }

    const fetchData = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
        // Fetch appointments for both doctors and patients
        const apptsRes = await axios.get('http://localhost:5000/api/appointments', config);
        setAppointments(apptsRes.data);

        // If patient, fetch doctors for the booking form
        if (userInfo.role === 'patient') {
          const docsRes = await axios.get('http://localhost:5000/api/doctors', config);
          setDoctors(docsRes.data);
        }
      } catch (err) {
        console.error('Error fetching data for appointments page', err);
      }
    };
    fetchData();
  }, [userInfo, navigate]);

  const handleBookSubmit = async (e) => {
    e.preventDefault();
    if (!bookingForm.doctorId) {
      alert('Please select a doctor');
      return;
    }

    try {
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
      const { data } = await axios.post('http://localhost:5000/api/appointments', bookingForm, config);
      
      // Find the doctor object to display names locally without refreshing
      const selectedDoctor = doctors.find(d => d._id === bookingForm.doctorId);
      setAppointments([...appointments, { ...data, doctor: selectedDoctor }]);
      
      setBookingForm({ date: '', timeSlot: '', reasonForVisit: '', doctorId: '' });
      setIsBooking(false);
      alert('Appointment booked successfully! Your doctor will confirm it shortly.');
    } catch (err) {
      alert(err.response?.data?.message || 'Error booking appointment');
    }
  };

  const handleConfirm = async (appointmentId) => {
    try {
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
      const { data } = await axios.put(`http://localhost:5000/api/appointments/${appointmentId}/confirm`, {}, config);
      
      setAppointments(appointments.map(appt => appt._id === appointmentId ? { ...appt, status: data.status, meetingLink: data.meetingLink } : appt));
      alert('Appointment confirmed! WhatsApp notification sent to patient.');
    } catch (err) {
      alert(err.response?.data?.message || 'Error confirming appointment');
    }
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

  const selectedDoctorForBooking = doctors.find(d => d._id === bookingForm.doctorId);
  const availableSlotsForDate = selectedDoctorForBooking?.availableSlots?.filter(s => s.date === bookingForm.date) || [];

  return (
    <div style={{ position: 'relative', overflow: 'hidden', padding: '2rem', maxWidth: '1200px', margin: '0 auto', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Animated Background Shapes */}
      <div className="appt-shape-1"></div>
      <div className="appt-shape-2"></div>

      <div className="animate-slide-up" style={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem', background: 'var(--surface)', padding: '1.5rem 2rem', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
        <div>
          <h1 style={{ color: 'var(--primary)', margin: 0, fontSize: '2rem', fontWeight: '800' }}>Appointments</h1>
          <p style={{ color: 'var(--text-muted)', margin: '0.5rem 0 0 0', fontSize: '1.1rem' }}>Manage your schedule and bookings</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button onClick={() => { try { navigate('/dashboard'); } catch { window.location.href = '/dashboard'; } }} className="btn" style={{ background: 'var(--surface)', color: 'var(--text-main)', border: '1px solid var(--border)', width: 'auto' }}>Back to Dashboard</button>
          {userInfo && userInfo.role === 'patient' && (
            <button onClick={() => setIsBooking(!isBooking)} className="btn btn-primary" style={{ width: 'auto' }}>
              {isBooking ? 'Cancel Booking' : 'Book New Appointment'}
            </button>
          )}
        </div>
      </div>

      {isBooking && userInfo?.role === 'patient' && (
        <div className="glass-card animate-scale-in stagger-1" style={{ marginBottom: '2rem', background: 'rgba(74, 144, 226, 0.05)', border: '1px solid rgba(74, 144, 226, 0.2)' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--text-main)', margin: 0 }}>Book a New Appointment</h2>
          <hr style={{ margin: '1.5rem 0', borderColor: 'rgba(74, 144, 226, 0.2)' }} />
          <form onSubmit={handleBookSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
              <div className="form-group">
                <label className="form-label" style={{ fontSize: '0.9rem' }}>Select Doctor</label>
                <select 
                  className="form-input" 
                  style={{ background: 'white', padding: '1rem', borderRadius: '12px' }}
                  value={bookingForm.doctorId} 
                  onChange={async (e) => {
                    const docId = e.target.value;
                    setBookingForm({...bookingForm, doctorId: docId});
                    if (docId) {
                      try {
                        const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
                        const { data } = await axios.get(`http://localhost:5000/api/appointments/queue-time/${docId}`, config);
                        setQueueTime(data.estimatedWaitMinutes);
                      } catch { setQueueTime(null); }
                    } else {
                      setQueueTime(null);
                    }
                  }}
                  required
                >
                  <option value="">-- Choose a Doctor --</option>
                  {doctors.map(doc => (
                    <option key={doc._id} value={doc._id}>Dr. {doc.name} ({doc.specialization})</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" style={{ fontSize: '0.9rem' }}>Date</label>
                <input 
                  type="date" 
                  className="form-input" 
                  style={{ background: 'white', padding: '1rem', borderRadius: '12px' }}
                  value={bookingForm.date} 
                  onChange={(e) => setBookingForm({...bookingForm, date: e.target.value})} 
                  required 
                />
              </div>
              <div className="form-group">
                <label className="form-label" style={{ fontSize: '0.9rem' }}>Time Slot</label>
                <select 
                  className="form-input" 
                  style={{ background: 'white', padding: '1rem', borderRadius: '12px' }}
                  value={bookingForm.timeSlot} 
                  onChange={(e) => setBookingForm({...bookingForm, timeSlot: e.target.value})}
                  required
                  disabled={!bookingForm.doctorId || !bookingForm.date}
                >
                  <option value="">{(!bookingForm.doctorId || !bookingForm.date) ? "Select Doctor & Date First" : "Select Time"}</option>
                  {availableSlotsForDate.length > 0 ? (
                    availableSlotsForDate.map(slot => (
                      <option key={slot._id || slot.time} value={slot.time}>{slot.time}</option>
                    ))
                  ) : (
                    bookingForm.doctorId && bookingForm.date && (
                      <option value="" disabled>No slots available on this date</option>
                    )
                  )}
                </select>
              </div>
              
              {queueTime !== null && (
                <div style={{ gridColumn: '1 / -1', background: '#FEF3C7', padding: '1rem', borderRadius: '12px', color: '#D97706', fontWeight: 'bold' }}>
                  ⏳ Estimated Wait Time for this doctor: {queueTime} minutes (Approx. {Math.round(queueTime/15)} patients ahead)
                </div>
              )}
            </div>
            
            <div className="form-group" style={{ marginTop: '1.5rem' }}>
              <label className="form-label" style={{ fontSize: '0.9rem' }}>
                Reason for Visit
                <button 
                  type="button" 
                  onClick={startListening} 
                  style={{ background: 'white', border: '1px solid var(--border)', borderRadius: '50%', width: '30px', height: '30px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', marginLeft: '0.8rem', color: isListening ? 'var(--accent)' : 'var(--primary)', fontSize: '1rem', boxShadow: '0 2px 5px rgba(0,0,0,0.05)'}}
                  title="Speak instead of typing"
                >
                  {isListening ? '🎙️' : '🎤'}
                </button>
                {isListening && <span style={{ marginLeft: '0.5rem', fontSize: '0.8rem', color: 'var(--accent)', fontWeight: 'bold' }}>Listening...</span>}
                <select 
                  value={speechLang} 
                  onChange={e => setSpeechLang(e.target.value)}
                  style={{ marginLeft: '1rem', padding: '0.3rem', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '0.85rem' }}
                >
                  <option value="en-US">English</option>
                  <option value="hi-IN">Hindi</option>
                  <option value="te-IN">Telugu</option>
                </select>
              </label>
              <textarea 
                className="form-input" 
                rows="4" 
                style={{ background: 'white', padding: '1rem', borderRadius: '12px' }}
                value={bookingForm.reasonForVisit} 
                onChange={(e) => setBookingForm({...bookingForm, reasonForVisit: e.target.value})}
                required
                placeholder="Please describe your symptoms briefly..."
              ></textarea>
            </div>
            <button type="submit" className="btn btn-primary" style={{ marginTop: '2rem', padding: '1rem 2rem', fontSize: '1.1rem' }}>Confirm Booking</button>
          </form>
        </div>
      )}

      <div className="glass-card animate-scale-in stagger-2" style={{ flex: 1 }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--text-main)', margin: 0 }}>{userInfo?.role === 'patient' ? 'My Appointments' : 'Scheduled Appointments'}</h2>
        <hr style={{ margin: '1.5rem 0', borderColor: 'var(--border)' }} />
        
        {appointments.length === 0 ? (
          <div style={{ padding: '4rem 2rem', textAlign: 'center', background: 'var(--background)', borderRadius: '16px' }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', margin: 0 }}>No appointments found.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto', borderRadius: '12px', border: '1px solid var(--border)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', background: 'white' }}>
              <thead>
                <tr style={{ background: 'var(--surface)', borderBottom: '2px solid var(--border)' }}>
                  <th style={{ padding: '1.2rem 1.5rem', color: 'var(--text-secondary)', fontWeight: '600', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Date & Time</th>
                  {userInfo?.role === 'patient' ? (
                    <th style={{ padding: '1.2rem 1.5rem', color: 'var(--text-secondary)', fontWeight: '600', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Doctor</th>
                  ) : (
                    <th style={{ padding: '1.2rem 1.5rem', color: 'var(--text-secondary)', fontWeight: '600', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Patient</th>
                  )}
                  <th style={{ padding: '1.2rem 1.5rem', color: 'var(--text-secondary)', fontWeight: '600', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Reason</th>
                  <th style={{ padding: '1.2rem 1.5rem', color: 'var(--text-secondary)', fontWeight: '600', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Status</th>
                  <th style={{ padding: '1.2rem 1.5rem', color: 'var(--text-secondary)', fontWeight: '600', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.5px', textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((appt, index) => (
                  <tr key={appt._id} className="animate-fade-in" style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.2s ease', animationDelay: `${index * 0.1}s` }}>
                    <td style={{ padding: '1.2rem 1.5rem' }}>
                      <strong style={{ color: 'var(--text-main)' }}>{new Date(appt.date).toLocaleDateString()}</strong><br />
                      <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{appt.timeSlot}</span>
                    </td>
                    
                    {userInfo?.role === 'patient' ? (
                      <td style={{ padding: '1.2rem 1.5rem' }}>
                        <span style={{ fontWeight: '600', color: 'var(--text-main)' }}>Dr. {appt.doctor?.name || 'Unknown'}</span><br />
                        <span style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: '500' }}>{appt.doctor?.specialization || 'N/A'}</span>
                      </td>
                    ) : (
                      <td style={{ padding: '1.2rem 1.5rem' }}>
                        <span style={{ fontWeight: '600', color: 'var(--text-main)' }}>{appt.patient?.name || 'Unknown'}</span><br />
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{appt.patient?.gender || 'N/A'}, Age {appt.patient?.age || 'N/A'}</span>
                      </td>
                    )}
                    
                    <td style={{ padding: '1.2rem 1.5rem', fontSize: '0.95rem', maxWidth: '300px', color: 'var(--text-main)' }}>{appt.reasonForVisit}</td>
                    
                    <td style={{ padding: '1.2rem 1.5rem' }}>
                      <span style={{ 
                        padding: '0.4rem 0.8rem', 
                        borderRadius: '20px', 
                        fontSize: '0.8rem', 
                        fontWeight: '700',
                        background: appt.status === 'Completed' ? 'rgba(52, 199, 89, 0.15)' : 'var(--primary-light)',
                        color: appt.status === 'Completed' ? 'var(--success)' : 'white'
                      }}>
                        {appt.status}
                      </span>
                    </td>
                    
                    <td style={{ padding: '1.2rem 1.5rem', textAlign: 'right' }}>
                      {userInfo?.role === 'doctor' && appt.status === 'Pending' && (
                        <button 
                          onClick={() => handleConfirm(appt._id)} 
                          className="btn" 
                          style={{ padding: '0.6rem 1rem', fontSize: '0.9rem', width: 'auto', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'var(--success)', color: 'white', marginRight: '0.5rem' }}
                        >
                          <span>✅</span> Confirm
                        </button>
                      )}
                      {appt.meetingLink && appt.status === 'Scheduled' && (
                         <button 
                           onClick={() => navigate(`/room/${appt.meetingLink}`)} 
                           className="btn btn-primary" 
                           style={{ padding: '0.6rem 1rem', fontSize: '0.9rem', width: 'auto', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
                         >
                           <span>📹</span> Join
                         </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Appointments;
