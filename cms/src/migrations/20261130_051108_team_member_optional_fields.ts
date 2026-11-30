import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "team_members" ALTER COLUMN "profile_label" DROP NOT NULL;
  ALTER TABLE "team_members" ALTER COLUMN "portrait_desktop_x" DROP NOT NULL;
  ALTER TABLE "team_members" ALTER COLUMN "portrait_desktop_y" DROP NOT NULL;
  ALTER TABLE "team_members" ALTER COLUMN "portrait_desktop_width" DROP NOT NULL;
  ALTER TABLE "team_members" ALTER COLUMN "portrait_desktop_height" DROP NOT NULL;
  ALTER TABLE "team_members" ALTER COLUMN "portrait_mobile_x" DROP NOT NULL;
  ALTER TABLE "team_members" ALTER COLUMN "portrait_mobile_y" DROP NOT NULL;
  ALTER TABLE "team_members" ALTER COLUMN "portrait_mobile_width" DROP NOT NULL;
  ALTER TABLE "team_members" ALTER COLUMN "portrait_mobile_height" DROP NOT NULL;
  ALTER TABLE "team_members" ALTER COLUMN "portrait_kind" DROP NOT NULL;
  ALTER TABLE "team_members" ALTER COLUMN "portrait_rotation" DROP NOT NULL;
  ALTER TABLE "team_members" ALTER COLUMN "glow" DROP NOT NULL;
  ALTER TABLE "team_members" ALTER COLUMN "order" DROP NOT NULL;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "team_members" ALTER COLUMN "profile_label" SET NOT NULL;
  ALTER TABLE "team_members" ALTER COLUMN "portrait_desktop_x" SET NOT NULL;
  ALTER TABLE "team_members" ALTER COLUMN "portrait_desktop_y" SET NOT NULL;
  ALTER TABLE "team_members" ALTER COLUMN "portrait_desktop_width" SET NOT NULL;
  ALTER TABLE "team_members" ALTER COLUMN "portrait_desktop_height" SET NOT NULL;
  ALTER TABLE "team_members" ALTER COLUMN "portrait_mobile_x" SET NOT NULL;
  ALTER TABLE "team_members" ALTER COLUMN "portrait_mobile_y" SET NOT NULL;
  ALTER TABLE "team_members" ALTER COLUMN "portrait_mobile_width" SET NOT NULL;
  ALTER TABLE "team_members" ALTER COLUMN "portrait_mobile_height" SET NOT NULL;
  ALTER TABLE "team_members" ALTER COLUMN "portrait_kind" SET NOT NULL;
  ALTER TABLE "team_members" ALTER COLUMN "portrait_rotation" SET NOT NULL;
  ALTER TABLE "team_members" ALTER COLUMN "glow" SET NOT NULL;
  ALTER TABLE "team_members" ALTER COLUMN "order" SET NOT NULL;`)
}
