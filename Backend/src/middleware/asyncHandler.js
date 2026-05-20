// Express async handler wrapper to catch errors and send responses
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// Wrapper to handle controller responses
const handleControllerResponse = (controllerFn) => {
  return asyncHandler(async (req, res) => {
    const result = await controllerFn(req);
    
    if (result.error) {
      return res.status(result.status || 500).json({
        success: false,
        message: result.error,
      });
    }

    return res.status(result.status || 200).json({
      success: true,
      data: result.data,
    });
  });
};

module.exports = { asyncHandler, handleControllerResponse };