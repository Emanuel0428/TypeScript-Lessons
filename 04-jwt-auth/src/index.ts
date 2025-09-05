// step 1: import the required libraries
import express, { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

// step 1.1: extend Request interface to include user property
declare global {
  namespace Express {
    interface Request {
      user?: { username: string };
    }
  }
}

// step 2: create the express app
const app = express();

// step 3: use the express.json middleware
app.use(express.json());

// step 4: create the login endpoint
app.post("/login", (req: Request, res: Response) => {
  const { username } = req.body as { username: string };
  const token = jwt.sign({ username }, process.env.JWT_SECRET!, { expiresIn: "1h" });
  res.json({ token });
});

// step 5: create the middleware to verify token
function authenticateToken(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) return res.sendStatus(401);

  jwt.verify(token, process.env.JWT_SECRET!, (err: jwt.VerifyErrors | null, decoded: any) => {
    if (err) return res.sendStatus(403);
    req.user = decoded as { username: string };
    next();
  });
}

// step 6: create the protected endpoint
app.get("/protected", authenticateToken, (req: Request, res: Response) => {
  res.json({ message: "✅ Protected data", user: req.user });
});

// step 7: start the server
app.listen(4000, () => console.log("🚀 JWT server running at http://localhost:4000"));
