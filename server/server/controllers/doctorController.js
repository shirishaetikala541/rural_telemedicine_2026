import User from '../models/User.js';

// @desc    Get complete doctor profile
// @route   GET /api/doctors/profile
// @access  Private (Doctor only)
export const getDoctorProfile = async (req, res) => {
  try {
    const doctor = await User.findById(req.user._id);

    if (doctor) {
      res.json(doctor);
    } else {
      res.status(404).json({ message: 'Doctor profile not found' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Update doctor profile & availability
// @route   PUT /api/doctors/profile
// @access  Private (Doctor only)
export const updateDoctorProfile = async (req, res) => {
  try {
    const doctor = await User.findById(req.user._id);

    if (doctor) {
      doctor.name = req.body.name || doctor.name;
      doctor.specialization = req.body.specialization || doctor.specialization;
      doctor.experience = req.body.experience || doctor.experience;
      doctor.qualifications = req.body.qualifications || doctor.qualifications;
      
      // Update boolean availability
      if (req.body.isAvailable !== undefined) {
        doctor.isAvailable = req.body.isAvailable;
      }

      const updatedDoctor = await doctor.save();

      res.json({
        _id: updatedDoctor._id,
        name: updatedDoctor.name,
        email: updatedDoctor.email,
        role: updatedDoctor.role,
        specialization: updatedDoctor.specialization,
        experience: updatedDoctor.experience,
        qualifications: updatedDoctor.qualifications,
        isAvailable: updatedDoctor.isAvailable
      });
    } else {
      res.status(404).json({ message: 'Doctor not found' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error updating profile' });
  }
};

// @desc    Get ALL available doctors (for patients to search)
// @route   GET /api/doctors
// @access  Private (Patient/Admin)
export const getAvailableDoctors = async (req, res) => {
  try {
    const { specialization, search } = req.query;
    
    // Build query
    let query = { role: 'doctor', isAvailable: true };
    
    if (specialization) {
      query.specialization = { $regex: specialization, $options: 'i' };
    }
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    const doctors = await User.find(query).select('-password');
    res.json(doctors);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error fetching doctors' });
  }
};

// @desc    Add an available slot
// @route   POST /api/doctors/slots
// @access  Private (Doctor only)
export const addSlot = async (req, res) => {
  const { date, time } = req.body;

  try {
    if (!date || !time) {
      return res.status(400).json({ message: 'Please provide both date and time' });
    }

    const doctor = await User.findById(req.user._id);

    if (!doctor || doctor.role !== 'doctor') {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    // Check if slot already exists to prevent duplicates
    const slotExists = doctor.availableSlots.some(
      (slot) => slot.date === date && slot.time === time
    );

    if (slotExists) {
      return res.status(400).json({ message: 'This slot already exists' });
    }

    doctor.availableSlots.push({ date, time });
    
    // Sort slots by date and then time (basic string sort works for YYYY-MM-DD)
    doctor.availableSlots.sort((a, b) => {
      if (a.date === b.date) {
        return a.time.localeCompare(b.time); // basic string time comparison
      }
      return a.date.localeCompare(b.date);
    });

    await doctor.save();
    res.status(201).json(doctor.availableSlots);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error adding slot' });
  }
};

// @desc    Remove an available slot
// @route   DELETE /api/doctors/slots/:slotId
// @access  Private (Doctor only)
export const removeSlot = async (req, res) => {
  try {
    const doctor = await User.findById(req.user._id);

    if (!doctor || doctor.role !== 'doctor') {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    doctor.availableSlots = doctor.availableSlots.filter(
      (slot) => slot._id.toString() !== req.params.slotId
    );

    await doctor.save();
    res.json(doctor.availableSlots);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error removing slot' });
  }
};

// @desc    Get a specific doctor's available slots
// @route   GET /api/doctors/:id/slots
// @access  Private (Patient/Admin)
export const getDoctorSlots = async (req, res) => {
  try {
    const doctor = await User.findById(req.params.id);

    if (!doctor || doctor.role !== 'doctor') {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    // Only return slots in the future (simple check based on date string)
    const today = new Date().toISOString().split('T')[0];
    const upcomingSlots = doctor.availableSlots.filter((slot) => slot.date >= today);

    res.json(upcomingSlots);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching slots' });
  }
};
