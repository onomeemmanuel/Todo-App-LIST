const fs = require("fs");
const path = require("path");

// Create logs directory if it doesn't exist
const logsDir = path.join(__dirname, "logs");
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir);
}

// Log format: [TIMESTAMP] [LEVEL] [MODULE] MESSAGE
const getTimestamp = () => new Date().toISOString();

const logLevels = {
  INFO: "INFO",
  WARN: "WARN",
  ERROR: "ERROR",
  DEBUG: "DEBUG",
};

const logger = {
  info: (module, message, data = "") => {
    const logMessage = `[${getTimestamp()}] [${logLevels.INFO}] [${module}] ${message} ${data}`;
    console.log(logMessage);
    appendToFile("app.log", logMessage);
  },

  warn: (module, message, data = "") => {
    const logMessage = `[${getTimestamp()}] [${logLevels.WARN}] [${module}] ${message} ${data}`;
    console.warn(logMessage);
    appendToFile("app.log", logMessage);
  },

  error: (module, message, error = "") => {
    const logMessage = `[${getTimestamp()}] [${logLevels.ERROR}] [${module}] ${message} ${error}`;
    console.error(logMessage);
    appendToFile("error.log", logMessage);
  },

  debug: (module, message, data = "") => {
    if (process.env.DEBUG_MODE === "true") {
      const logMessage = `[${getTimestamp()}] [${logLevels.DEBUG}] [${module}] ${message} ${data}`;
      console.log(logMessage);
      appendToFile("debug.log", logMessage);
    }
  },
};

const appendToFile = (filename, message) => {
  const filepath = path.join(logsDir, filename);
  fs.appendFileSync(filepath, message + "\n", "utf8");
};

module.exports = logger;
