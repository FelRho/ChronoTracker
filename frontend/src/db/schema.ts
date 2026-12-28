import { pgTable, serial, text, boolean, timestamp } from 'drizzle-orm/pg-core';

export const watches = pgTable('watches' , {
    id: serial('id').primaryKey()
})