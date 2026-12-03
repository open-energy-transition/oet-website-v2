import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "external_outputs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"url" varchar NOT NULL,
  	"date" timestamp(3) with time zone NOT NULL,
  	"source" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "external_outputs_locales" (
  	"title" varchar NOT NULL,
  	"excerpt" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "external_outputs_id" integer;
  ALTER TABLE "external_outputs_locales" ADD CONSTRAINT "external_outputs_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."external_outputs"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "external_outputs_updated_at_idx" ON "external_outputs" USING btree ("updated_at");
  CREATE INDEX "external_outputs_created_at_idx" ON "external_outputs" USING btree ("created_at");
  CREATE UNIQUE INDEX "external_outputs_locales_locale_parent_id_unique" ON "external_outputs_locales" USING btree ("_locale","_parent_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_external_outputs_fk" FOREIGN KEY ("external_outputs_id") REFERENCES "public"."external_outputs"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_external_outputs_id_idx" ON "payload_locked_documents_rels" USING btree ("external_outputs_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "external_outputs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "external_outputs_locales" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "external_outputs" CASCADE;
  DROP TABLE "external_outputs_locales" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_external_outputs_fk";
  
  DROP INDEX "payload_locked_documents_rels_external_outputs_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "external_outputs_id";`)
}
