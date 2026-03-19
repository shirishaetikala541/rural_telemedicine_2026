import SOS from '../models/SOS.js';

export const createSOS = async (req, res) => {
  try {
    const { location, notes } = req.body;
    const sos = new SOS({
      patient: req.user?.userId || req.body.patientId,
      location,
      notes
    });
    await sos.save();
    res.status(201).json({ message: 'SOS Alert Activated successfully', sos });
  } catch (error) {
    res.status(500).json({ message: 'Error creating SOS alert' });
  }
};

export const getSOSAlerts = async (req, res) => {
  try {
    const alerts = await SOS.find({ status: 'Active' }).populate('patient', 'name phone');
    res.json(alerts);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching SOS alerts' });
  }
};

export const resolveSOS = async (req, res) => {
  try {
    const { id } = req.params;
    const alert = await SOS.findByIdAndUpdate(id, { status: 'Resolved' }, { new: true });
    res.json(alert);
  } catch (error) {
    res.status(500).json({ message: 'Error resolving SOS alert' });
  }
};
