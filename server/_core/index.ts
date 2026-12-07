import "dotenv/config";
import express from "express";
import { createServer } from "http";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { publicPlatformScript } from "./publicConfig";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import { saveTelegramMessage } from "../db";

async function startServer() {
  const app = express();
  const server = createServer(app);
  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
  app.post("/api/telegram/webhook", async (req, res) => {
    const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
    if (secret && req.header("x-telegram-bot-api-secret-token") !== secret) return res.status(401).json({ ok: false });
    const message = req.body?.message;
    const text = message?.text?.trim();
    if (!message || !text) return res.json({ ok: true, ignored: true });
    try {
      await saveTelegramMessage({
        telegramMessageId: String(message.message_id),
        chatId: String(message.chat?.id ?? process.env.TELEGRAM_CHAT_ID ?? "unknown"),
        senderName: [message.from?.first_name, message.from?.last_name].filter(Boolean).join(" ") || undefined,
        text,
        messageDate: new Date((message.date ?? Math.floor(Date.now() / 1000)) * 1000),
      });
      res.json({ ok: true });
    } catch (error) {
      console.error("[Telegram] Webhook processing failed", error);
      res.status(500).json({ ok: false });
    }
  });
  app.get("/api/platform/config.js", (_req, res) => {
    res.set("Cache-Control", "no-store").type("application/javascript").send(publicPlatformScript());
  });
  registerOAuthRoutes(app);
  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const port = Number(process.env.PORT || "3000");
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid PORT");
  server.on("error", error => { console.error("Server failed:", error.message); process.exit(1); });
  server.listen(port, "0.0.0.0", () => console.log(`Server listening on port ${port}`));
}

startServer().catch(error => { console.error(error); process.exit(1); });
