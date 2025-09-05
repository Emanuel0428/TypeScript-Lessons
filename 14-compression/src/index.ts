// step 1: import the required libraries
import express, { Request, Response } from "express";
import compression from "compression";

// step 2: create the express app
const app = express();

// step 3: use compression middleware
app.use(compression({
  level: 6, // compression level (0-9)
  threshold: 1024, // only compress if response is larger than 1KB
  filter: (req: Request, res: Response) => {
    if (req.headers['x-no-compression']) {
      return false;
    }
    return compression.filter(req, res);
  }
}));

// step 4: use the express.json middleware
app.use(express.json());

// step 5: create the large data endpoint
app.get("/large-data", (_req: Request, res: Response) => {
  const largeObject = {
    message: "📦 This is a large response that will be compressed",
    data: Array.from({ length: 1000 }, (_, i) => ({
      id: i,
      name: `Item ${i}`,
      description: `This is a detailed description for item number ${i}. It contains lots of text to make the response larger and demonstrate compression benefits.`,
      metadata: {
        created: new Date().toISOString(),
        updated: new Date().toISOString(),
        tags: [`tag-${i}`, `category-${i % 10}`, `type-${i % 5}`]
      }
    })),
    stats: {
      totalItems: 1000,
      compression: "gzip enabled",
      estimatedSize: "~100KB uncompressed"
    }
  };
  res.json(largeObject);
});

// step 6: create the compression info endpoint
app.get("/compression-info", (req: Request, res: Response) => {
  res.json({
    message: "🗜️ Compression middleware active",
    headers: {
      "Accept-Encoding": req.headers["accept-encoding"] || "none",
      "User-Agent": req.headers["user-agent"] || "unknown"
    },
    compressionSettings: {
      level: 6,
      threshold: "1KB",
      algorithms: ["gzip", "deflate", "br"]
    }
  });
});

// step 7: create the no-compression endpoint
app.get("/no-compression", (req: Request, res: Response) => {
  res.set('x-no-compression', '1');
  res.json({
    message: "🚫 This response will not be compressed",
    reason: "x-no-compression header set",
    data: "Small response that doesn't need compression"
  });
});

// step 8: start the server
app.listen(4000, () => console.log("🚀 Compression server running at http://localhost:4000"));
