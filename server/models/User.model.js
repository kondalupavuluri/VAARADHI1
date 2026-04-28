import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  firebaseUid: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 100,
  },
  phone: {
    type: String,
    trim: true,
    match: [/^\+?[1-9]\d{9,14}$/, 'Invalid phone number'],
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
  },
  role: {
    type: String,
    enum: ['farmer', 'labor', null],
    default: null,
  },
  location: {
    address: String,
    district: String,
    state: String,
    pincode: String,
    coordinates: {
      lat: Number,
      lng: Number,
    }
  },
  skills: [String],
  profileComplete: {
    type: Boolean,
    default: false,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  avatar: String,
  bio: String,
  // For laborers
  dailyWage: Number,
  availability: {
    type: String,
    enum: ['available', 'busy', 'not_available'],
    default: 'available',
  },
  rating: {
    average: { type: Number, default: 0 },
    count: { type: Number, default: 0 },
  },
}, {
  timestamps: true,
});

userSchema.index({ role: 1, 'location.state': 1 });
userSchema.index({ role: 1, availability: 1 });

const User = mongoose.model('User', userSchema);
export default User;
