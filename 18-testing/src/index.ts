// step 1: import the required libraries
import express, { Request, Response } from "express";

// step 2: create the express app
const app = express();

// step 3: use the express.json middleware
app.use(express.json());

// step 4: define interfaces
interface User {
  id: number;
  name: string;
  email: string;
}

// step 5: mock data
let users: User[] = [
  { id: 1, name: "John Doe", email: "john@example.com" },
  { id: 2, name: "Jane Smith", email: "jane@example.com" }
];

// step 6: utility functions
export const findUserById = (id: number): User | undefined => {
  return users.find(user => user.id === id);
};

export const createUser = (name: string, email: string): User => {
  const newUser: User = {
    id: users.length + 1,
    name,
    email
  };
  users.push(newUser);
  return newUser;
};

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// step 7: create the root endpoint
app.get("/", (_req: Request, res: Response) => {
  res.json({ 
    message: "🧪 Express API with Testing",
    endpoints: ["/users", "/users/:id", "POST /users"],
    testing: "Run 'npm test' to execute tests"
  });
});

// step 8: create the users endpoints
app.get("/users", (_req: Request, res: Response) => {
  res.json(users);
});

app.get("/users/:id", (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  const user = findUserById(id);
  
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }
  
  res.json(user);
});

app.post("/users", (req: Request, res: Response) => {
  const { name, email } = req.body;
  
  if (!name || !email) {
    return res.status(400).json({ error: "Name and email are required" });
  }
  
  if (!validateEmail(email)) {
    return res.status(400).json({ error: "Invalid email format" });
  }
  
  const newUser = createUser(name, email);
  res.status(201).json(newUser);
});

// step 9: create health check endpoint
app.get("/health", (_req: Request, res: Response) => {
  res.json({ 
    status: "✅ OK",
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// step 10: export app for testing
export default app;

// step 11: start the server only if not in test environment
if (process.env.NODE_ENV !== 'test') {
  const PORT = process.env.PORT || 4000;
  app.listen(PORT, () => {
    console.log(`🚀 Testing server running at http://localhost:${PORT}`);
  });
}
