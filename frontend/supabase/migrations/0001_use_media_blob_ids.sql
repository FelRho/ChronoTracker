CREATE TABLE "watch_images" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"watch_id" uuid NOT NULL,
	"blob_id" uuid NOT NULL,
	"caption" text,
	"is_primary" boolean DEFAULT false NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "straps" ADD COLUMN "image_blob_id" uuid;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "avatar_blob_id" uuid;--> statement-breakpoint
ALTER TABLE "watch_images" ADD CONSTRAINT "watch_images_watch_id_watches_id_fk" FOREIGN KEY ("watch_id") REFERENCES "public"."watches"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "watch_images_watch_id_idx" ON "watch_images" USING btree ("watch_id");--> statement-breakpoint
CREATE INDEX "watch_images_watch_sort_idx" ON "watch_images" USING btree ("watch_id","sort_order");--> statement-breakpoint
CREATE INDEX "watch_images_blob_id_idx" ON "watch_images" USING btree ("blob_id");--> statement-breakpoint
ALTER TABLE "watches" DROP COLUMN "images";--> statement-breakpoint
ALTER TABLE "straps" DROP COLUMN "image_url";--> statement-breakpoint
ALTER TABLE "users" DROP COLUMN "avatar_url";