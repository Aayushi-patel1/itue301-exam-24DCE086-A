module.exports = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  const isDuplicate = err.code === 11000;
  const isBadJson = err.type === "entity.parse.failed";
  const isValidationError = err.name === "ValidationError";
  const isCastError = err.name === "CastError";
  const status = err.statusCode || err.status;
  const isClientError = Number.isInteger(status) && status >= 400 && status < 500;
  let responseStatus = 500;
  if (isDuplicate) {
    responseStatus = 409;
  } else if (isBadJson || isValidationError || isCastError) {
    responseStatus = 400;
  } else if (isClientError) {
    responseStatus = status;
  }

  const validationMessages = isValidationError
    ? Object.values(err.errors).map((validationError) => validationError.message)
    : [];
  let message = "Internal server error";
  if (isDuplicate) {
    message = "A record with this value already exists";
  } else if (isBadJson) {
    message = "Invalid JSON request body";
  } else if (isValidationError) {
    message = validationMessages.join("; ");
  } else if (isCastError) {
    message = "Invalid value provided";
  } else if (err.isOperational && isClientError) {
    message = err.message;
  }

  if (responseStatus === 500) {
    console.error("Request failed:", err);
  }

  res.status(responseStatus).json({
    success: false,
    message
  });
};