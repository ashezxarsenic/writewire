import { pgTable, text, boolean, integer, timestamp } from "drizzle-orm/pg-core";

export const filesAndFolders = pgTable("files_and_folders", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  isFolder: boolean("is_folder").notNull().default(false),
  parentId: text("parent_id"), // null for root
  content: text("content").default(""),
  icon: text("icon").default(""),
  orderIndex: integer("order_index").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const plannerEntries = pgTable("planner_entries", {
  id: text("id").primaryKey(),
  month: text("month").notNull(), // e.g. "January", "February", etc.
  day: integer("day").notNull().default(1),
  title: text("title").notNull(),
  content: text("content").default(""),
  completed: boolean("completed").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const assets = pgTable("assets", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull().default("image"), // "image", "video", "audio", "file"
  url: text("url").notNull(),
  size: text("size").default(""),
  createdAt: timestamp("created_at").defaultNow(),
});

export const snippets = pgTable("snippets", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  language: text("language").notNull().default("html"), // html, css, js
  code: text("code").notNull(),
  description: text("description").default(""),
  createdAt: timestamp("created_at").defaultNow(),
});

export const themes = pgTable("themes", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  isActive: boolean("is_active").default(false),
  settings: text("settings").notNull(), // JSON representation of theme customizations
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const customCommands = pgTable("custom_commands", {
  id: text("id").primaryKey(),
  label: text("label").notNull(),
  description: text("description").default(""),
  category: text("category").default("Custom"),
  snippet: text("snippet").notNull(), // HTML / CSS / Markdown / Bullet block template
  createdAt: timestamp("created_at").defaultNow(),
});
