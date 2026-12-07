import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export const telegramMessages = mysqlTable("telegramMessages", {
  id: int("id").autoincrement().primaryKey(),
  telegramMessageId: varchar("telegramMessageId", { length: 64 }).notNull().unique(),
  chatId: varchar("chatId", { length: 64 }).notNull(),
  senderName: varchar("senderName", { length: 160 }),
  text: text("text").notNull(),
  messageDate: timestamp("messageDate").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const chatInsights = mysqlTable("chatInsights", {
  id: int("id").autoincrement().primaryKey(),
  chatId: varchar("chatId", { length: 64 }).notNull().unique(),
  messageCount: int("messageCount").default(0).notNull(),
  topTopics: text("topTopics").notNull(),
  mood: varchar("mood", { length: 32 }).notNull(),
  activeWindow: varchar("activeWindow", { length: 64 }).notNull(),
  recurringPhrase: varchar("recurringPhrase", { length: 160 }),
  summary: text("summary").notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type TelegramMessage = typeof telegramMessages.$inferSelect;
export type ChatInsight = typeof chatInsights.$inferSelect;
