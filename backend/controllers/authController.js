const User = require('../models/User');
const { hashPassword, verifyPassword, signToken } = require('../utils/auth');

const getDefaultAdminConfig = () => {
  const email = (process.env.ADMIN_EMAIL || 'admin@stayeasy.com').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || (process.env.NODE_ENV !== 'production' ? 'Admin@123' : '');
  const name = (process.env.ADMIN_NAME || 'StayEasy Admin').trim();
  return { email, password, name };
};

const ensureDefaultAdmin = async () => {
  const existingAdminCount = await User.countDocuments({ role: 'admin' });
  if (existingAdminCount > 0) return;

  const { email, password, name } = getDefaultAdminConfig();
  if (!password) return;

  await User.findOneAndUpdate(
    { email },
    {
      $setOnInsert: {
        name,
        email,
        passwordHash: hashPassword(password),
        role: 'admin',
      },
    },
    { upsert: true, new: true }
  );
};

// POST /api/auth/login
exports.login = async (req, res, next) => {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    await ensureDefaultAdmin();

    const user = await User.findOne({ email });
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = signToken({
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
    });

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/auth/me
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('-passwordHash');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  } catch (err) {
    next(err);
  }
};
