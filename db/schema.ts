import { jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const appState = pgTable("app_state", {
  key: text().primaryKey(),
  data: jsonb().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});
