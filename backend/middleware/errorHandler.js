module.exports = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  const status = err.statusCode || err.status;
  const isClientError = Number.isInteger(status) && status >= 400 && status < 500;
  const isDuplicate = err.code === 11000;
  const isBadJson = err.type === "entity.parse.failed";
  const responseStatus = isDuplicate ? 409 : isBadJson ? 400 : isClientError ? status : 500;
  const message = isDuplicate
    ? "Email already registered"
    : isBadJson
      ? "Invalid JSON request body"
      : err.isOperational && isClientError
        ? err.message
        : "Internal server error";

  if (responseStatus === 500) {
    console.error("Request failed:", err);
  }

  res.status(responseStatus).json({
    success: false,
    message
  });
};