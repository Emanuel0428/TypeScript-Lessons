// step 1: import the required libraries
import express, { Request, Response } from "express";
import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";

// step 2: configure environment variables
dotenv.config();

// step 3: create the express app
const app = express();
app.use(express.json());

// step 4: create the supabase client
const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_KEY!);

// step 5: create the users endpoint
app.get("/users", async (_req: Request, res: Response) => {
  const { data, error } = await supabase.from("users").select("*");
  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
});

// step 6: create the users endpoint
app.post("/users", async (req: Request, res: Response) => {
  const { name } = req.body as { name: string };
  const { data, error } = await supabase.from("users").insert([{ name }]);
  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
});

// step 7: start the server
app.listen(process.env.PORT || 4000, () => {
  console.log(`🚀 Server running on http://localhost:${process.env.PORT || 4000}`);
});
