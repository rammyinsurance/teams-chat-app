import express from "express";
import http from "node:http";
import path from "node:path";
import { Server } from "socket.io";
import { initSchema } from "./db/pool";
import { registerChatGateway } from "./sockets/chatGateway";
import { messagesRouter } from "./routes/messages";

const app = express();
const httpServer = http.createServer(app);
const io = new Server(httpServer);

const PORT = process.env.PORT ?? 3000;
const webDist = path.join(__dirname, "..", "..", "web", "dist");

app.get("/healthz", (_req, res) => {
  res.json({ status: "ok" });
});

app.use(messagesRouter);
app.use(express.static(webDist));

app.use((_req, res) => {
  res.sendFile(path.join(webDist, "index.html"));
});

registerChatGateway(io);

initSchema()
  .then(() => {
    httpServer.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to initialize database schema", err);
    process.exit(1);
  });
