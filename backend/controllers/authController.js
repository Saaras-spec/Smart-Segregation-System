const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const CollectionCentre = require('../models/CollectionCentre');
const User = require('../models/User');
const Wallet = require('../models/Wallet');

const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

const formatUserResponse = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  centreId: user.centreId,
  createdAt: user.createdAt,
});

/**
 * POST /api/auth/register
 * Public registration creates a 'citizen' account (with Wallet) by default,
 * or an 'operator' account when the valid secret KEY is provided.
 * 'admin' role is never accepted from public registration.
 */
const register = async (req, res, next) => {
  try {
    const { name, email, password, role, key, centreId } = req.body;

    if (!name || !email || !password) {
      res.status(400);
      return next(new Error('Name, email, and password are required'));
    }

    if (typeof password !== 'string' || password.length < 6) {
      res.status(400);
      return next(new Error('Password must be at least 6 characters'));
    }

    const requestedRole = role === 'operator' ? 'operator' : 'citizen';
    if (role && role !== 'citizen' && role !== 'operator') {
      res.status(400);
      return next(new Error('Invalid registration role'));
    }

    let assignedCentreId = null;
    if (requestedRole === 'operator') {
      const expectedKey = process.env.OPERATOR_SECRET_KEY || 'WASTE123';
      if (!key || String(key).trim() !== expectedKey) {
        res.status(403);
        return next(new Error('Invalid operator secret KEY'));
      }
      if (!centreId) {
        res.status(400);
        return next(new Error('Please select a collection centre location'));
      }
      const centre = await CollectionCentre.findOne({
        _id: centreId,
        isActive: true,
      });
      if (!centre) {
        res.status(400);
        return next(new Error('Selected collection centre is invalid or inactive'));
      }
      assignedCentreId = centre._id;
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      res.status(409);
      return next(new Error('An account with this email already exists'));
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const createdUser = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      passwordHash,
      role: requestedRole,
      ...(assignedCentreId ? { centreId: assignedCentreId } : {}),
    });

    if (requestedRole === 'citizen') {
      await Wallet.create({
        userId: createdUser._id,
        balance: 0,
        totalEarned: 0,
        totalRedeemed: 0,
      });
    }

    const user =
      requestedRole === 'operator'
        ? await User.findById(createdUser._id).populate(
            'centreId',
            'name address operatingHours isActive'
          )
        : createdUser;

    const token = generateToken(user);

    res.status(201).json({
      success: true,
      message:
        requestedRole === 'operator'
          ? 'Operator account registered successfully'
          : 'Citizen account registered successfully',
      token,
      user: formatUserResponse(user),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/login
 * Authenticates citizen, operator, or admin and returns a signed JWT.
 */
const login = async (req, res, next) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password) {
      res.status(400);
      return next(new Error('Email and password are required'));
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail })
      .select('+passwordHash')
      .populate('centreId', 'name address operatingHours isActive');

    if (!user) {
      res.status(401);
      return next(new Error('Invalid email or password'));
    }

    const isMatch = await user.matchPassword(String(password));
    if (!isMatch) {
      res.status(401);
      return next(new Error('Invalid email or password'));
    }

    if (role && ['citizen', 'operator'].includes(role) && user.role !== role) {
      res.status(403);
      return next(
        new Error(`This account is registered as ${user.role}, not ${role}`)
      );
    }

    const token = generateToken(user);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: formatUserResponse(user),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/auth/me
 * Returns the currently authenticated user's profile (and wallet for citizens).
 */
const getMe = async (req, res, next) => {
  try {
    const [populatedUser, wallet] = await Promise.all([
      User.findById(req.user._id).populate(
        'centreId',
        'name address operatingHours isActive'
      ),
      req.user.role === 'citizen'
        ? Wallet.findOne({ userId: req.user._id })
        : Promise.resolve(null),
    ]);

    res.status(200).json({
      success: true,
      user: formatUserResponse(populatedUser || req.user),
      ...(wallet ? { wallet } : {}),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getMe };
