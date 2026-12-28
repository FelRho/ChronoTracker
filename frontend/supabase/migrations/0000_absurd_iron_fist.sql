CREATE TYPE "public"."crystal_type" AS ENUM('sapphire', 'acrylic', 'mineral', 'hardlex');--> statement-breakpoint
CREATE TYPE "public"."movement_type" AS ENUM('automatic', 'manual_wind', 'quartz', 'solar', 'radio_controlled', 'spring_drive', 'other');--> statement-breakpoint
CREATE TYPE "public"."strap_material" AS ENUM('leather', 'nato', 'steel_bracelet', 'rubber', 'milanese_mesh', 'canvas', 'suede', 'perlon', 'other');--> statement-breakpoint
CREATE TYPE "public"."watch_condition" AS ENUM('mint', 'excellent', 'good', 'fair', 'project');--> statement-breakpoint
CREATE TYPE "public"."watch_status" AS ENUM('wishlist', 'owned', 'sold', 'gifted', 'archived');--> statement-breakpoint
CREATE TYPE "public"."wishlist_priority" AS ENUM('low', 'medium', 'high', 'grail');--> statement-breakpoint
CREATE TABLE "straps" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"name" text NOT NULL,
	"brand" text,
	"material" "strap_material" NOT NULL,
	"color" text,
	"lug_width_mm" integer NOT NULL,
	"buckle_width_mm" integer,
	"clasp_type" text,
	"length_mm" integer,
	"quick_release" boolean DEFAULT false NOT NULL,
	"purchase_date" date,
	"purchase_price" numeric(12, 2),
	"image_url" text,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY NOT NULL,
	"username" text NOT NULL,
	"display_name" text,
	"avatar_url" text,
	"preferred_currency" text DEFAULT 'EUR' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_username_unique" UNIQUE("username")
);
--> statement-breakpoint
CREATE TABLE "watch_services" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"watch_id" uuid NOT NULL,
	"service_date" date NOT NULL,
	"service_type" text NOT NULL,
	"provider" text,
	"cost" numeric(12, 2),
	"currency" text DEFAULT 'EUR',
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "watches" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid,
	"status" "watch_status" DEFAULT 'owned' NOT NULL,
	"current_strap_id" uuid,
	"brand" text NOT NULL,
	"model" text NOT NULL,
	"reference_number" text,
	"serial_number" text,
	"caliber" text,
	"movement_type" "movement_type",
	"power_reserve_hours" integer,
	"beat_rate_vph" integer,
	"jewel_count" integer,
	"case_material" text,
	"case_diameter_mm" numeric(5, 2),
	"case_thickness_mm" numeric(5, 2),
	"lug_to_lug_mm" numeric(5, 2),
	"lug_width_mm" integer,
	"crystal_type" "crystal_type",
	"water_resistance_m" integer,
	"dial_color" text,
	"dial_texture" text,
	"complications" text[] DEFAULT '{}' NOT NULL,
	"production_year" integer,
	"era_decade" text,
	"is_vintage" boolean DEFAULT false NOT NULL,
	"provenance" text,
	"occasion" text[] DEFAULT '{}' NOT NULL,
	"condition" "watch_condition",
	"purchase_date" date,
	"purchase_price" numeric(12, 2),
	"target_price" numeric(12, 2),
	"listing_url" text,
	"priority" "wishlist_priority",
	"currency" text DEFAULT 'EUR',
	"box_and_papers" boolean DEFAULT false NOT NULL,
	"notes" text,
	"images" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "wear_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"watch_id" uuid NOT NULL,
	"strap_id" uuid,
	"worn_date" date NOT NULL,
	"worn_at" timestamp with time zone,
	"occasion" text,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "straps" ADD CONSTRAINT "straps_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_id_users_id_fk" FOREIGN KEY ("id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "watch_services" ADD CONSTRAINT "watch_services_watch_id_watches_id_fk" FOREIGN KEY ("watch_id") REFERENCES "public"."watches"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "watches" ADD CONSTRAINT "watches_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "watches" ADD CONSTRAINT "watches_current_strap_id_straps_id_fk" FOREIGN KEY ("current_strap_id") REFERENCES "public"."straps"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "wear_logs" ADD CONSTRAINT "wear_logs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "wear_logs" ADD CONSTRAINT "wear_logs_watch_id_watches_id_fk" FOREIGN KEY ("watch_id") REFERENCES "public"."watches"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "wear_logs" ADD CONSTRAINT "wear_logs_strap_id_straps_id_fk" FOREIGN KEY ("strap_id") REFERENCES "public"."straps"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "straps_user_id_idx" ON "straps" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "straps_lug_width_mm_idx" ON "straps" USING btree ("lug_width_mm");--> statement-breakpoint
CREATE INDEX "straps_user_lug_width_idx" ON "straps" USING btree ("user_id","lug_width_mm");--> statement-breakpoint
CREATE INDEX "watch_services_watch_id_idx" ON "watch_services" USING btree ("watch_id");--> statement-breakpoint
CREATE INDEX "watch_services_service_date_idx" ON "watch_services" USING btree ("service_date");--> statement-breakpoint
CREATE INDEX "watches_user_id_idx" ON "watches" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "watches_status_idx" ON "watches" USING btree ("status");--> statement-breakpoint
CREATE INDEX "watches_user_status_idx" ON "watches" USING btree ("user_id","status");--> statement-breakpoint
CREATE INDEX "watches_current_strap_id_idx" ON "watches" USING btree ("current_strap_id");--> statement-breakpoint
CREATE INDEX "watches_lug_width_mm_idx" ON "watches" USING btree ("lug_width_mm");--> statement-breakpoint
CREATE INDEX "wear_logs_user_id_idx" ON "wear_logs" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "wear_logs_watch_id_idx" ON "wear_logs" USING btree ("watch_id");--> statement-breakpoint
CREATE INDEX "wear_logs_strap_id_idx" ON "wear_logs" USING btree ("strap_id");--> statement-breakpoint
CREATE INDEX "wear_logs_worn_date_idx" ON "wear_logs" USING btree ("worn_date");--> statement-breakpoint
CREATE INDEX "wear_logs_worn_at_idx" ON "wear_logs" USING btree ("worn_at");--> statement-breakpoint
CREATE INDEX "wear_logs_user_worn_date_idx" ON "wear_logs" USING btree ("user_id","worn_date");