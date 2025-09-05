// step 1: import the required libraries
import express, { Request, Response } from "express";
import { createClient } from "redis";

// step 2: create the express app
const app = express();

// step 3: use the express.json middleware
app.use(express.json());

// step 4: create redis client
const redisClient = createClient({
  host: 'localhost',
  port: 6379
});

// step 5: connect to redis
redisClient.on('error', (err) => console.log('❌ Redis Client Error', err));
redisClient.on('connect', () => console.log('✅ Redis Client Connected'));

// step 6: cache middleware
const cacheMiddleware = (duration: number) => {
  return async (req: Request, res: Response, next: any) => {
    const key = req.originalUrl || req.url;
    
    try {
      const cachedData = await redisClient.get(key);
      if (cachedData) {
        console.log(`🎯 Cache hit for ${key}`);
        return res.json({
          ...JSON.parse(cachedData),
          cached: true,
          timestamp: new Date().toISOString()
        });
      }
      
      console.log(`🔍 Cache miss for ${key}`);
      res.sendResponse = res.json;
      res.json = (body: any) => {
        redisClient.setEx(key, duration, JSON.stringify(body));
        res.sendResponse(body);
      };
      
      next();
    } catch (error) {
      console.error('❌ Cache error:', error);
      next();
    }
  };
};

// step 7: mock data and slow operation simulation
const users = [
  { id: 1, name: "John Doe", email: "john@example.com" },
  { id: 2, name: "Jane Smith", email: "jane@example.com" },
  { id: 3, name: "Bob Johnson", email: "bob@example.com" }
];

const simulateSlowOperation = (): Promise<any[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(users.map(user => ({
        ...user,
        processed: true,
        processedAt: new Date().toISOString()
      })));
    }, 2000); // 2 second delay
  });
};

// step 8: create the root endpoint
app.get("/", (_req: Request, res: Response) => {
  res.json({
    message: "🗄️ Express with Redis Caching",
    endpoints: {
      "GET /users": "Cached users (30s TTL)",
      "GET /users/slow": "Slow operation with caching (60s TTL)",
      "POST /cache/set": "Set custom cache",
      "GET /cache/:key": "Get cached value",
      "DELETE /cache/:key": "Delete cached value",
      "DELETE /cache": "Clear all cache"
    }
  });
});

// step 9: create cached endpoints
app.get("/users", cacheMiddleware(30), (_req: Request, res: Response) => {
  res.json({
    message: "📋 Users list",
    users,
    cached: false,
    timestamp: new Date().toISOString()
  });
});

app.get("/users/slow", cacheMiddleware(60), async (_req: Request, res: Response) => {
  console.log("🐌 Starting slow operation...");
  const processedUsers = await simulateSlowOperation();
  
  res.json({
    message: "🐌 Slow operation completed",
    users: processedUsers,
    cached: false,
    timestamp: new Date().toISOString(),
    note: "This operation takes 2 seconds without cache"
  });
});

// step 10: cache management endpoints
app.post("/cache/set", async (req: Request, res: Response) => {
  const { key, value, ttl = 300 } = req.body;
  
  if (!key || value === undefined) {
    return res.status(400).json({ error: "Key and value are required" });
  }
  
  try {
    await redisClient.setEx(key, ttl, JSON.stringify(value));
    res.json({ 
      message: `✅ Cache set for key: ${key}`,
      key,
      ttl,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to set cache" });
  }
});

app.get("/cache/:key", async (req: Request, res: Response) => {
  const { key } = req.params;
  
  try {
    const value = await redisClient.get(key);
    if (!value) {
      return res.status(404).json({ error: "Key not found in cache" });
    }
    
    const ttl = await redisClient.ttl(key);
    res.json({
      key,
      value: JSON.parse(value),
      ttl,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to get cache" });
  }
});

app.delete("/cache/:key", async (req: Request, res: Response) => {
  const { key } = req.params;
  
  try {
    const deleted = await redisClient.del(key);
    res.json({
      message: deleted ? `🗑️ Cache deleted for key: ${key}` : `Key not found: ${key}`,
      deleted: deleted > 0,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete cache" });
  }
});

app.delete("/cache", async (_req: Request, res: Response) => {
  try {
    await redisClient.flushAll();
    res.json({
      message: "🧹 All cache cleared",
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to clear cache" });
  }
});

// step 11: start the server
async function startServer() {
  try {
    await redisClient.connect();
    
    app.listen(4000, () => {
      console.log('🚀 Redis caching server running at http://localhost:4000');
      console.log('🗄️ Make sure Redis is running on localhost:6379');
    });
  } catch (error) {
    console.error('❌ Failed to connect to Redis:', error);
    process.exit(1);
  }
}

startServer();
