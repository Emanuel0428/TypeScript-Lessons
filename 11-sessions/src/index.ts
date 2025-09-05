// step 1: import the required libraries
import express, { Request, Response } from "express";
import session from "express-session";

// step 1.1: extend Session interface to include custom properties
declare module "express-session" {
  interface SessionData {
    user?: { username: string };
    visits?: number;
  }
}

// step 2: create the express app
const app = express();

// step 3: use the express.json middleware
app.use(express.json());

// step 4: configure session middleware
app.use(session({
  secret: "my-secret-key",
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, maxAge: 60000 } // 1 minute
}));

// step 5: create the login endpoint
app.post("/login", (req: Request, res: Response) => {
  const { username } = req.body as { username: string };
  req.session.user = { username };
  req.session.visits = 1;
  res.json({ message: "✅ Logged in successfully", user: username });
});

// step 6: create the profile endpoint
app.get("/profile", (req: Request, res: Response) => {
  if (!req.session.user) {
    return res.status(401).json({ error: "❌ Not authenticated" });
  }
  req.session.visits = (req.session.visits || 0) + 1;
  res.json({ 
    message: "🔐 Protected profile", 
    user: req.session.user,
    visits: req.session.visits
  });
});

// step 7: create the logout endpoint
app.post("/logout", (req: Request, res: Response) => {
  req.session.destroy((err: any) => {
    if (err) return res.status(500).json({ error: "❌ Logout failed" });
    res.json({ message: "👋 Logged out successfully" });
  });
});

// step 8: start the server
app.listen(4000, () => console.log("🚀 Session server running at http://localhost:4000"));
