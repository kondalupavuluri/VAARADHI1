import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema({
  job: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: true,
  },
  farmer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  laborer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  date: {
    type: Date,
    required: true,
  },
  status: {
    type: String,
    enum: ['present', 'absent', 'half_day'],
    required: true,
  },
  hoursWorked: {
    type: Number,
    min: 0,
    max: 24,
  },
  wageForDay: Number,
  notes: String,
}, {
  timestamps: true,
});

// Unique constraint: one record per laborer per job per day
attendanceSchema.index({ job: 1, laborer: 1, date: 1 }, { unique: true });
attendanceSchema.index({ farmer: 1, date: 1 });

const Attendance = mongoose.model('Attendance', attendanceSchema);
export default Attendance;
