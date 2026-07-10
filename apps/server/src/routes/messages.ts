import { Router } from "express";
import { pool } from "../db/pool";
import { GLOBAL_ROOM } from "../sockets/chatGateway";

export const messagesRouter = Router();

messagesRouter.get("/api/messages", async (_req, res) => {
  const result = await pool.query(
    `SELECT id, sender_name, sender_upn, text, created_at
     FROM messages
     WHERE room = $1
     ORDER BY created_at ASC
     LIMIT 200`,
    [GLOBAL_ROOM],
  );
  res.json(
    result.rows.map((row) => ({
      id: row.id,
      senderName: row.sender_name,
      senderUpn: row.sender_upn,
      text: row.text,
      createdAt: row.created_at,
    })),
  );
});
