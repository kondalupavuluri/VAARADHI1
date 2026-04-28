import Attendance from '../models/Attendance.model.js';
import Job from '../models/Job.model.js';

// POST /api/attendance - Mark attendance
export const markAttendance = async (req, res) => {
  try {
    const { jobId, laborerId, date, status, hoursWorked, notes } = req.body;

    if (!jobId || !laborerId || !date || !status) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Verify farmer owns this job
    const job = await Job.findOne({ _id: jobId, farmer: req.user._id });
    if (!job) return res.status(404).json({ error: 'Job not found or not authorized' });

    const dateObj = new Date(date);
    dateObj.setHours(0, 0, 0, 0);

    // Compute wage for the day
    let wageForDay = 0;
    if (status === 'present') {
      wageForDay = job.wage.unit === 'per_day' ? job.wage.amount : (hoursWorked || 8) * (job.wage.amount);
    } else if (status === 'half_day') {
      wageForDay = job.wage.amount / 2;
    }

    const attendance = await Attendance.findOneAndUpdate(
      { job: jobId, laborer: laborerId, date: dateObj },
      {
        farmer: req.user._id,
        status,
        hoursWorked: hoursWorked || 0,
        wageForDay,
        notes,
      },
      { upsert: true, new: true }
    );

    res.json({ success: true, attendance });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /api/attendance/job/:jobId - Get attendance for a job
export const getJobAttendance = async (req, res) => {
  try {
    const job = await Job.findOne({ _id: req.params.jobId, farmer: req.user._id });
    if (!job) return res.status(404).json({ error: 'Job not found' });

    const { startDate, endDate } = req.query;
    const filter = { job: req.params.jobId };

    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    const records = await Attendance.find(filter)
      .populate('laborer', 'name phone')
      .sort({ date: -1, 'laborer.name': 1 })
      .lean();

    // Compute totals per laborer
    const summary = {};
    records.forEach(r => {
      const id = r.laborer._id.toString();
      if (!summary[id]) {
        summary[id] = {
          laborer: r.laborer,
          present: 0,
          absent: 0,
          halfDay: 0,
          totalWage: 0,
        };
      }
      if (r.status === 'present') summary[id].present++;
      else if (r.status === 'absent') summary[id].absent++;
      else if (r.status === 'half_day') summary[id].halfDay++;
      summary[id].totalWage += r.wageForDay || 0;
    });

    res.json({ records, summary: Object.values(summary) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /api/attendance/laborer - Laborer views their own attendance
export const getLaborerAttendance = async (req, res) => {
  try {
    const records = await Attendance.find({ laborer: req.user._id })
      .populate('job', 'title location wage')
      .populate('farmer', 'name phone')
      .sort({ date: -1 })
      .lean();

    res.json({ records });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
