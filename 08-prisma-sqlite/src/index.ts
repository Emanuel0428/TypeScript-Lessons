// step 1: import the required libraries
import express, { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";

// step 2: create the express app
const app = express();

// step 3: use the express.json middleware
app.use(express.json());

// step 4: create the prisma client
const prisma = new PrismaClient();

// step 5: create the posts endpoint
app.get("/posts", async (_req: Request, res: Response) => {
  const posts = await prisma.post.findMany();
  res.json(posts);
});

// step 6: create the posts endpoint
app.post("/posts", async (req: Request, res: Response) => {
  const { title } = req.body as { title: string };
  const post = await prisma.post.create({ data: { title } });
  res.json(post);
});

// step 7: start the server
app.listen(4000, () => console.log("🚀 Prisma API at http://localhost:4000"));
