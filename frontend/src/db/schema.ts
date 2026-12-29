import { relations } from 'drizzle-orm';
import {
  boolean,
  date,
  index,
  integer,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';
import { authUsers } from 'drizzle-orm/supabase';

// ============================================================================
// Enums
// ============================================================================

export const watchStatusEnum = pgEnum('watch_status', [
  'wishlist',
  'owned',
  'sold',
  'gifted',
  'archived',
]);

export const movementTypeEnum = pgEnum('movement_type', [
  'automatic',
  'manual_wind',
  'quartz',
  'solar',
  'radio_controlled',
  'spring_drive',
  'other',
]);

export const watchConditionEnum = pgEnum('watch_condition', [
  'mint',
  'excellent',
  'good',
  'fair',
  'project',
]);

export const crystalTypeEnum = pgEnum('crystal_type', [
  'sapphire',
  'acrylic',
  'mineral',
  'hardlex',
]);

export const strapMaterialEnum = pgEnum('strap_material', [
  'leather',
  'nato',
  'steel_bracelet',
  'rubber',
  'milanese_mesh',
  'canvas',
  'suede',
  'perlon',
  'other',
]);

export const wishlistPriorityEnum = pgEnum('wishlist_priority', [
  'low',
  'medium',
  'high',
  'grail',
]);

// ============================================================================
// Tables
// ============================================================================

export const users = pgTable('users', {
  // Mirrors Supabase Auth user ID so profile rows stay 1:1 with auth.users.
  id: uuid('id')
    .primaryKey()
    .references(() => authUsers.id, { onDelete: 'cascade' }),
  username: text('username').notNull().unique(),
  displayName: text('display_name'),
  // UUID key for the user's avatar object in Supabase Storage (resolved at runtime, not a hardcoded URL).
  avatarBlobId: uuid('avatar_blob_id'),
  preferredCurrency: text('preferred_currency').notNull().default('EUR'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const straps = pgTable(
  'straps',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    brand: text('brand'),
    material: strapMaterialEnum('material').notNull(),
    color: text('color'),
    // Matched against watches.lugWidthMm (exact mm) to find compatible straps.
    lugWidthMm: integer('lug_width_mm').notNull(),
    buckleWidthMm: integer('buckle_width_mm'),
    claspType: text('clasp_type'),
    lengthMm: integer('length_mm'),
    quickRelease: boolean('quick_release').notNull().default(false),
    purchaseDate: date('purchase_date'),
    purchasePrice: numeric('purchase_price', { precision: 12, scale: 2 }),
    // UUID key for the strap's image object in Supabase Storage.
    imageBlobId: uuid('image_blob_id'),
    notes: text('notes'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index('straps_user_id_idx').on(table.userId),
    index('straps_lug_width_mm_idx').on(table.lugWidthMm),
    index('straps_user_lug_width_idx').on(table.userId, table.lugWidthMm),
  ],
);

export const watches = pgTable(
  'watches',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    // Nullable so global/shared wishlist entries can exist without a single owner.
    userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
    // Unified collection + wishlist status: promote wishlist -> owned in place.
    status: watchStatusEnum('status').notNull().default('owned'),
    // Currently mounted strap; clearing/deleting the strap nulls this safely.
    currentStrapId: uuid('current_strap_id').references(() => straps.id, {
      onDelete: 'set null',
    }),

    // Core & Technical Specs
    brand: text('brand').notNull(),
    model: text('model').notNull(),
    referenceNumber: text('reference_number'),
    serialNumber: text('serial_number'),
    caliber: text('caliber'),
    movementType: movementTypeEnum('movement_type'),
    powerReserveHours: integer('power_reserve_hours'),
    beatRateVph: integer('beat_rate_vph'),
    jewelCount: integer('jewel_count'),
    caseMaterial: text('case_material'),
    caseDiameterMm: numeric('case_diameter_mm', { precision: 5, scale: 2 }),
    caseThicknessMm: numeric('case_thickness_mm', { precision: 5, scale: 2 }),
    lugToLugMm: numeric('lug_to_lug_mm', { precision: 5, scale: 2 }),
    // Matched against straps.lugWidthMm to filter straps that fit this watch.
    lugWidthMm: integer('lug_width_mm'),
    crystalType: crystalTypeEnum('crystal_type'),
    waterResistanceM: integer('water_resistance_m'),
    dialColor: text('dial_color'),
    dialTexture: text('dial_texture'),
    complications: text('complications').array().$type<string[]>().notNull().default([]),

    // Vintage, History & Occasion
    productionYear: integer('production_year'),
    eraDecade: text('era_decade'),
    isVintage: boolean('is_vintage').notNull().default(false),
    provenance: text('provenance'),
    occasion: text('occasion').array().$type<string[]>().notNull().default([]),
    condition: watchConditionEnum('condition'),

    // Ownership / Wishlist Details
    purchaseDate: date('purchase_date'),
    purchasePrice: numeric('purchase_price', { precision: 12, scale: 2 }),
    targetPrice: numeric('target_price', { precision: 12, scale: 2 }),
    listingUrl: text('listing_url'),
    priority: wishlistPriorityEnum('priority'),
    currency: text('currency').default('EUR'),
    boxAndPapers: boolean('box_and_papers').notNull().default(false),
    notes: text('notes'),

    // Timestamps
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index('watches_user_id_idx').on(table.userId),
    index('watches_status_idx').on(table.status),
    index('watches_user_status_idx').on(table.userId, table.status),
    index('watches_current_strap_id_idx').on(table.currentStrapId),
    index('watches_lug_width_mm_idx').on(table.lugWidthMm),
  ],
);

export const watchImages = pgTable(
  'watch_images',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    watchId: uuid('watch_id')
      .notNull()
      .references(() => watches.id, { onDelete: 'cascade' }),
    // UUID key for the image object in Supabase Storage (resolved at runtime, not a hardcoded URL).
    blobId: uuid('blob_id').notNull(),
    caption: text('caption'),
    isPrimary: boolean('is_primary').notNull().default(false),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('watch_images_watch_id_idx').on(table.watchId),
    index('watch_images_watch_sort_idx').on(table.watchId, table.sortOrder),
    index('watch_images_blob_id_idx').on(table.blobId),
  ],
);

export const wearLogs = pgTable(
  'wear_logs',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    watchId: uuid('watch_id')
      .notNull()
      .references(() => watches.id, { onDelete: 'cascade' }),
    // Snapshot of the strap worn that day so later strap swaps don't rewrite history.
    strapId: uuid('strap_id').references(() => straps.id, { onDelete: 'set null' }),
    // Intentionally no unique constraint on (userId, wornDate): multiple watches per day allowed.
    wornDate: date('worn_date').notNull(),
    // Optional timestamp for ordering multiple logs on the same date.
    wornAt: timestamp('worn_at', { withTimezone: true }),
    occasion: text('occasion'),
    notes: text('notes'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('wear_logs_user_id_idx').on(table.userId),
    index('wear_logs_watch_id_idx').on(table.watchId),
    index('wear_logs_strap_id_idx').on(table.strapId),
    index('wear_logs_worn_date_idx').on(table.wornDate),
    index('wear_logs_worn_at_idx').on(table.wornAt),
    index('wear_logs_user_worn_date_idx').on(table.userId, table.wornDate),
  ],
);

export const watchServices = pgTable(
  'watch_services',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    watchId: uuid('watch_id')
      .notNull()
      .references(() => watches.id, { onDelete: 'cascade' }),
    serviceDate: date('service_date').notNull(),
    serviceType: text('service_type').notNull(),
    provider: text('provider'),
    cost: numeric('cost', { precision: 12, scale: 2 }),
    currency: text('currency').default('EUR'),
    notes: text('notes'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index('watch_services_watch_id_idx').on(table.watchId),
    index('watch_services_service_date_idx').on(table.serviceDate),
  ],
);

// ============================================================================
// Relations
// ============================================================================

export const usersRelations = relations(users, ({ many }) => ({
  watches: many(watches),
  straps: many(straps),
  wearLogs: many(wearLogs),
}));

export const strapsRelations = relations(straps, ({ one, many }) => ({
  user: one(users, {
    fields: [straps.userId],
    references: [users.id],
  }),
  mountedOnWatches: many(watches),
  wearLogs: many(wearLogs),
}));

export const watchesRelations = relations(watches, ({ one, many }) => ({
  user: one(users, {
    fields: [watches.userId],
    references: [users.id],
  }),
  currentStrap: one(straps, {
    fields: [watches.currentStrapId],
    references: [straps.id],
  }),
  wearLogs: many(wearLogs),
  services: many(watchServices),
  images: many(watchImages),
}));

export const watchImagesRelations = relations(watchImages, ({ one }) => ({
  watch: one(watches, {
    fields: [watchImages.watchId],
    references: [watches.id],
  }),
}));

export const wearLogsRelations = relations(wearLogs, ({ one }) => ({
  user: one(users, {
    fields: [wearLogs.userId],
    references: [users.id],
  }),
  watch: one(watches, {
    fields: [wearLogs.watchId],
    references: [watches.id],
  }),
  strap: one(straps, {
    fields: [wearLogs.strapId],
    references: [straps.id],
  }),
}));

export const watchServicesRelations = relations(watchServices, ({ one }) => ({
  watch: one(watches, {
    fields: [watchServices.watchId],
    references: [watches.id],
  }),
}));
