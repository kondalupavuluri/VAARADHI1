import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema({
  laborer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'rejected'],
    default: 'pending',
  },
  appliedAt: {
    type: Date,
    default: Date.now,
  },
  message: String,
});

const jobSchema = new mongoose.Schema({
  farmer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200,
  },
  description: {
    type: String,
    required: true,
    maxlength: 2000,
  },
  cropType: String,
  workType: {
    type: String,
    enum: ['harvesting', 'sowing', 'irrigation', 'spraying', 'weeding', 'plowing', 'other'],
    default: 'other',
  },
  location: {
    address: { type: String, required: true },
    district: String,
    state: String,
    pincode: String,
    coordinates: {
      lat: Number,
      lng: Number,
    }
  },
  wage: {
    amount: { type: Number, required: true },
    unit: { type: String, enum: ['per_day', 'per_hour', 'fixed'], default: 'per_day' },
  },
  laborersNeeded: {
    type: Number,
    required: true,
    min: 1,
    max: 1000,
  },
  startDate: { type: Date, required: true },
  endDate: Date,
  skills: [String],
  status: {
    type: String,
    enum: ['open', 'closed', 'completed', 'cancelled'],
    default: 'open',
  },
  applications: [applicationSchema],
}, {
  timestamps: true,
});

jobSchema.index({ status: 1, 'location.state': 1 });
jobSchema.index({ farmer: 1, status: 1 });
jobSchema.index({ createdAt: -1 });

const Job = mongoose.model('Job', jobSchema);
export default Job;
