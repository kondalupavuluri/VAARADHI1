import Job from '../models/Job.model.js';
import User from '../models/User.model.js';

// GET /api/jobs - List open jobs (for laborers)
export const getJobs = async (req, res) => {
  try {
    const { state, workType, page = 1, limit = 10 } = req.query;
    const filter = { status: 'open' };

    if (state) filter['location.state'] = new RegExp(state, 'i');
    if (workType) filter.workType = workType;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [jobs, total] = await Promise.all([
      Job.find(filter)
        .populate('farmer', 'name location phone rating')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Job.countDocuments(filter)
    ]);

    res.json({
      jobs,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// POST /api/jobs - Farmer creates job
export const createJob = async (req, res) => {
  try {
    const { title, description, cropType, workType, location, wage, laborersNeeded, startDate, endDate, skills } = req.body;

    if (!title || !description || !location || !wage || !laborersNeeded || !startDate) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const job = await Job.create({
      farmer: req.user._id,
      title,
      description,
      cropType,
      workType,
      location,
      wage,
      laborersNeeded,
      startDate,
      endDate,
      skills: skills || [],
    });

    await job.populate('farmer', 'name location phone');

    res.status(201).json({ success: true, job });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /api/jobs/my - Farmer's own jobs
export const getMyJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ farmer: req.user._id })
      .populate('applications.laborer', 'name phone skills location rating')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ jobs });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /api/jobs/:id
export const getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('farmer', 'name phone location rating')
      .populate('applications.laborer', 'name phone skills rating')
      .lean();

    if (!job) return res.status(404).json({ error: 'Job not found' });

    res.json({ job });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// POST /api/jobs/:id/apply - Laborer applies
export const applyToJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ error: 'Job not found' });
    if (job.status !== 'open') return res.status(400).json({ error: 'Job is not open' });

    const alreadyApplied = job.applications.find(
      app => app.laborer.toString() === req.user._id.toString()
    );
    if (alreadyApplied) return res.status(400).json({ error: 'Already applied to this job' });

    job.applications.push({
      laborer: req.user._id,
      message: req.body.message || '',
    });

    await job.save();
    res.json({ success: true, message: 'Application submitted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// PUT /api/jobs/:id/applications/:appId - Farmer accepts/rejects
export const updateApplication = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['accepted', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const job = await Job.findOne({ _id: req.params.id, farmer: req.user._id });
    if (!job) return res.status(404).json({ error: 'Job not found' });

    const app = job.applications.id(req.params.appId);
    if (!app) return res.status(404).json({ error: 'Application not found' });

    app.status = status;
    await job.save();

    res.json({ success: true, message: `Application ${status}` });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// PUT /api/jobs/:id/status
export const updateJobStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const job = await Job.findOneAndUpdate(
      { _id: req.params.id, farmer: req.user._id },
      { status },
      { new: true }
    );
    if (!job) return res.status(404).json({ error: 'Job not found' });
    res.json({ success: true, job });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
