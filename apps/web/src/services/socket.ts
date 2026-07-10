import { io, type Socket } from "socket.io-client";

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    socket = io({ autoConnect: true });
  }
  return socket;
}

export interface ChatMessage {
  id: number;
  senderName: string;
  senderUpn: string | null;
  text: string;
  createdAt: string;
}

export interface OutgoingMessage {
  senderName: string;
  senderUpn?: string;
  text: string;
}
