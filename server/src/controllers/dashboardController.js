const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const dashboardService = require('../services/dashboardService');

const getSummary = asyncHandler(async (req, res) => {
  const summary = await dashboardService.getDashboardSummary(req.user._id);
  return sendSuccess(res, {
    statusCode: 200,
    data: summary,
  });
});

module.exports = { getSummary };
