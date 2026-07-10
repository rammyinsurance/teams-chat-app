import type { Server, Socket } from "socket.io";
import { pool } from "../db/pool";

export const GLOBAL_ROOM = "general";

const MAX_MESSAGE_LENGTH = 4000;

interface IncomingMessage {
  senderName: string;
  senderUpn?: string;
  text: string;
}

function isValidIncomingMessage(payload: unknown): payload is IncomingMessage {
  if (typeof payload !== "object" || payload === null) return false;
  const p = payload as Record<string, unknown>;
  return (
    typeof p.senderName === "string" &&
    p.senderName.trim().length > 0 &&
    typeof p.text === "string" &&
    p.text.trim().length > 0 &&
    p.text.length <= MAX_MESSAGE_LENGTH &&
    (p.senderUpn === undefined || typeof p.senderUpn === "string")
  );
}

export function registerChatGateway(io: Server) {
  io.on("connection", (socket: Socket) => {
    socket.join(GLOBAL_ROOM);

    socket.on("message:send", async (payload: unknown) => {
      if (!isValidIncomingMessage(payload)) {
        socket.emit("message:error", { message: "Invalid message payload" });
        return;
      }

      const result = await pool.query(
        `INSERT INTO messages (room, sender_name, sender_upn, text)
         VALUES ($1, $2, $3, $4)
         RETURNING id, sender_name, sender_upn, text, created_at`,
        [GLOBAL_ROOM, payload.senderName.trim(), payload.senderUpn ?? null, payload.text.trim()],
      );

      const row = result.rows[0];
      io.to(GLOBAL_ROOM).emit("message:new", {
        id: row.id,
        senderName: row.sender_name,
        senderUpn: row.sender_upn,
        text: row.text,
        createdAt: row.created_at,
      });
    });
  });
}
