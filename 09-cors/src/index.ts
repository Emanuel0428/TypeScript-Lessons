// step 1: import the required libraries
import express, { Request, Response } from "express";
import cors from "cors";

// step 2: create the express app
const app = express();

// step 3: use the cors middleware
app.use(cors({ origin: "http://localhost:3000" }));

// step 4: create the root endpoint
app.get("/", (_req: Request, res: Response) => res.send("CORS enabled for http://localhost:3000"));

// step 5: start the server
app.listen(4000, () => console.log("🚀 CORS server running at http://localhost:4000"));
