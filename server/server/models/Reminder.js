import mongoose from 'mongoose';

const reminderSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  medicineName: { type: String, required: true },
  dosage: { type: String, required: true },
  times: [{ type: String }], // e.g., ['09:00', '21:00']
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  isActive: { type: Boolean, default: true },
  notifiedToday: { type: Boolean, default: false } // Reset daily via cron to avoid duplicate SMS
}, { timestamps: true });

export default mongoose.model('Reminder', reminderSchema);
