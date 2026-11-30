const CollectionCentre = require('../models/CollectionCentre');
const User = require('../models/User');

const parseBoolean = (value) => {
  if (typeof value === 'boolean') return value;
  if (value === 'true') return true;
  if (value === 'false') return false;
  return Boolean(value);
};

/**
 * GET /api/centres
 * Returns all active collection centres for citizens and operators.
 */
const getActiveCentres = async (req, res, next) => {
  try {
    const centres = await CollectionCentre.find({ isActive: true }).sort({
      name: 1,
    });
    res.status(200).json({ success: true, centres });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/centres/admin
 * Returns all collection centres (active & inactive) with assigned operators.
 */
const getAllCentresAdmin = async (req, res, next) => {
  try {
    const [centres, operators] = await Promise.all([
      CollectionCentre.find().sort({ createdAt: -1 }),
      User.find({ role: 'operator' })
        .select('name email centreId')
        .populate('centreId', 'name'),
    ]);

    res.status(200).json({ success: true, centres, operators });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/centres
 * Admin creates a new collection centre.
 */
const createCentre = async (req, res, next) => {
  try {
    const { name, address, contactNumber, operatingHours, isActive } = req.body;

    if (!name || !address || !contactNumber || !operatingHours) {
      res.status(400);
      return next(
        new Error(
          'Name, address, contact number, and operating hours are required'
        )
      );
    }

    const centre = await CollectionCentre.create({
      name: String(name).trim(),
      address: String(address).trim(),
      contactNumber: String(contactNumber).trim(),
      operatingHours: String(operatingHours).trim(),
      isActive: isActive !== undefined ? parseBoolean(isActive) : true,
    });

    res.status(201).json({
      success: true,
      message: 'Collection centre created successfully',
      centre,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/centres/:id
 * Admin updates an existing collection centre's details.
 */
const updateCentre = async (req, res, next) => {
  try {
    const { name, address, contactNumber, operatingHours, isActive } = req.body;

    const centre = await CollectionCentre.findById(req.params.id);
    if (!centre) {
      res.status(404);
      return next(new Error('Collection centre not found'));
    }

    if (name !== undefined) {
      const trimmed = String(name).trim();
      if (!trimmed) {
        res.status(400);
        return next(new Error('Centre name cannot be empty'));
      }
      centre.name = trimmed;
    }
    if (address !== undefined) {
      const trimmed = String(address).trim();
      if (!trimmed) {
        res.status(400);
        return next(new Error('Address cannot be empty'));
      }
      centre.address = trimmed;
    }
    if (contactNumber !== undefined) {
      const trimmed = String(contactNumber).trim();
      if (!trimmed) {
        res.status(400);
        return next(new Error('Contact number cannot be empty'));
      }
      centre.contactNumber = trimmed;
    }
    if (operatingHours !== undefined) {
      const trimmed = String(operatingHours).trim();
      if (!trimmed) {
        res.status(400);
        return next(new Error('Operating hours cannot be empty'));
      }
      centre.operatingHours = trimmed;
    }
    if (isActive !== undefined) centre.isActive = parseBoolean(isActive);

    await centre.save();

    res.status(200).json({
      success: true,
      message: 'Collection centre updated successfully',
      centre,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/centres/:id/status
 * Admin activates or deactivates a collection centre.
 */
const toggleCentreStatus = async (req, res, next) => {
  try {
    const centre = await CollectionCentre.findById(req.params.id);
    if (!centre) {
      res.status(404);
      return next(new Error('Collection centre not found'));
    }

    centre.isActive =
      req.body.isActive !== undefined
        ? parseBoolean(req.body.isActive)
        : !centre.isActive;

    await centre.save();

    res.status(200).json({
      success: true,
      message: `Collection centre ${centre.isActive ? 'activated' : 'deactivated'}`,
      centre,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/centres/:id/assign-operator
 * Admin assigns an operator user to this collection centre.
 */
const assignOperator = async (req, res, next) => {
  try {
    const { operatorId } = req.body;
    if (!operatorId) {
      res.status(400);
      return next(new Error('operatorId is required'));
    }

    const centre = await CollectionCentre.findById(req.params.id);
    if (!centre) {
      res.status(404);
      return next(new Error('Collection centre not found'));
    }

    const operator = await User.findById(operatorId);
    if (!operator || operator.role !== 'operator') {
      res.status(400);
      return next(new Error('Valid operator user not found'));
    }

    operator.centreId = centre._id;
    await operator.save();

    res.status(200).json({
      success: true,
      message: `Assigned ${operator.name} to ${centre.name}`,
      operator: {
        id: operator._id,
        name: operator.name,
        email: operator.email,
        centreId: operator.centreId,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getActiveCentres,
  getAllCentresAdmin,
  createCentre,
  updateCentre,
  toggleCentreStatus,
  assignOperator,
};
