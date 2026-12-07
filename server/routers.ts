import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { getChatSnapshot } from "./db";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),
  insights: router({
    snapshot: publicProcedure.query(async () => {
      const snapshot = await getChatSnapshot(process.env.TELEGRAM_CHAT_ID || "demo");
      const demoInsight = { messageCount: 48, topTopics: JSON.stringify(["Planning", "Ideas", "Work"]), mood: "Upbeat", activeWindow: "Evening", recurringPhrase: "build", summary: "You tend to turn loose ideas into concrete plans in the evening. Your recent tone is upbeat, with planning and creative work showing up most often." };
      return { ...snapshot, insight: snapshot.insight ?? demoInsight, connected: Boolean(process.env.TELEGRAM_BOT_TOKEN), hasData: snapshot.messages.length > 0 };
    }),
  }),
});

export type AppRouter = typeof appRouter;
