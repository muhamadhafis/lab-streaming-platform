import { pgTable, text, timestamp, uuid, integer, varchar } from 'drizzle-orm/pg-core';

export const userTable = pgTable('user', {
    id: text('id').primaryKey(),
    email: text('email').notNull().unique(),
    passwordHash: text('password_hash').notNull(),
    name: text('name').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull()
});

export const sessionTable = pgTable('session', {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull().references(() => userTable.id, { onDelete: 'cascade' }),
    expiresAt: timestamp('expires_at', { withTimezone: true, mode: 'date' }).notNull()
});

export const moduleTable = pgTable('module', {
    id: uuid('id').defaultRandom().primaryKey(),
    title: text('title').notNull(),
    description: text('description').notNull(),
    userId: text('user_id').notNull().references(() => userTable.id, { onDelete: 'cascade' }), // author
    createdAt: timestamp('created_at').defaultNow().notNull()
});

export const videoTable = pgTable('video', {
    id: uuid('id').defaultRandom().primaryKey(),
    moduleId: uuid('module_id').notNull().references(() => moduleTable.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    hlsUrl: text('hls_url'), // will be populated after ffmpeg processing
    status: varchar('status', { length: 50 }).notNull().default('processing'), // processing, ready, failed
    createdAt: timestamp('created_at').defaultNow().notNull()
});
