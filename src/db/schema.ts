import { relations } from "drizzle-orm";
import { index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import bs58 from "bs58";
import { uuidv7 } from "uuidv7";

function uuidToBytes(uuid: string): Uint8Array {
  const hex = uuid.replace(/-/g, "");
  const bytes = new Uint8Array(hex.length / 2);

  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = Number.parseInt(hex.slice(i, i + 2), 16);
  }

  return bytes;
}

export function encodeUuidToBase58(uuid: string): string {
  return bs58.encode(uuidToBytes(uuid));
}

export function createId(): string {
  return encodeUuidToBase58(uuidv7());
}

export const users = sqliteTable("users", {
  id: text("id").primaryKey().$defaultFn(createId),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  nickname: text("nickname"),
  bio: text("bio"),
  sysrole: text("sysrole").notNull().default("normal").$type<"admin" | "normal">(),
  createdAt: integer("created_at").notNull().$defaultFn(() => Date.now()),
});

export const channels = sqliteTable("channels", {
  id: text("id").primaryKey().$defaultFn(createId),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description"),
  approvalStatus: text("approval_status")
    .notNull()
    .default("draft")
    .$type<"draft" | "pending" | "approved" | "rejected">(),
  createdAt: integer("created_at").notNull().$defaultFn(() => Date.now()),
  updatedAt: integer("updated_at").notNull().$defaultFn(() => Date.now()),
  fileCount: integer("file_count").notNull().default(0),
  publicFileCount: integer("public_file_count").notNull().default(0),
}, (table) => [
  uniqueIndex("channels_user_id_name_unique").on(table.userId, table.name),
]);

export const files = sqliteTable("files", {
  id: text("id").primaryKey().$defaultFn(createId),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  channelId: text("channel_id").references(() => channels.id, {
    onDelete: "restrict",
  }),
  spaceKey: text("space_key").notNull(),
  key: text("key").notNull(),
  parentPath: text("parent_path").notNull().default(""),
  mimeType: text("mime_type").notNull(),
  size: integer("size").notNull().default(0),
  body: text("body").notNull().default(""),
  sourceUrl: text("source_url"),
  approvalStatus: text("approval_status")
    .notNull()
    .default("draft")
    .$type<"draft" | "pending" | "approved" | "rejected">(),
  createdAt: integer("created_at").notNull().$defaultFn(() => Date.now()),
  updatedAt: integer("updated_at").notNull().$defaultFn(() => Date.now()),
}, (table) => [
  uniqueIndex("files_user_space_key_unique").on(table.userId, table.spaceKey, table.key),
  index("files_channel_status_parent_idx").on(table.channelId, table.approvalStatus, table.parentPath),
  index("files_user_space_parent_idx").on(table.userId, table.spaceKey, table.parentPath),
  index("files_status_updated_idx").on(table.approvalStatus, table.updatedAt),
]);

export const directoryEntries = sqliteTable("directory_entries", {
  id: text("id").primaryKey().$defaultFn(createId),
  userId: text("user_id").notNull(),
  spaceKey: text("space_key").notNull(),
  channelId: text("channel_id"),
  parentPath: text("parent_path").notNull(),
  name: text("name").notNull(),
  path: text("path").notNull(),
  kind: text("kind").notNull().$type<"directory" | "file">(),
  fileId: text("file_id"),
  mimeType: text("mime_type").notNull(),
  approvalStatus: text("approval_status").notNull(),
  publicVisible: integer("public_visible").notNull(),
  updatedAt: integer("updated_at").notNull(),
}, (table) => [
  uniqueIndex("directory_entries_user_space_path_unique").on(table.userId, table.spaceKey, table.path),
  index("directory_entries_space_parent_idx").on(table.userId, table.spaceKey, table.parentPath, table.kind, table.name),
  index("directory_entries_channel_public_parent_idx").on(table.channelId, table.publicVisible, table.parentPath, table.kind, table.name),
]);

export const fileAttachments = sqliteTable("file_attachments", {
  id: text("id").primaryKey().$defaultFn(createId),
  fileId: text("file_id")
    .notNull()
    .references(() => files.id, { onDelete: "cascade" }),
  filename: text("filename").notNull(),
  mimeType: text("mime_type").notNull(),
  size: integer("size").notNull().default(0),
  sourceUrl: text("source_url"),
  createdAt: integer("created_at").notNull().$defaultFn(() => Date.now()),
}, (table) => [
  uniqueIndex("file_attachments_file_id_filename_unique").on(table.fileId, table.filename),
]);

// 登录历史。不参与鉴权。tokenHash 用于生产环境按 Access JWT 去重。
export const sessions = sqliteTable("sessions", {
  id: text("id").primaryKey().$defaultFn(createId),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  createdAt: integer("created_at").notNull().$defaultFn(() => Date.now()),
  expiresAt: integer("expires_at").notNull(),
  tokenHash: text("token_hash").unique(),
});

export const usersRelations = relations(users, ({ many }) => ({
  channels: many(channels),
  files: many(files),
  sessions: many(sessions),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, {
    fields: [sessions.userId],
    references: [users.id],
  }),
}));

export const channelsRelations = relations(channels, ({ one, many }) => ({
  user: one(users, {
    fields: [channels.userId],
    references: [users.id],
  }),
  files: many(files),
}));

export const filesRelations = relations(files, ({ one, many }) => ({
  user: one(users, {
    fields: [files.userId],
    references: [users.id],
  }),
  channel: one(channels, {
    fields: [files.channelId],
    references: [channels.id],
  }),
  attachments: many(fileAttachments),
}));

export const fileAttachmentsRelations = relations(fileAttachments, ({ one }) => ({
  file: one(files, {
    fields: [fileAttachments.fileId],
    references: [files.id],
  }),
}));

export const tools = sqliteTable("tools", {
  id: text("id").primaryKey().$defaultFn(createId),
  title: text("title").notNull(),
  intro: text("intro").notNull(),
  url: text("url").notNull(),
});

export const approvalEvents = sqliteTable("approval_events", {
  id: text("id").primaryKey().$defaultFn(createId),
  type: text("type").notNull().default("file").$type<"file" | "channel">(),
  fileId: text("file_id")
    .references(() => files.id, { onDelete: "cascade" }),
  channelId: text("channel_id")
    .references(() => channels.id, { onDelete: "cascade" }),
  action: text("action").notNull().$type<"created" | "updated">(),
  isHandled: integer("is_handled", { mode: "boolean" }).notNull().default(false),
  handledAt: integer("handled_at"),
  handledBy: text("handled_by").references(() => users.id, { onDelete: "set null" }),
  result: text("result").$type<"approved" | "rejected">(),
  createdAt: integer("created_at").notNull().$defaultFn(() => Date.now()),
});

export const approvalEventsRelations = relations(approvalEvents, ({ one }) => ({
  file: one(files, {
    fields: [approvalEvents.fileId],
    references: [files.id],
  }),
  channel: one(channels, {
    fields: [approvalEvents.channelId],
    references: [channels.id],
  }),
  handler: one(users, {
    fields: [approvalEvents.handledBy],
    references: [users.id],
  }),
}));

