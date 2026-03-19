import mongoose from 'mongoose';

const recordSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User'
  },
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User' // Optional: If uploaded by a doctor (e.g. prescription)
  },
  type: {
    type: String,
    required: true,
    enum: ['Report', 'Prescription', 'Lab Result', 'Past Consultation', 'Other'],
    default: 'Report'
  },
  title: {
    type: String,
    required: true
  },
  fileUrl: {
    type: String,
    required: true
  },
  notes: {
    type: String
  }
}, { timestamps: true });

const Record = mongoose.model('Record', recordSchema);
export default Record;
