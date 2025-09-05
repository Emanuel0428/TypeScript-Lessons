// step 1: import the required libraries
import express, { Request, Response } from "express";
import cookieParser from "cookie-parser";

// step 2: create the express app
const app = express();

// step 3: use the cookie-parser middleware
app.use(cookieParser());

// step 4: use the express.json middleware
app.use(express.json());

// step 5: create the set-cookie endpoint
app.post("/set-cookie", (req: Request, res: Response) => {
  const { name, value } = req.body as { name: string; value: string };
  res.cookie(name, value, { 
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
    httpOnly: true,
    secure: false // set to true in production with HTTPS
  });
  res.json({ message: `🍪 Cookie '${name}' set successfully` });
});

// step 6: create the get-cookies endpoint
app.get("/cookies", (req: Request, res: Response) => {
  res.json({ 
    message: "🍪 Your cookies",
    cookies: req.cookies,
    signedCookies: req.signedCookies
  });
});

// step 7: create the set-signed-cookie endpoint
app.post("/set-signed-cookie", (req: Request, res: Response) => {
  const { name, value } = req.body as { name: string; value: string };
  res.cookie(name, value, { 
    signed: true,
    maxAge: 24 * 60 * 60 * 1000,
    httpOnly: true
  });
  res.json({ message: `🔐 Signed cookie '${name}' set successfully` });
});

// step 8: create the clear-cookies endpoint
app.delete("/cookies", (req: Request, res: Response) => {
  const cookieNames = Object.keys(req.cookies);
  cookieNames.forEach(name => res.clearCookie(name));
  res.json({ message: "🗑️ All cookies cleared", cleared: cookieNames });
});

// step 9: start the server
app.listen(4000, () => console.log("🚀 Cookie server running at http://localhost:4000"));
