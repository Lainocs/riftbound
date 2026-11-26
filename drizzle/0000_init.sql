CREATE TABLE "cards" (
	"id" text PRIMARY KEY NOT NULL,
	"riftbound_id" text NOT NULL,
	"name" text NOT NULL,
	"clean_name" text NOT NULL,
	"collector_number" integer NOT NULL,
	"set_id" text NOT NULL,
	"set_label" text NOT NULL,
	"type" text,
	"supertype" text,
	"rarity" text,
	"domain" text[] DEFAULT '{}' NOT NULL,
	"tags" text[] DEFAULT '{}' NOT NULL,
	"energy" integer,
	"might" integer,
	"power" integer,
	"text_plain" text,
	"flavour_text" text,
	"image_url" text,
	"artist" text,
	"orientation" text,
	"alternate_art" boolean DEFAULT false NOT NULL,
	"signature" boolean DEFAULT false NOT NULL,
	"overnumbered" boolean DEFAULT false NOT NULL,
	"updated_on" timestamp,
	"synced_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sets" (
	"set_id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"card_count" integer DEFAULT 0 NOT NULL,
	"published_on" timestamp
);
--> statement-breakpoint
CREATE TABLE "user_card_status" (
	"card_id" text PRIMARY KEY NOT NULL,
	"owned" boolean DEFAULT false NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "cards" ADD CONSTRAINT "cards_set_id_sets_set_id_fk" FOREIGN KEY ("set_id") REFERENCES "public"."sets"("set_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_card_status" ADD CONSTRAINT "user_card_status_card_id_cards_id_fk" FOREIGN KEY ("card_id") REFERENCES "public"."cards"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "cards_set_id_idx" ON "cards" USING btree ("set_id");--> statement-breakpoint
CREATE INDEX "cards_rarity_idx" ON "cards" USING btree ("rarity");--> statement-breakpoint
CREATE INDEX "cards_type_idx" ON "cards" USING btree ("type");--> statement-breakpoint
CREATE INDEX "cards_collector_number_idx" ON "cards" USING btree ("collector_number");