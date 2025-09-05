// step 1: import the required libraries
import express, { Request, Response, NextFunction } from "express";
import statusMonitor from "express-status-monitor";

// step 2: create the express app
const app = express();

// step 3: configure status monitor
app.use(statusMonitor({
  title: '📊 Express Server Monitoring',
  path: '/status',
  spans: [
    { interval: 1, retention: 60 },    // Every second for 1 minute
    { interval: 5, retention: 60 },    // Every 5 seconds for 5 minutes
    { interval: 15, retention: 40 }    // Every 15 seconds for 10 minutes
  ],
  chartVisibility: {
    cpu: true,
    mem: true,
    load: true,
    responseTime: true,
    rps: true,
    statusCodes: true
  },
  healthChecks: [
    {
      protocol: 'http',
      host: 'localhost',
      path: '/health',
      port: '4000'
    }
  ]
}));

// step 4: use the express.json middleware
app.use(express.json());

// step 5: define monitoring interfaces
interface SystemMetrics {
  uptime: number;
  memory: NodeJS.MemoryUsage;
  cpu: number;
  timestamp: Date;
}

interface RequestMetrics {
  totalRequests: number;
  requestsPerMinute: number;
  averageResponseTime: number;
  statusCodes: { [key: string]: number };
}

// step 6: monitoring storage
let systemMetrics: SystemMetrics[] = [];
let requestMetrics: RequestMetrics = {
  totalRequests: 0,
  requestsPerMinute: 0,
  averageResponseTime: 0,
  statusCodes: {}
};

const responseTimes: number[] = [];
const requestTimestamps: Date[] = [];

// step 7: monitoring middleware
const monitoringMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const startTime = Date.now();
  
  // Track request
  requestMetrics.totalRequests++;
  requestTimestamps.push(new Date());
  
  // Override res.end to capture response time
  const originalEnd = res.end;
  res.end = function(chunk?: any) {
    const responseTime = Date.now() - startTime;
    responseTimes.push(responseTime);
    
    // Track status codes
    const statusCode = res.statusCode.toString();
    requestMetrics.statusCodes[statusCode] = (requestMetrics.statusCodes[statusCode] || 0) + 1;
    
    // Keep only last 100 response times
    if (responseTimes.length > 100) {
      responseTimes.shift();
    }
    
    // Keep only last hour of timestamps
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    while (requestTimestamps.length > 0 && requestTimestamps[0] < oneHourAgo) {
      requestTimestamps.shift();
    }
    
    // Calculate requests per minute
    const oneMinuteAgo = new Date(Date.now() - 60 * 1000);
    const recentRequests = requestTimestamps.filter(timestamp => timestamp > oneMinuteAgo);
    requestMetrics.requestsPerMinute = recentRequests.length;
    
    // Calculate average response time
    if (responseTimes.length > 0) {
      requestMetrics.averageResponseTime = responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length;
    }
    
    originalEnd.call(this, chunk);
  };
  
  next();
};

// step 8: use monitoring middleware
app.use(monitoringMiddleware);

// step 9: system metrics collection
const collectSystemMetrics = () => {
  const metrics: SystemMetrics = {
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    cpu: process.cpuUsage().user / 1000000, // Convert to seconds
    timestamp: new Date()
  };
  
  systemMetrics.push(metrics);
  
  // Keep only last 100 metrics
  if (systemMetrics.length > 100) {
    systemMetrics.shift();
  }
};

// Collect metrics every 30 seconds
setInterval(collectSystemMetrics, 30000);

// step 10: create the root endpoint
app.get('/', (_req: Request, res: Response) => {
  res.json({
    message: '📊 Express Server Monitoring',
    monitoring: {
      dashboard: 'http://localhost:4000/status',
      endpoints: {
        'GET /health': 'Health check endpoint',
        'GET /metrics': 'Get current metrics',
        'GET /metrics/system': 'Get system metrics',
        'GET /metrics/requests': 'Get request metrics',
        'GET /load-test': 'Generate load for testing'
      }
    },
    features: [
      'Real-time CPU monitoring',
      'Memory usage tracking',
      'Response time analysis',
      'Request rate monitoring',
      'Status code distribution',
      'Health checks'
    ]
  });
});

// step 11: health check endpoint
app.get('/health', (_req: Request, res: Response) => {
  const health = {
    status: '✅ Healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    version: process.version,
    environment: process.env.NODE_ENV || 'development'
  };
  
  res.json(health);
});

// step 12: metrics endpoints
app.get('/metrics', (_req: Request, res: Response) => {
  const currentMetrics = {
    system: systemMetrics[systemMetrics.length - 1] || null,
    requests: requestMetrics,
    server: {
      uptime: process.uptime(),
      nodeVersion: process.version,
      platform: process.platform,
      arch: process.arch
    }
  };
  
  res.json(currentMetrics);
});

app.get('/metrics/system', (_req: Request, res: Response) => {
  res.json({
    metrics: systemMetrics,
    summary: {
      totalSamples: systemMetrics.length,
      averageMemoryUsage: systemMetrics.length > 0 
        ? systemMetrics.reduce((sum, m) => sum + m.memory.heapUsed, 0) / systemMetrics.length
        : 0,
      peakMemoryUsage: systemMetrics.length > 0
        ? Math.max(...systemMetrics.map(m => m.memory.heapUsed))
        : 0
    }
  });
});

app.get('/metrics/requests', (_req: Request, res: Response) => {
  res.json({
    metrics: requestMetrics,
    recentResponseTimes: responseTimes.slice(-20),
    responseTimePercentiles: {
      p50: getPercentile(responseTimes, 50),
      p90: getPercentile(responseTimes, 90),
      p95: getPercentile(responseTimes, 95),
      p99: getPercentile(responseTimes, 99)
    }
  });
});

// step 13: utility function for percentiles
function getPercentile(arr: number[], percentile: number): number {
  if (arr.length === 0) return 0;
  
  const sorted = [...arr].sort((a, b) => a - b);
  const index = Math.ceil((percentile / 100) * sorted.length) - 1;
  return sorted[index] || 0;
}

// step 14: load testing endpoint
app.get('/load-test', async (_req: Request, res: Response) => {
  // Simulate some CPU intensive work
  const start = Date.now();
  let result = 0;
  
  for (let i = 0; i < 1000000; i++) {
    result += Math.sqrt(i);
  }
  
  const duration = Date.now() - start;
  
  res.json({
    message: '🔥 Load test completed',
    duration: `${duration}ms`,
    result: Math.floor(result),
    timestamp: new Date().toISOString()
  });
});

// step 15: slow endpoint for testing
app.get('/slow', async (_req: Request, res: Response) => {
  const delay = Math.random() * 2000 + 500; // 500-2500ms delay
  
  await new Promise(resolve => setTimeout(resolve, delay));
  
  res.json({
    message: '🐌 Slow response',
    delay: `${Math.floor(delay)}ms`,
    timestamp: new Date().toISOString()
  });
});

// step 16: error endpoint for testing
app.get('/error', (_req: Request, res: Response, next: NextFunction) => {
  const shouldError = Math.random() > 0.5;
  
  if (shouldError) {
    const error = new Error('Random error for testing monitoring');
    return next(error);
  }
  
  res.json({
    message: '✅ No error this time',
    timestamp: new Date().toISOString()
  });
});

// step 17: error handling middleware
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  res.status(500).json({
    error: '❌ Internal server error',
    message: err.message,
    timestamp: new Date().toISOString()
  });
});

// step 18: start the server
app.listen(4000, () => {
  console.log('🚀 Monitoring server running at http://localhost:4000');
  console.log('📊 Monitoring dashboard available at http://localhost:4000/status');
  console.log('🏥 Health check at http://localhost:4000/health');
  
  // Collect initial metrics
  collectSystemMetrics();
});
