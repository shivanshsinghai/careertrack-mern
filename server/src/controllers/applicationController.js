import { Application } from '../models/Application.js';
import { ApiError } from '../utils/ApiError.js';
import { sendResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  APPLICATION_STATUSES,
  SORT_FIELDS,
  SUBMITTED_STATUSES,
} from '../utils/constants.js';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function getStartOfTodayUTC() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

const CLOSED_STATUSES = ['Rejected', 'Withdrawn'];

export const getApplications = asyncHandler(async (req, res) => {
  const { search, status, employmentType, sortBy, sortOrder, page, limit } =
    req.validatedQuery || req.query;

  const filter = { owner: req.user._id };

  if (status && status !== 'All') {
    filter.status = status;
  }

  if (employmentType && employmentType !== 'All') {
    filter.employmentType = employmentType;
  }

  if (search) {
    const safePattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ companyName: safePattern }, { jobTitle: safePattern }];
  }

  const safeSortField = SORT_FIELDS[sortBy] || 'applicationDate';
  const sortDirection = sortOrder === 'asc' ? 1 : -1;
  const sort = { [safeSortField]: sortDirection, createdAt: -1 };

  const skip = (page - 1) * limit;

  const [applications, total] = await Promise.all([
    Application.find(filter).sort(sort).skip(skip).limit(limit),
    Application.countDocuments(filter),
  ]);

  return sendResponse(res, 200, 'Applications retrieved successfully.', {
    applications,
  }, {
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
});

export const getApplicationById = asyncHandler(async (req, res) => {
  const application = await Application.findOne({
    _id: req.params.id,
    owner: req.user._id,
  });

  if (!application) {
    throw new ApiError(404, 'Application not found.');
  }

  return sendResponse(res, 200, 'Application retrieved successfully.', {
    application,
  });
});

export const createApplication = asyncHandler(async (req, res) => {
  const {
    companyName,
    jobTitle,
    location,
    employmentType,
    applicationUrl,
    applicationDate,
    status,
    interviewDate,
    followUpDate,
    notes,
  } = req.body;

  const application = await Application.create({
    owner: req.user._id,
    companyName,
    jobTitle,
    location,
    employmentType,
    applicationUrl: applicationUrl || '',
    applicationDate,
    status,
    interviewDate: interviewDate || null,
    followUpDate: followUpDate || null,
    notes: notes || '',
  });

  return sendResponse(res, 201, 'Application created successfully.', {
    application,
  });
});

export const updateApplication = asyncHandler(async (req, res) => {
  const allowedFields = [
    'companyName',
    'jobTitle',
    'location',
    'employmentType',
    'applicationUrl',
    'applicationDate',
    'status',
    'interviewDate',
    'followUpDate',
    'notes',
  ];

  const updates = {};
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }

  const application = await Application.findOneAndUpdate(
    { _id: req.params.id, owner: req.user._id },
    { $set: updates },
    { returnDocument: 'after', runValidators: true }
  );

  if (!application) {
    throw new ApiError(404, 'Application not found.');
  }

  return sendResponse(res, 200, 'Application updated successfully.', {
    application,
  });
});

export const updateApplicationStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  const application = await Application.findOneAndUpdate(
    { _id: req.params.id, owner: req.user._id },
    { $set: { status } },
    { returnDocument: 'after', runValidators: true }
  );

  if (!application) {
    throw new ApiError(404, 'Application not found.');
  }

  return sendResponse(res, 200, 'Application status updated successfully.', {
    application,
  });
});

export const deleteApplication = asyncHandler(async (req, res) => {
  const application = await Application.findOneAndDelete({
    _id: req.params.id,
    owner: req.user._id,
  });

  if (!application) {
    throw new ApiError(404, 'Application not found.');
  }

  return sendResponse(res, 200, 'Application deleted successfully.', {
    id: application._id,
  });
});

export const getDashboardStats = asyncHandler(async (req, res) => {
  const ownerId = req.user._id;
  const startOfToday = getStartOfTodayUTC();

  const [
    statusCountsRaw,
    totalApplications,
    upcomingInterviewsCount,
    upcomingFollowUps,
    overdueFollowUpsCount,
    recentApplications,
  ] = await Promise.all([
    Application.aggregate([
      { $match: { owner: ownerId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Application.countDocuments({ owner: ownerId }),
    Application.countDocuments({
      owner: ownerId,
      interviewDate: { $gte: startOfToday },
      status: { $nin: CLOSED_STATUSES },
    }),
    Application.find({
      owner: ownerId,
      followUpDate: { $ne: null },
      status: { $nin: CLOSED_STATUSES },
    })
      .sort({ followUpDate: 1 })
      .limit(8),
    Application.countDocuments({
      owner: ownerId,
      followUpDate: { $lt: startOfToday, $ne: null },
      status: { $nin: CLOSED_STATUSES },
    }),
    Application.find({ owner: ownerId })
      .sort({ applicationDate: -1, createdAt: -1 })
      .limit(6),
  ]);

  const countsByStatus = APPLICATION_STATUSES.reduce((acc, status) => {
    acc[status] = 0;
    return acc;
  }, {});

  for (const row of statusCountsRaw) {
    if (countsByStatus[row._id] !== undefined) {
      countsByStatus[row._id] = row.count;
    }
  }

  const submittedApplications = SUBMITTED_STATUSES.reduce(
    (sum, status) => sum + (countsByStatus[status] || 0),
    0
  );

  const statusDistribution = APPLICATION_STATUSES.map((status) => ({
    status,
    count: countsByStatus[status] || 0,
  }));

  const followUpsWithOverdue = upcomingFollowUps.map((app) => {
    const obj = app.toJSON();
    obj.isOverdue = Boolean(app.followUpDate && app.followUpDate < startOfToday);
    return obj;
  });

  return sendResponse(res, 200, 'Dashboard statistics retrieved successfully.', {
    summary: {
      totalApplications,
      submittedApplications,
      upcomingInterviews: upcomingInterviewsCount,
      offers: countsByStatus.Offer,
      rejections: countsByStatus.Rejected,
      overdueFollowUps: overdueFollowUpsCount,
    },
    statusDistribution,
    recentApplications,
    upcomingFollowUps: followUpsWithOverdue,
  });
});

export const getSchedule = asyncHandler(async (req, res) => {
  const ownerId = req.user._id;
  const startOfToday = getStartOfTodayUTC();

  const [interviewsRaw, followUpsRaw] = await Promise.all([
    Application.find({
      owner: ownerId,
      interviewDate: { $ne: null },
      status: { $nin: CLOSED_STATUSES },
    }).sort({ interviewDate: 1 }),
    Application.find({
      owner: ownerId,
      followUpDate: { $ne: null },
      status: { $nin: CLOSED_STATUSES },
    }).sort({ followUpDate: 1 }),
  ]);

  const upcomingInterviews = [];
  const pastInterviews = [];

  for (const app of interviewsRaw) {
    const obj = app.toJSON();
    if (app.interviewDate >= startOfToday) {
      obj.isUpcoming = true;
      upcomingInterviews.push(obj);
    } else {
      obj.isUpcoming = false;
      pastInterviews.push(obj);
    }
  }

  const overdueFollowUps = [];
  const upcomingFollowUps = [];

  for (const app of followUpsRaw) {
    const obj = app.toJSON();
    if (app.followUpDate < startOfToday) {
      obj.isOverdue = true;
      overdueFollowUps.push(obj);
    } else {
      obj.isOverdue = false;
      upcomingFollowUps.push(obj);
    }
  }

  return sendResponse(res, 200, 'Interviews and follow-ups retrieved successfully.', {
    upcomingInterviews,
    pastInterviews,
    overdueFollowUps,
    upcomingFollowUps,
  });
});
