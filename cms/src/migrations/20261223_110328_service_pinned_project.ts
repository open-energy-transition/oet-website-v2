import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "services" ADD COLUMN "related_pinned_id" integer;
  ALTER TABLE "_services_v" ADD COLUMN "version_related_pinned_id" integer;
  ALTER TABLE "services" ADD CONSTRAINT "services_related_pinned_id_projects_id_fk" FOREIGN KEY ("related_pinned_id") REFERENCES "public"."projects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_services_v" ADD CONSTRAINT "_services_v_version_related_pinned_id_projects_id_fk" FOREIGN KEY ("version_related_pinned_id") REFERENCES "public"."projects"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "services_related_related_pinned_idx" ON "services" USING btree ("related_pinned_id");
  CREATE INDEX "_services_v_version_related_version_related_pinned_idx" ON "_services_v" USING btree ("version_related_pinned_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "services" DROP CONSTRAINT "services_related_pinned_id_projects_id_fk";
  
  ALTER TABLE "_services_v" DROP CONSTRAINT "_services_v_version_related_pinned_id_projects_id_fk";
  
  DROP INDEX "services_related_related_pinned_idx";
  DROP INDEX "_services_v_version_related_version_related_pinned_idx";
  ALTER TABLE "services" DROP COLUMN "related_pinned_id";
  ALTER TABLE "_services_v" DROP COLUMN "version_related_pinned_id";`)
}
