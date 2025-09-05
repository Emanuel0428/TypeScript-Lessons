// step 1: import the required libraries
import express, { Request, Response } from "express";

// step 2: create the express app
const app = express();

// step 3: use the express.json middleware
app.use(express.json());

// step 4: define interfaces
interface ContainerInfo {
  hostname: string;
  platform: string;
  nodeVersion: string;
  uptime: number;
  memoryUsage: NodeJS.MemoryUsage;
  environment: string;
}

interface HealthStatus {
  status: 'healthy' | 'unhealthy';
  timestamp: string;
  checks: {
    memory: boolean;
    disk: boolean;
    network: boolean;
  };
}

// step 5: utility functions
const getContainerInfo = (): ContainerInfo => {
  return {
    hostname: require('os').hostname(),
    platform: process.platform,
    nodeVersion: process.version,
    uptime: process.uptime(),
    memoryUsage: process.memoryUsage(),
    environment: process.env.NODE_ENV || 'development'
  };
};

const performHealthChecks = (): HealthStatus => {
  const memory = process.memoryUsage();
  const memoryUsagePercent = (memory.heapUsed / memory.heapTotal) * 100;
  
  return {
    status: memoryUsagePercent < 90 ? 'healthy' : 'unhealthy',
    timestamp: new Date().toISOString(),
    checks: {
      memory: memoryUsagePercent < 90,
      disk: true, // Simplified check
      network: true // Simplified check
    }
  };
};

// step 6: create the root endpoint
app.get('/', (_req: Request, res: Response) => {
  const containerInfo = getContainerInfo();
  
  res.json({
    message: '🐳 Express app running in Docker',
    container: containerInfo,
    docker: {
      image: 'express-typescript-app',
      port: process.env.PORT || 4000,
      exposed: '4000:4000'
    },
    endpoints: {
      'GET /health': 'Container health check',
      'GET /info': 'Detailed container information',
      'GET /env': 'Environment variables',
      'POST /data': 'Test data processing',
      'GET /stress': 'CPU stress test'
    },
    instructions: {
      build: 'docker build -t express-docker .',
      run: 'docker run -p 4000:4000 express-docker',
      runDetached: 'docker run -d -p 4000:4000 --name my-express-app express-docker'
    }
  });
});

// step 7: health check endpoint (important for Docker)
app.get('/health', (_req: Request, res: Response) => {
  const healthStatus = performHealthChecks();
  
  if (healthStatus.status === 'healthy') {
    res.status(200).json({
      ...healthStatus,
      message: '✅ Container is healthy'
    });
  } else {
    res.status(503).json({
      ...healthStatus,
      message: '❌ Container is unhealthy'
    });
  }
});

// step 8: detailed container info
app.get('/info', (_req: Request, res: Response) => {
  const containerInfo = getContainerInfo();
  
  res.json({
    container: containerInfo,
    process: {
      pid: process.pid,
      ppid: process.ppid,
      argv: process.argv,
      execPath: process.execPath
    },
    system: {
      arch: process.arch,
      cpus: require('os').cpus().length,
      totalmem: require('os').totalmem(),
      freemem: require('os').freemem(),
      loadavg: require('os').loadavg()
    },
    docker: {
      isInContainer: require('fs').existsSync('/.dockerenv'),
      cgroup: require('fs').existsSync('/proc/self/cgroup')
    }
  });
});

// step 9: environment variables endpoint
app.get('/env', (_req: Request, res: Response) => {
  // Filter sensitive environment variables
  const safeEnvVars = Object.keys(process.env)
    .filter(key => !key.toLowerCase().includes('secret') && 
                   !key.toLowerCase().includes('password') &&
                   !key.toLowerCase().includes('token'))
    .reduce((obj: any, key) => {
      obj[key] = process.env[key];
      return obj;
    }, {});
  
  res.json({
    message: '🌍 Environment variables (filtered for security)',
    environment: safeEnvVars,
    nodeEnv: process.env.NODE_ENV,
    port: process.env.PORT,
    total: Object.keys(process.env).length,
    showing: Object.keys(safeEnvVars).length
  });
});

// step 10: data processing endpoint
app.post('/data', (req: Request, res: Response) => {
  const { data } = req.body;
  
  if (!data) {
    return res.status(400).json({ error: 'Data field is required' });
  }
  
  // Simulate data processing
  const processed = {
    original: data,
    processed: Array.isArray(data) ? data.map((item: any) => ({
      ...item,
      processed: true,
      timestamp: new Date().toISOString(),
      container: require('os').hostname()
    })) : {
      ...data,
      processed: true,
      timestamp: new Date().toISOString(),
      container: require('os').hostname()
    }
  };
  
  res.json({
    message: '⚙️ Data processed successfully',
    result: processed,
    processedBy: require('os').hostname()
  });
});

// step 11: stress test endpoint (for container monitoring)
app.get('/stress', (_req: Request, res: Response) => {
  const startTime = Date.now();
  const duration = 5000; // 5 seconds
  
  // CPU intensive task
  let counter = 0;
  const endTime = startTime + duration;
  
  while (Date.now() < endTime) {
    counter += Math.sqrt(Math.random());
  }
  
  const actualDuration = Date.now() - startTime;
  
  res.json({
    message: '🔥 CPU stress test completed',
    duration: `${actualDuration}ms`,
    operations: counter,
    container: require('os').hostname(),
    memoryAfter: process.memoryUsage(),
    timestamp: new Date().toISOString()
  });
});

// step 12: graceful shutdown handling
const gracefulShutdown = (signal: string) => {
  console.log(`🔄 Received ${signal}. Shutting down gracefully...`);
  
  // Close server
  server.close(() => {
    console.log('✅ HTTP server closed');
    process.exit(0);
  });
  
  // Force close after 10 seconds
  setTimeout(() => {
    console.log('❌ Forcing shutdown');
    process.exit(1);
  }, 10000);
};

// step 13: handle shutdown signals
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// step 14: start the server
const PORT = process.env.PORT || 4000;
const server = app.listen(PORT, () => {
  console.log(`🚀 Docker Express server running at http://localhost:${PORT}`);
  console.log(`🐳 Container hostname: ${require('os').hostname()}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
});
