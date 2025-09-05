// step 1: import the required libraries
import express, { Request, Response, NextFunction } from "express";

// step 2: create the express app
const app = express();

// step 3: create the error route
app.get("/error", (_req: Request, _res: Response, next: NextFunction) => {
  next(new Error("Something went wrong!"));
});

// step 4: create the error handling middleware
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error("❌ Error:", err.message);
  res.status(500).send({ error: err.message });
});

// step 5: start the server
app.listen(4000, () => console.log("🚀 Error handling server at http://localhost:4000"));
