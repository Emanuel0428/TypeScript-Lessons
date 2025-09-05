// step 1: import the required libraries
import express, { Request, Response, NextFunction } from "express";

// step 2: create the express app
const app = express();

// step 3: create the custom logging middleware
function logger(req: Request, _res: Response, next: NextFunction) {
  console.log(`📥 ${req.method} ${req.url}`);
  next();
}

// step 4: use the custom logging middleware
app.use(logger);

// step 5: create the root endpoint
app.get("/", (_req: Request, res: Response) => res.send("Hello with middleware!"));

// step 6: start the server
app.listen(4000, () => console.log("🚀 Server running on http://localhost:4000"));
