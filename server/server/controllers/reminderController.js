import Reminder from '../models/Reminder.js';

export const getReminders = async (req, res) => {
  try {
    const patientId = req.user?.id || req.user?._id || req.query.patientId;
    const reminders = await Reminder.find({ patient: patientId });
    res.json(reminders);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching reminders' });
  }
};

export const addReminder = async (req, res) => {
  try {
    const patientId = req.user?.id || req.user?._id || req.body.patientId;
    const reminder = new Reminder({ ...req.body, patient: patientId });
    await reminder.save();
    res.status(201).json(reminder);
  } catch (error) {
    res.status(500).json({ message: 'Error adding reminder' });
  }
};

export const deleteReminder = async (req, res) => {
  try {
    await Reminder.findByIdAndDelete(req.params.id);
    res.json({ message: 'Reminder deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting reminder' });
  }
};
