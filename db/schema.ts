import { boolean, index, pgEnum, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
export const kind = pgEnum('item_kind', ['prompt','skill','rule','script']);
export const items = pgTable('items', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: text('user_id').notNull(),
  kind: kind('kind').notNull(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  tags: text('tags').notNull(),
  content: text('content').notNull(),
  filename: text('filename').notNull().default(''),
  favorite: boolean('favorite').notNull().default(false),
  lastUsedAt: timestamp('last_used_at',{withTimezone:true}),
  createdAt: timestamp('created_at',{withTimezone:true}).notNull().defaultNow(),
  updatedAt: timestamp('updated_at',{withTimezone:true}).notNull().defaultNow().$onUpdate(()=>new Date()),
}, t => [index('items_user_idx').on(t.userId, t.createdAt)]);
export const versions = pgTable('item_versions', {
  id: uuid('id').primaryKey().defaultRandom(),
  itemId: uuid('item_id').notNull().references(() => items.id, { onDelete:'cascade' }),
  userId: text('user_id').notNull(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  tags: text('tags').notNull(),
  content: text('content').notNull(),
  createdAt: timestamp('created_at',{withTimezone:true}).notNull().defaultNow(),
}, t => [index('versions_item_idx').on(t.itemId, t.createdAt)]);
