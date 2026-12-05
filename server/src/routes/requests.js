import { Router } from 'express';
import BloodRequest from '../models/BloodRequest.js';
import { auth } from '../middleware/auth.js';

const r = Router();

// Community request summaries are visible without exposing requester phone numbers.
r.get('/', async (req, res) => {
  try {
    const query = {};
    if (req.query.status) query.status = req.query.status;
    if (req.query.bloodGroup) query.bloodGroup = req.query.bloodGroup;
    const items = await BloodRequest.find(query)
      .sort({ createdAt: -1 })
      .limit(100)
      .select('-contactNumber');
    res.json(items);
  } catch (error) {
    console.error('Request list error:', error.message);
    res.status(503).json({ message: 'Could not load blood requests. Check the database connection.' });
  }
});

// Creating a request requires a signed-in account.
r.post('/', auth, async (req, res) => {
  try {
    const { patientName, bloodGroup, unitsRequired, location, hospitalName, contactNumber, urgency } = req.body;
    if (!patientName || !bloodGroup || !location || !hospitalName || !contactNumber) {
      return res.status(400).json({ message: 'Please complete all required fields.' });
    }
    if (!/^[0-9]{10}$/.test(String(contactNumber))) {
      return res.status(400).json({ message: 'Enter a valid 10-digit contact number.' });
    }
    const item = await BloodRequest.create({
      requester: req.user.id,
      patientName: String(patientName).trim(),
      bloodGroup,
      unitsRequired: Number(unitsRequired),
      location: String(location).trim(),
      hospitalName: String(hospitalName).trim(),
      contactNumber: String(contactNumber),
      urgency
    });
    req.app.get('io').to(`area:${String(location).toLowerCase()}`).emit('blood-request', {
      id: item._id,
      bloodGroup: item.bloodGroup,
      location: item.location,
      urgency: item.urgency
    });
    res.status(201).json({
      message: 'Blood request created. Contact the hospital blood bank to confirm availability.',
      request: item
    });
  } catch (error) {
    console.error('Create request error:', error.message);
    res.status(400).json({ message: 'Could not create the request. Check the entered details.' });
  }
});

r.patch('/:id/status', auth, async (req, res) => {
  try {
    const allowed = ['Finding donors', 'Donor found', 'Completed', 'Cancelled'];
    if (!allowed.includes(req.body.status)) return res.status(400).json({ message: 'Invalid status.' });
    const item = await BloodRequest.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    if (!item) return res.status(404).json({ message: 'Request not found.' });
    res.json(item);
  } catch {
    res.status(400).json({ message: 'Could not update request status.' });
  }
});

export default r;
