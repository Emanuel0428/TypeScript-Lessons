// step 1: import the required libraries
import express, { Response, Request } from "express";
import { WebSocketServer, WebSocket, Data } from "ws";
import http from "http";

// step 2: create the express app
const app = express();

// step 3: create the http server
const server = http.createServer(app);

// step 4: create the websocket server
const wss = new WebSocketServer({ server });

// step 5: handle client connections
wss.on("connection", (ws: WebSocket) => {
  console.log("🔌 Client connected");
  ws.on("message", (message: Data) => {
    console.log("📩 Received:", message.toString());
    ws.send(`Echo: ${message}`);
  });
});

// step 5: create the root endpoint
app.get("/", (_req: Request, res: Response) => res.send("WebSocket server running..."));

// step 6: start the server
server.listen(4000, () => console.log("🚀 Server + WS at http://localhost:4000"));
