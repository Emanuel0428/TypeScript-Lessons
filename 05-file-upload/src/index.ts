// step 1: import the required libraries
import express, { Request, Response } from "express";
import multer from "multer";

// step 2: create the express app
const app = express();

// step 3: create the multer instance
const upload = multer({ dest: "uploads/" });

// step 4: create the upload endpoint
app.post("/upload", upload.single("file"), (req: Request, res: Response) => {
  res.json({ file: req.file });
});

// step 5: start the server
app.listen(4000, () => console.log("🚀 File upload server at http://localhost:4000"));
