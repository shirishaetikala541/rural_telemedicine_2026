import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a name'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Please provide an email or phone'],
    unique: true,
    lowercase: true,
    validate: {
      validator: function(v) {
        // Accept either a valid email OR a string of 10-15 digits (mobile number)
        const isEmail = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(v);
        const isPhone = /^\+?[0-9]{10,15}$/.test(v);
        return isEmail || isPhone;
      },
      message: "Please enter a valid email or phone number"
    }
  },
  password: {
    type: String,
    required: [true, 'Please provide a password'],
    minlength: 6,
    select: false, // Don't return password by default
  },
  role: {
    type: String,
    enum: ['patient', 'doctor', 'admin'],
    default: 'patient'
  },
  // Patient specific fields
  phone: {
    type: String,
  },
  age: {
    type: Number,
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other'],
  },
  address: {
    type: String,
  },
  bloodGroup: {
    type: String,
  },
  // Doctor specific fields
  specialization: {
    type: String,
  },
  experience: {
    type: Number, // In years
  },
  qualifications: {
    type: String,
  },
  isAvailable: {
    type: Boolean,
    default: true
  },
  availableSlots: [{
    date: {
      type: String, // Storing as YYYY-MM-DD for easy querying
      required: true
    },
    time: {
      type: String, // Storing as e.g., "09:00 AM"
      required: true
    }
  }]
}, { timestamps: true });

// Encrypt password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Compare password
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);
export default User;
