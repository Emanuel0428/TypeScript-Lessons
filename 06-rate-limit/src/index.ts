// step 1: import the required libraries
import express, { Request, Response } from "express";
import rateLimit from "express-rate-limit";

// step 2: create the express app
const app = express();

// step 3: create the rate limiter
const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  message: "⚠️ Too many requests, try again later.",
});

// step 4: use the rate limiter
app.use(limiter);

// step 5: create the root endpoint
app.get("/", (_req: Request, res: Response) => res.send("Hello with rate limiting!"));

// step 6: start the server
app.listen(4000, () => console.log("🚀 Server running at http://localhost:4000"));
