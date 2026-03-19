import User from '../models/User.js';
import Appointment from '../models/Appointment.js';
import Record from '../models/Record.js';

// @desc    Get all users (patients and doctors)
// @route   GET /api/admin/users
// @access  Private/Admin
export const getUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching users' });
  }
};

// @desc    Delete a user
// @route   DELETE /api/admin/user/:id
// @access  Private/Admin
export const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Optional: Also delete associated appointments/records
    await Appointment.deleteMany({ $or: [{ patient: user._id }, { doctor: user._id }] });
    await Record.deleteMany({ $or: [{ patient: user._id }, { doctor: user._id }] });
    
    await User.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'User removed successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error deleting user' });
  }
};

// @desc    Get system analytics/stats
// @route   GET /api/admin/stats
// @access  Private/Admin
export const getSystemStats = async (req, res) => {
  try {
    const patientCount = await User.countDocuments({ role: 'patient' });
    const doctorCount = await User.countDocuments({ role: 'doctor' });
    const totalAppointments = await Appointment.countDocuments();
    const totalRecords = await Record.countDocuments();

    res.json({
      patients: patientCount,
      doctors: doctorCount,
      appointments: totalAppointments,
      records: totalRecords
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching stats' });
  }
};

// @desc    Get all appointments
// @route   GET /api/admin/appointments
// @access  Private/Admin
export const getAllAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({})
      .populate('patient', 'name email')
      .populate('doctor', 'name email speciality')
      .sort({ date: -1, time: -1 });

    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching appointments' });
  }
};
