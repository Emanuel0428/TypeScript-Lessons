// step 1: import the required libraries
import express, { Request, Response, NextFunction } from "express";
import morgan from "morgan";
import winston from "winston";

// step 2: create the express app
const app = express();

// step 3: configure winston logger
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'express-logging-demo' },
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' }),
    new winston.transports.Console({
      format: winston.format.simple()
    })
  ]
});

// step 4: use morgan for HTTP request logging
app.use(morgan('combined', {
  stream: {
    write: (message: string) => {
      logger.info(message.trim());
    }
  }
}));

// step 5: use the express.json middleware
app.use(express.json());

// step 6: create the info endpoint
app.get("/", (_req: Request, res: Response) => {
  logger.info("Root endpoint accessed");
  res.json({ 
    message: "📝 Advanced logging with Morgan + Winston",
    logs: {
      httpRequests: "Logged by Morgan",
      applicationLogs: "Logged by Winston",
      files: ["error.log", "combined.log"],
      console: "enabled"
    }
  });
});

// step 7: create the log levels endpoint
app.get("/logs/:level", (req: Request, res: Response) => {
  const { level } = req.params;
  const message = `Test ${level} log message`;
  
  switch (level) {
    case 'error':
      logger.error(message, { endpoint: '/logs/error' });
      break;
    case 'warn':
      logger.warn(message, { endpoint: '/logs/warn' });
      break;
    case 'info':
      logger.info(message, { endpoint: '/logs/info' });
      break;
    case 'debug':
      logger.debug(message, { endpoint: '/logs/debug' });
      break;
    default:
      logger.info(`Unknown log level: ${level}`);
  }
  
  res.json({ 
    message: `✅ ${level} log created`,
    logLevel: level,
    timestamp: new Date().toISOString()
  });
});

// step 8: create the error simulation endpoint
app.get("/simulate-error", (_req: Request, _res: Response, next: NextFunction) => {
  logger.error("Simulated error occurred", { 
    endpoint: '/simulate-error',
    errorType: 'simulation' 
  });
  next(new Error("This is a simulated error for logging demonstration"));
});

// step 9: error handling middleware with logging
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  logger.error("Unhandled error", { 
    error: err.message,
    stack: err.stack 
  });
  res.status(500).json({ 
    error: "❌ Internal server error",
    logged: true,
    timestamp: new Date().toISOString()
  });
});

// step 10: start the server
app.listen(4000, () => {
  logger.info("🚀 Logging server started", { port: 4000 });
  console.log("🚀 Advanced logging server running at http://localhost:4000");
});
