const logger = require("../utils/logger");

// Global error handler middleware
const errorHandler = (err, req, res, next) => {
  logger.error("ErrorHandler", "Caught error", err.message);

  const statusCode = err.statusCode || 500;
  const message = err.message || "Internal Server Error";

  // Log stack trace for debugging
  if (err.stack) {
    logger.debug("ErrorHandler", "Stack trace", err.stack);
  }

  res.status(statusCode).render("error", {
    statusCode,
    message,
    error: process.env.NODE_ENV === "production" ? {} : err,
  });
};

// 404 handler
const notFoundHandler = (req, res) => {
  logger.warn("NotFound", `Route not found: ${req.method} ${req.path}`);
  res.status(404).render("error", {
    statusCode: 404,
    message: "Page Not Found",
    error: {},
  });
};

module.exports = { errorHandler, notFoundHandler };
