import mongoose from 'mongoose';

const medicineSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  category: { type: String }, // e.g., Painkiller, Antibiotic
  price: { type: Number },
  alternatives: [{ type: String }], // List of alternative medicine names
  pharmacies: [{
    pharmacyName: { type: String, required: true },
    location: {
      lat: { type: Number },
      lng: { type: Number },
      address: { type: String }
    },
    contact: { type: String },
    stock: { type: Number, default: 0 }
  }]
}, { timestamps: true });

export default mongoose.model('Medicine', medicineSchema);
