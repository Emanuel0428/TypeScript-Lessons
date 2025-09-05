// step 1: import the required libraries
import express, { Request, Response } from "express";
import { z } from "zod";

// step 2: create the express app
const app = express();

// step 3: use the express.json middleware
app.use(express.json());

// step 4: create the user schema
const userSchema = z.object({
  name: z.string(),
  age: z.number().min(18),
});

// step 5: create the users endpoint
app.post("/users", (req: Request, res: Response) => {
  const parsed = userSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json(parsed.error.errors);
  res.json({ message: "✅ User created", user: parsed.data });
});

// step 6: start the server
app.listen(4000, () => console.log("🚀 Validation server at http://localhost:4000"));
