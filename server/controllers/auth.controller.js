import User from '../models/User.model.js';
import { verifyFirebaseToken } from '../config/firebase.js';

// POST /api/auth/sync
// Called after Firebase login to sync/create user in MongoDB
export const syncUser = async (req, res) => {
  try {
    const { firebaseToken, name, phone, email } = req.body;

    if (!firebaseToken) {
      return res.status(400).json({ error: 'Firebase token required' });
    }

    let uid, userEmail, userPhone;

    // In dev mode
    if (process.env.NODE_ENV === 'development' && firebaseToken === 'dev-token') {
      uid = req.body.uid || 'dev-uid';
      userEmail = email || 'dev@test.com';
      userPhone = phone;
    } else {
      const decoded = await verifyFirebaseToken(firebaseToken);
      uid = decoded.uid;
      userEmail = decoded.email || email;
      userPhone = decoded.phone_number || phone;
    }

    let user = await User.findOne({ firebaseUid: uid });

    if (!user) {
      user = await User.create({
        firebaseUid: uid,
        name: name || 'User',
        email: userEmail,
        phone: userPhone,
      });
    } else {
      // Update name if provided
      if (name) user.name = name;
      if (userEmail && !user.email) user.email = userEmail;
      if (userPhone && !user.phone) user.phone = userPhone;
      await user.save();
    }

    res.json({
      success: true,
      user: {
        id: user._id,
        firebaseUid: user.firebaseUid,
        name: user.name,
        phone: user.phone,
        email: user.email,
        role: user.role,
        profileComplete: user.profileComplete,
        location: user.location,
      }
    });
  } catch (error) {
    console.error('syncUser error:', error);
    res.status(500).json({ error: error.message });
  }
};

// PUT /api/auth/role
export const setRole = async (req, res) => {
  try {
    const { role, name, location, skills, dailyWage } = req.body;

    if (!['farmer', 'labor'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role. Must be farmer or labor' });
    }

    const firebaseUid = req.firebaseUser?.uid || req.user?.firebaseUid;
    const user = await User.findOne({ firebaseUid });

    if (!user) {
      return res.status(404).json({ error: 'User not found. Please sync first.' });
    }

    user.role = role;
    if (name) user.name = name;
    if (location) user.location = location;
    if (skills && role === 'labor') user.skills = skills;
    if (dailyWage && role === 'labor') user.dailyWage = dailyWage;
    user.profileComplete = true;

    await user.save();

    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        role: user.role,
        profileComplete: user.profileComplete,
        location: user.location,
        skills: user.skills,
      }
    });
  } catch (error) {
    console.error('setRole error:', error);
    res.status(500).json({ error: error.message });
  }
};
