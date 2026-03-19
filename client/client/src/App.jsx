import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import PatientLogin from './pages/PatientLogin';
import DoctorLogin from './pages/DoctorLogin';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import VideoRoom from './pages/VideoRoom';
import Appointments from './pages/Appointments';
import Home from './pages/Home';
import MedicineFinder from './pages/MedicineFinder';
import HealthRecords from './pages/HealthRecords';
import GovernmentSchemes from './pages/GovernmentSchemes';
import AIAssistant from './components/AIAssistant';
import PrescriptionPrint from './pages/PrescriptionPrint';
import ForgotPassword from './pages/ForgotPassword';

function App() {
  return (
    <div className="app-container">
      <Router>
        <AIAssistant />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Navigate to="/login/patient" replace />} />
          <Route path="/login/patient" element={<PatientLogin />} />
          <Route path="/login/doctor" element={<DoctorLogin />} />
          <Route path="/login/admin" element={<DoctorLogin />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          
          {/* Protected Route */}
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/room/:roomId" element={<VideoRoom />} />
          <Route path="/appointments" element={<Appointments />} />
          <Route path="/medicine-finder" element={<MedicineFinder />} />
          <Route path="/health-records" element={<HealthRecords />} />
          <Route path="/schemes" element={<GovernmentSchemes />} />
          <Route path="/prescription/:id" element={<PrescriptionPrint />} />
        </Routes>
      </Router>
    </div>
  );
}

export default App;
