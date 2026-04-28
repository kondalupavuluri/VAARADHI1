import User from '../models/User.model.js';

// GET /api/users/me
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).lean();
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// PUT /api/users/me
export const updateMe = async (req, res) => {
  try {
    const allowed = ['name', 'location', 'skills', 'bio', 'dailyWage', 'availability', 'avatar'];
    const updates = {};
    allowed.forEach(field => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true }).lean();
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /api/users/laborers - Farmer browses laborers
export const getLaborers = async (req, res) => {
  try {
    const { state, skill, availability, page = 1, limit = 12 } = req.query;
    const filter = { role: 'labor', isActive: true };

    if (state) filter['location.state'] = new RegExp(state, 'i');
    if (skill) filter.skills = { $in: [new RegExp(skill, 'i')] };
    if (availability) filter.availability = availability;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [laborers, total] = await Promise.all([
      User.find(filter)
        .select('name phone location skills dailyWage availability rating bio')
        .sort({ 'rating.average': -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      User.countDocuments(filter)
    ]);

    res.json({
      laborers,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /api/users/:id
export const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-firebaseUid')
      .lean();
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
