import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DoctorDashboard from './DoctorDashboard';
import PatientDashboard from './PatientDashboard';
import AdminDashboard from './AdminDashboard';

const Dashboard = () => {
  const navigate = useNavigate();
  const userInfo = JSON.parse(localStorage.getItem('userInfo'));

  useEffect(() => {
    if (!userInfo) {
      navigate('/login');
    }
  }, [navigate, userInfo]);

  if (!userInfo) return null;

  if (userInfo.role === 'admin') return <AdminDashboard />;
  if (userInfo.role === 'doctor') return <DoctorDashboard />;
  
  return <PatientDashboard />;
};

export default Dashboard;
