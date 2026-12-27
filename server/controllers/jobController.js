const mongoose = require('mongoose');
const { Job, JOB_STATUSES } = require('../models/Job');

// Escape special regex characters so user search input is treated as plain text.
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Pick only allowed fields from req.body to prevent unexpected field injection.
const pickJobFields = (body) => {
  const allowed = ['company', 'role', 'status', 'location', 'appliedDate', 'salary', 'jobUrl', 'notes'];
  const payload = {};

  for (const field of allowed) {
    if (body[field] !== undefined) {
      payload[field] = body[field];
    }
  }

  return payload;
};

// Calculate counts per status across all job applications.
const getDashboardStats = async () => {
  const counts = await Job.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const stats = {
    total: 0,
    Applied: 0,
    Assessment: 0,
    Interview: 0,
    Offered: 0,
    Rejected: 0,
  };

  for (const entry of counts) {
    if (JOB_STATUSES.includes(entry._id)) {
      stats[entry._id] = entry.count;
      stats.total += entry.count;
    }
  }

  return stats;
};

// @desc    Get all job applications (with optional search & status filter)
// @route   GET /api/jobs
const getJobs = async (req, res) => {
  const { search, status } = req.query;
  const query = {};

  if (status && status !== 'All') {
    if (!JOB_STATUSES.includes(status)) {
      res.status(400);
      throw new Error(`Invalid status filter. Allowed values: ${JOB_STATUSES.join(', ')}`);
    }
    query.status = status;
  }

  if (typeof search === 'string' && search.trim() !== '') {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    query.$or = [{ company: regex }, { role: regex }];
  }

  const [jobs, stats] = await Promise.all([
    Job.find(query).sort({ appliedDate: -1, createdAt: -1 }),
    getDashboardStats(),
  ]);

  res.status(200).json({
    success: true,
    count: jobs.length,
    stats,
    data: jobs,
  });
};

// @desc    Get a single job application by ID
// @route   GET /api/jobs/:id
const getJobById = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    res.status(400);
    throw new Error('Invalid job application ID');
  }

  const job = await Job.findById(id);

  if (!job) {
    res.status(404);
    throw new Error('Job application not found');
  }

  res.status(200).json({
    success: true,
    data: job,
  });
};

// @desc    Create a new job application
// @route   POST /api/jobs
const createJob = async (req, res) => {
  if (!req.body || typeof req.body !== 'object') {
    res.status(400);
    throw new Error('Request body is required');
  }

  const jobData = pickJobFields(req.body);
  const job = await Job.create(jobData);
  const stats = await getDashboardStats();

  res.status(201).json({
    success: true,
    message: 'Job application created successfully',
    stats,
    data: job,
  });
};

// @desc    Update an existing job application
// @route   PUT /api/jobs/:id
const updateJob = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    res.status(400);
    throw new Error('Invalid job application ID');
  }

  if (!req.body || typeof req.body !== 'object' || Object.keys(req.body).length === 0) {
    res.status(400);
    throw new Error('Please provide fields to update');
  }

  const updates = pickJobFields(req.body);

  if (Object.keys(updates).length === 0) {
    res.status(400);
    throw new Error('No valid fields provided for update');
  }

  const job = await Job.findByIdAndUpdate(id, updates, {
    returnDocument: 'after',
    runValidators: true,
  });

  if (!job) {
    res.status(404);
    throw new Error('Job application not found');
  }

  const stats = await getDashboardStats();

  res.status(200).json({
    success: true,
    message: 'Job application updated successfully',
    stats,
    data: job,
  });
};

// @desc    Delete a job application
// @route   DELETE /api/jobs/:id
const deleteJob = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    res.status(400);
    throw new Error('Invalid job application ID');
  }

  const job = await Job.findByIdAndDelete(id);

  if (!job) {
    res.status(404);
    throw new Error('Job application not found');
  }

  const stats = await getDashboardStats();

  res.status(200).json({
    success: true,
    message: 'Job application deleted successfully',
    stats,
    data: { _id: job._id },
  });
};

module.exports = {
  getJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
};
