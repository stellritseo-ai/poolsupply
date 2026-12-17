import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { connectDB } from "../db";
import { sendFirstChatMessageAdminNotification } from "../mailer";

// ── Types ─────────────────────────────────────────────────────────────────────

export interface ChatMessage {
  id: string;
  sender: "user" | "admin";
  text: string;
  timestamp: string;
}

export interface ChatSession {
  sessionId: string;
  status: "active" | "resolved";
  createdAt: string;
  updatedAt: string;
  unreadAdmin: number;
  unreadUser: number;
  messages: ChatMessage[];
  userName?: string;
  userEmail?: string;
  userPhone?: string;
  firstAlertSent?: boolean;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function toPlainSession(doc: any): ChatSession {
  return {
    sessionId: doc.sessionId,
    status: doc.status ?? "active",
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
    unreadAdmin: doc.unreadAdmin ?? 0,
    unreadUser: doc.unreadUser ?? 0,
    messages: (doc.messages ?? []) as ChatMessage[],
    userName: doc.userName,
    userEmail: doc.userEmail,
    userPhone: doc.userPhone,
    firstAlertSent: doc.firstAlertSent ?? false,
  };
}

// ── Server Functions ──────────────────────────────────────────────────────────

export const getChatSessionDb = createServerFn({ method: "POST" })
  .inputValidator(z.object({ sessionId: z.string() }))
  .handler(
    async ({
      data,
    }): Promise<{ success: boolean; session: ChatSession | null; error?: string }> => {
      try {
        const db = await connectDB();
        if (!db) return { success: true, session: null };
        const chatsCol = db.collection("chats");

        const doc = await chatsCol.findOne({ sessionId: data.sessionId });

        if (!doc) {
          return { success: true, session: null };
        }

        // Mark user messages as read (admin replied, user opened chat)
        if (doc.unreadUser > 0) {
          await chatsCol.updateOne({ sessionId: data.sessionId }, { $set: { unreadUser: 0 } });
          doc.unreadUser = 0;
        }

        return { success: true, session: toPlainSession(doc) };
      } catch (e: any) {
        console.error("Failed to fetch chat session:", e);
        return { success: false, session: null, error: "Database error" };
      }
    },
  );

export const addChatMessageDb = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      sessionId: z.string(),
      message: z.object({
        id: z.string(),
        sender: z.enum(["user", "admin"]),
        text: z.string(),
        timestamp: z.string(),
      }),
      userName: z.string().optional(),
      userEmail: z.string().optional(),
      userPhone: z.string().optional(),
    }),
  )
  .handler(async ({ data }): Promise<{ success: boolean; error?: string }> => {
    try {
      const db = await connectDB();
      if (!db) return { success: false, error: "Database error" };
      const chatsCol = db.collection("chats");

      const existingDoc = await chatsCol.findOne({ sessionId: data.sessionId });
      const isUser = data.message.sender === "user";
      let isFirstVisitorMessage = false;

      if (!existingDoc) {
        if (!isUser) return { success: false, error: "Admin cannot start a session." };

        isFirstVisitorMessage = true;
        const newSession: ChatSession = {
          sessionId: data.sessionId,
          status: "active",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          unreadAdmin: 1,
          unreadUser: 0,
          messages: [data.message],
          userName: data.userName,
          userEmail: data.userEmail,
          userPhone: data.userPhone,
          firstAlertSent: true,
        };
        await chatsCol.insertOne(newSession);
      } else {
        const inc: Record<string, number> = {};
        const set: Record<string, any> = { updatedAt: new Date().toISOString() };

        if (isUser) {
          inc.unreadAdmin = 1;
          const prevUserMsgs = (existingDoc.messages || []).filter(
            (m: any) => m.sender === "user",
          );
          if (!existingDoc.firstAlertSent && prevUserMsgs.length === 0) {
            isFirstVisitorMessage = true;
            set.firstAlertSent = true;
          }
        } else {
          inc.unreadUser = 1;
          set.status = "active";
        }

        if (data.userName) set.userName = data.userName;
        if (data.userEmail) set.userEmail = data.userEmail;
        if (data.userPhone) set.userPhone = data.userPhone;

        await chatsCol.updateOne(
          { sessionId: data.sessionId },
          { $push: { messages: data.message } as any, $set: set, $inc: inc },
        );
      }

      // If this is the visitor's very first message in the chat session, trigger alert
      if (isFirstVisitorMessage) {
        const visitorName = data.userName || existingDoc?.userName || "Website Visitor";
        const visitorEmail = data.userEmail || existingDoc?.userEmail || "";
        const visitorPhone = data.userPhone || existingDoc?.userPhone || "";

        // 1. In-app admin notification
        try {
          const notifsCol = db.collection("notifications");
          await notifsCol.insertOne({
            title: `New Live Chat from ${visitorName}`,
            message: `"${data.message.text.substring(0, 80)}${data.message.text.length > 80 ? "..." : ""}"`,
            type: "chat",
            read: false,
            createdAt: new Date(),
          });
        } catch (notifErr) {
          console.error("Non-blocking error creating chat notification:", notifErr);
        }

        // 2. MUST await on Vercel Serverless so SMTP finishes before function freezes
        try {
          const emailResult = await sendFirstChatMessageAdminNotification({
            sessionId: data.sessionId,
            senderName: visitorName,
            senderEmail: visitorEmail,
            senderPhone: visitorPhone,
            messageText: data.message.text,
            timestamp: data.message.timestamp,
          });
          if (!emailResult?.success) {
            console.error("First chat admin notification email returned failure:", emailResult);
          }
        } catch (err) {
          console.error("Non-blocking error dispatching first chat email notification:", err);
        }
      }

      return { success: true };
    } catch (e: any) {
      console.error("Failed to add chat message:", e);
      return { success: false, error: "Database error" };
    }
  });

export const getAdminChatSessionsDb = createServerFn({ method: "POST" }).handler(
  async (): Promise<{ success: boolean; sessions: ChatSession[]; error?: string }> => {
    try {
      const db = await connectDB();
      if (!db) return { success: true, sessions: [] };
      const chatsCol = db.collection("chats");

      const docs = await chatsCol.find().sort({ updatedAt: -1 }).toArray();
      const sessions = docs.map(toPlainSession);

      return { success: true, sessions };
    } catch (e: any) {
      console.error("Failed to fetch admin chat sessions:", e);
      return { success: false, sessions: [], error: "Database error" };
    }
  },
);

export const resolveChatSessionDb = createServerFn({ method: "POST" })
  .inputValidator(z.object({ sessionId: z.string() }))
  .handler(async ({ data }): Promise<{ success: boolean; error?: string }> => {
    try {
      const db = await connectDB();
      if (!db) return { success: false, error: "Database error" };
      await db
        .collection("chats")
        .updateOne(
          { sessionId: data.sessionId },
          { $set: { status: "resolved", updatedAt: new Date().toISOString(), unreadAdmin: 0 } },
        );
      return { success: true };
    } catch (e: any) {
      return { success: false, error: "Database error" };
    }
  });

export const markAdminChatReadDb = createServerFn({ method: "POST" })
  .inputValidator(z.object({ sessionId: z.string() }))
  .handler(async ({ data }): Promise<{ success: boolean }> => {
    try {
      const db = await connectDB();
      if (!db) return { success: false };
      await db
        .collection("chats")
        .updateOne({ sessionId: data.sessionId }, { $set: { unreadAdmin: 0 } });
      return { success: true };
    } catch {
      return { success: false };
    }
  });

export const deleteChatSessionDb = createServerFn({ method: "POST" })
  .inputValidator(z.object({ sessionId: z.string() }))
  .handler(async ({ data }): Promise<{ success: boolean; error?: string }> => {
    try {
      const db = await connectDB();
      if (!db) return { success: false, error: "Database error" };
      await db.collection("chats").deleteOne({ sessionId: data.sessionId });
      return { success: true };
    } catch (e: any) {
      console.error("Failed to delete chat session:", e);
      return { success: false, error: "Database error" };
    }
  });
