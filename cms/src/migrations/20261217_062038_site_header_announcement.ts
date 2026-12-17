import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_header" ADD COLUMN "announcement_enabled" boolean;
  ALTER TABLE "site_header" ADD COLUMN "announcement_href" varchar;
  ALTER TABLE "site_header_locales" ADD COLUMN "announcement_badge" varchar;
  ALTER TABLE "site_header_locales" ADD COLUMN "announcement_text" varchar;
  ALTER TABLE "site_header_locales" ADD COLUMN "announcement_link_label" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_header" DROP COLUMN "announcement_enabled";
  ALTER TABLE "site_header" DROP COLUMN "announcement_href";
  ALTER TABLE "site_header_locales" DROP COLUMN "announcement_badge";
  ALTER TABLE "site_header_locales" DROP COLUMN "announcement_text";
  ALTER TABLE "site_header_locales" DROP COLUMN "announcement_link_label";`)
}
