// step 1: import the required libraries
import express, { Request, Response } from "express";
import { createServer } from "http";
import { Server } from "socket.io";

// step 2: create the express app
const app = express();
const httpServer = createServer(app);

// step 3: create socket.io server
const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// step 4: use express.json middleware
app.use(express.json());

// step 5: define interfaces
interface User {
  id: string;
  username: string;
  room: string;
}

interface Message {
  id: string;
  username: string;
  room: string;
  message: string;
  timestamp: Date;
}

// step 6: store connected users and messages
const connectedUsers = new Map<string, User>();
const messages: Message[] = [];

// step 7: socket.io connection handling
io.on("connection", (socket) => {
  console.log(`🔌 User connected: ${socket.id}`);

  // Join room event
  socket.on("join-room", (data: { username: string; room: string }) => {
    const { username, room } = data;
    
    // Store user info
    connectedUsers.set(socket.id, { id: socket.id, username, room });
    
    // Join the room
    socket.join(room);
    
    // Notify room about new user
    socket.to(room).emit("user-joined", { username, room });
    
    // Send room info to user
    const roomUsers = Array.from(connectedUsers.values()).filter(user => user.room === room);
    socket.emit("room-info", { room, users: roomUsers });
    
    console.log(`👤 ${username} joined room: ${room}`);
  });

  // Send message event
  socket.on("send-message", (data: { message: string }) => {
    const user = connectedUsers.get(socket.id);
    if (!user) return;

    const messageObj: Message = {
      id: Date.now().toString(),
      username: user.username,
      room: user.room,
      message: data.message,
      timestamp: new Date()
    };

    messages.push(messageObj);
    
    // Send message to all users in the room
    io.to(user.room).emit("new-message", messageObj);
    
    console.log(`💬 Message from ${user.username} in ${user.room}: ${data.message}`);
  });

  // Typing indicator
  socket.on("typing", () => {
    const user = connectedUsers.get(socket.id);
    if (user) {
      socket.to(user.room).emit("user-typing", { username: user.username });
    }
  });

  socket.on("stop-typing", () => {
    const user = connectedUsers.get(socket.id);
    if (user) {
      socket.to(user.room).emit("user-stop-typing", { username: user.username });
    }
  });

  // Disconnect event
  socket.on("disconnect", () => {
    const user = connectedUsers.get(socket.id);
    if (user) {
      socket.to(user.room).emit("user-left", { username: user.username });
      connectedUsers.delete(socket.id);
      console.log(`👋 ${user.username} left room: ${user.room}`);
    }
    console.log(`🔌 User disconnected: ${socket.id}`);
  });
});

// step 8: REST API endpoints
app.get("/", (_req: Request, res: Response) => {
  res.json({
    message: "💬 Real-time Chat with Socket.IO",
    connectedUsers: connectedUsers.size,
    features: [
      "Real-time messaging",
      "Room-based chat",
      "Typing indicators",
      "User join/leave notifications"
    ],
    socketEvents: {
      client: ["join-room", "send-message", "typing", "stop-typing"],
      server: ["user-joined", "user-left", "new-message", "user-typing", "user-stop-typing", "room-info"]
    }
  });
});

app.get("/stats", (_req: Request, res: Response) => {
  const rooms = new Map<string, number>();
  
  connectedUsers.forEach(user => {
    rooms.set(user.room, (rooms.get(user.room) || 0) + 1);
  });

  res.json({
    connectedUsers: connectedUsers.size,
    totalMessages: messages.length,
    rooms: Object.fromEntries(rooms),
    recentMessages: messages.slice(-10)
  });
});

app.get("/messages/:room", (req: Request, res: Response) => {
  const { room } = req.params;
  const roomMessages = messages.filter(msg => msg.room === room);
  
  res.json({
    room,
    messages: roomMessages,
    count: roomMessages.length
  });
});

// step 9: broadcast message via REST API
app.post("/broadcast", (req: Request, res: Response) => {
  const { room, message } = req.body;
  
  if (!room || !message) {
    return res.status(400).json({ error: "Room and message are required" });
  }

  const broadcastMessage: Message = {
    id: Date.now().toString(),
    username: "System",
    room,
    message,
    timestamp: new Date()
  };

  messages.push(broadcastMessage);
  io.to(room).emit("new-message", broadcastMessage);
  
  res.json({ 
    message: "📢 Message broadcasted",
    broadcast: broadcastMessage
  });
});

// step 10: start the server
const PORT = process.env.PORT || 4000;
httpServer.listen(PORT, () => {
  console.log(`🚀 Socket.IO server running at http://localhost:${PORT}`);
  console.log(`💬 Connect to socket at ws://localhost:${PORT}`);
});
