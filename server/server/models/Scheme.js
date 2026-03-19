import mongoose from 'mongoose';

const schemeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  eligibility: {
    minAge: { type: Number },
    maxAge: { type: Number },
    incomeLimit: { type: Number }, // max yearly income
    gender: { type: String, enum: ['All', 'Male', 'Female', 'Other'], default: 'All' },
    conditions: [{ type: String }] // e.g., 'Pregnancy', 'Chronic Illness'
  },
  benefits: { type: String },
  applicationLink: { type: String }
}, { timestamps: true });

export default mongoose.model('Scheme', schemeSchema);
