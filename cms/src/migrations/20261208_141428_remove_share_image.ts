import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "projects" DROP CONSTRAINT "projects_share_image_id_media_id_fk";
  
  ALTER TABLE "_projects_v" DROP CONSTRAINT "_projects_v_version_share_image_id_media_id_fk";
  
  ALTER TABLE "publications" DROP CONSTRAINT "publications_share_image_id_media_id_fk";
  
  ALTER TABLE "_publications_v" DROP CONSTRAINT "_publications_v_version_share_image_id_media_id_fk";
  
  ALTER TABLE "services" DROP CONSTRAINT "services_meta_share_image_id_media_id_fk";
  
  ALTER TABLE "_services_v" DROP CONSTRAINT "_services_v_version_meta_share_image_id_media_id_fk";
  
  ALTER TABLE "tool_categories" DROP CONSTRAINT "tool_categories_share_image_id_media_id_fk";
  
  ALTER TABLE "events" DROP CONSTRAINT "events_share_image_id_media_id_fk";
  
  ALTER TABLE "_events_v" DROP CONSTRAINT "_events_v_version_share_image_id_media_id_fk";
  
  ALTER TABLE "pages" DROP CONSTRAINT "pages_meta_share_image_id_media_id_fk";
  
  ALTER TABLE "_pages_v" DROP CONSTRAINT "_pages_v_version_meta_share_image_id_media_id_fk";
  
  ALTER TABLE "departments" DROP CONSTRAINT "departments_detail_share_image_id_media_id_fk";
  
  ALTER TABLE "_departments_v" DROP CONSTRAINT "_departments_v_version_detail_share_image_id_media_id_fk";
  
  ALTER TABLE "home_page" DROP CONSTRAINT "home_page_meta_share_image_id_media_id_fk";
  
  ALTER TABLE "_home_page_v" DROP CONSTRAINT "_home_page_v_version_meta_share_image_id_media_id_fk";
  
  ALTER TABLE "site_settings" DROP CONSTRAINT "site_settings_share_image_id_media_id_fk";
  
  ALTER TABLE "success_stories_page" DROP CONSTRAINT "success_stories_page_meta_share_image_id_media_id_fk";
  
  ALTER TABLE "_success_stories_page_v" DROP CONSTRAINT "_success_stories_page_v_version_meta_share_image_id_media_id_fk";
  
  ALTER TABLE "publications_page" DROP CONSTRAINT "publications_page_meta_share_image_id_media_id_fk";
  
  ALTER TABLE "publications_page" DROP CONSTRAINT "publications_page_share_image_academic_id_media_id_fk";
  
  ALTER TABLE "publications_page" DROP CONSTRAINT "publications_page_share_image_blogs_id_media_id_fk";
  
  ALTER TABLE "publications_page" DROP CONSTRAINT "publications_page_share_image_policy_briefs_id_media_id_fk";
  
  ALTER TABLE "publications_page" DROP CONSTRAINT "publications_page_share_image_reports_id_media_id_fk";
  
  ALTER TABLE "_publications_page_v" DROP CONSTRAINT "_publications_page_v_version_meta_share_image_id_media_id_fk";
  
  ALTER TABLE "_publications_page_v" DROP CONSTRAINT "_publications_page_v_version_share_image_academic_id_media_id_fk";
  
  ALTER TABLE "_publications_page_v" DROP CONSTRAINT "_publications_page_v_version_share_image_blogs_id_media_id_fk";
  
  ALTER TABLE "_publications_page_v" DROP CONSTRAINT "_publications_page_v_version_share_image_policy_briefs_id_media_id_fk";
  
  ALTER TABLE "_publications_page_v" DROP CONSTRAINT "_publications_page_v_version_share_image_reports_id_media_id_fk";
  
  ALTER TABLE "services_page" DROP CONSTRAINT "services_page_meta_share_image_id_media_id_fk";
  
  ALTER TABLE "_services_page_v" DROP CONSTRAINT "_services_page_v_version_meta_share_image_id_media_id_fk";
  
  ALTER TABLE "tools_page" DROP CONSTRAINT "tools_page_meta_share_image_id_media_id_fk";
  
  ALTER TABLE "_tools_page_v" DROP CONSTRAINT "_tools_page_v_version_meta_share_image_id_media_id_fk";
  
  ALTER TABLE "news_events_page" DROP CONSTRAINT "news_events_page_meta_share_image_id_media_id_fk";
  
  ALTER TABLE "_news_events_page_v" DROP CONSTRAINT "_news_events_page_v_version_meta_share_image_id_media_id_fk";
  
  ALTER TABLE "about_page" DROP CONSTRAINT "about_page_meta_share_image_id_media_id_fk";
  
  ALTER TABLE "_about_page_v" DROP CONSTRAINT "_about_page_v_version_meta_share_image_id_media_id_fk";
  
  ALTER TABLE "departments_page" DROP CONSTRAINT "departments_page_meta_share_image_id_media_id_fk";
  
  ALTER TABLE "_departments_page_v" DROP CONSTRAINT "_departments_page_v_version_meta_share_image_id_media_id_fk";
  
  ALTER TABLE "team_page" DROP CONSTRAINT "team_page_meta_share_image_id_media_id_fk";
  
  ALTER TABLE "_team_page_v" DROP CONSTRAINT "_team_page_v_version_meta_share_image_id_media_id_fk";
  
  ALTER TABLE "partners_page" DROP CONSTRAINT "partners_page_meta_share_image_id_media_id_fk";
  
  ALTER TABLE "_partners_page_v" DROP CONSTRAINT "_partners_page_v_version_meta_share_image_id_media_id_fk";
  
  ALTER TABLE "career_page" DROP CONSTRAINT "career_page_meta_share_image_id_media_id_fk";
  
  ALTER TABLE "_career_page_v" DROP CONSTRAINT "_career_page_v_version_meta_share_image_id_media_id_fk";
  
  ALTER TABLE "theory_of_change_page" DROP CONSTRAINT "theory_of_change_page_meta_share_image_id_media_id_fk";
  
  ALTER TABLE "_theory_of_change_page_v" DROP CONSTRAINT "_theory_of_change_page_v_version_meta_share_image_id_media_id_fk";
  
  DROP INDEX "projects_share_image_idx";
  DROP INDEX "_projects_v_version_version_share_image_idx";
  DROP INDEX "publications_share_image_idx";
  DROP INDEX "_publications_v_version_version_share_image_idx";
  DROP INDEX "services_meta_meta_share_image_idx";
  DROP INDEX "_services_v_version_meta_version_meta_share_image_idx";
  DROP INDEX "tool_categories_share_image_idx";
  DROP INDEX "events_share_image_idx";
  DROP INDEX "_events_v_version_version_share_image_idx";
  DROP INDEX "pages_meta_meta_share_image_idx";
  DROP INDEX "_pages_v_version_meta_version_meta_share_image_idx";
  DROP INDEX "departments_detail_detail_share_image_idx";
  DROP INDEX "_departments_v_version_detail_version_detail_share_image_idx";
  DROP INDEX "home_page_meta_meta_share_image_idx";
  DROP INDEX "_home_page_v_version_meta_version_meta_share_image_idx";
  DROP INDEX "site_settings_share_image_idx";
  DROP INDEX "success_stories_page_meta_meta_share_image_idx";
  DROP INDEX "_success_stories_page_v_version_meta_version_meta_share__idx";
  DROP INDEX "publications_page_meta_meta_share_image_idx";
  DROP INDEX "publications_page_share_image_academic_idx";
  DROP INDEX "publications_page_share_image_blogs_idx";
  DROP INDEX "publications_page_share_image_policy_briefs_idx";
  DROP INDEX "publications_page_share_image_reports_idx";
  DROP INDEX "_publications_page_v_version_meta_version_meta_share_ima_idx";
  DROP INDEX "_publications_page_v_version_version_share_image_academi_idx";
  DROP INDEX "_publications_page_v_version_version_share_image_blogs_idx";
  DROP INDEX "_publications_page_v_version_version_share_image_policy__idx";
  DROP INDEX "_publications_page_v_version_version_share_image_reports_idx";
  DROP INDEX "services_page_meta_meta_share_image_idx";
  DROP INDEX "_services_page_v_version_meta_version_meta_share_image_idx";
  DROP INDEX "tools_page_meta_meta_share_image_idx";
  DROP INDEX "_tools_page_v_version_meta_version_meta_share_image_idx";
  DROP INDEX "news_events_page_meta_meta_share_image_idx";
  DROP INDEX "_news_events_page_v_version_meta_version_meta_share_imag_idx";
  DROP INDEX "about_page_meta_meta_share_image_idx";
  DROP INDEX "_about_page_v_version_meta_version_meta_share_image_idx";
  DROP INDEX "departments_page_meta_meta_share_image_idx";
  DROP INDEX "_departments_page_v_version_meta_version_meta_share_imag_idx";
  DROP INDEX "team_page_meta_meta_share_image_idx";
  DROP INDEX "_team_page_v_version_meta_version_meta_share_image_idx";
  DROP INDEX "partners_page_meta_meta_share_image_idx";
  DROP INDEX "_partners_page_v_version_meta_version_meta_share_image_idx";
  DROP INDEX "career_page_meta_meta_share_image_idx";
  DROP INDEX "_career_page_v_version_meta_version_meta_share_image_idx";
  DROP INDEX "theory_of_change_page_meta_meta_share_image_idx";
  DROP INDEX "_theory_of_change_page_v_version_meta_version_meta_share_idx";
  ALTER TABLE "projects" DROP COLUMN "share_image_id";
  ALTER TABLE "_projects_v" DROP COLUMN "version_share_image_id";
  ALTER TABLE "publications" DROP COLUMN "share_image_id";
  ALTER TABLE "_publications_v" DROP COLUMN "version_share_image_id";
  ALTER TABLE "services" DROP COLUMN "meta_share_image_id";
  ALTER TABLE "_services_v" DROP COLUMN "version_meta_share_image_id";
  ALTER TABLE "tool_categories" DROP COLUMN "share_image_id";
  ALTER TABLE "events" DROP COLUMN "share_image_id";
  ALTER TABLE "_events_v" DROP COLUMN "version_share_image_id";
  ALTER TABLE "pages" DROP COLUMN "meta_share_image_id";
  ALTER TABLE "_pages_v" DROP COLUMN "version_meta_share_image_id";
  ALTER TABLE "departments" DROP COLUMN "detail_share_image_id";
  ALTER TABLE "_departments_v" DROP COLUMN "version_detail_share_image_id";
  ALTER TABLE "home_page" DROP COLUMN "meta_share_image_id";
  ALTER TABLE "_home_page_v" DROP COLUMN "version_meta_share_image_id";
  ALTER TABLE "site_settings" DROP COLUMN "share_image_id";
  ALTER TABLE "success_stories_page" DROP COLUMN "meta_share_image_id";
  ALTER TABLE "_success_stories_page_v" DROP COLUMN "version_meta_share_image_id";
  ALTER TABLE "publications_page" DROP COLUMN "meta_share_image_id";
  ALTER TABLE "publications_page" DROP COLUMN "share_image_academic_id";
  ALTER TABLE "publications_page" DROP COLUMN "share_image_blogs_id";
  ALTER TABLE "publications_page" DROP COLUMN "share_image_policy_briefs_id";
  ALTER TABLE "publications_page" DROP COLUMN "share_image_reports_id";
  ALTER TABLE "_publications_page_v" DROP COLUMN "version_meta_share_image_id";
  ALTER TABLE "_publications_page_v" DROP COLUMN "version_share_image_academic_id";
  ALTER TABLE "_publications_page_v" DROP COLUMN "version_share_image_blogs_id";
  ALTER TABLE "_publications_page_v" DROP COLUMN "version_share_image_policy_briefs_id";
  ALTER TABLE "_publications_page_v" DROP COLUMN "version_share_image_reports_id";
  ALTER TABLE "services_page" DROP COLUMN "meta_share_image_id";
  ALTER TABLE "_services_page_v" DROP COLUMN "version_meta_share_image_id";
  ALTER TABLE "tools_page" DROP COLUMN "meta_share_image_id";
  ALTER TABLE "_tools_page_v" DROP COLUMN "version_meta_share_image_id";
  ALTER TABLE "news_events_page" DROP COLUMN "meta_share_image_id";
  ALTER TABLE "_news_events_page_v" DROP COLUMN "version_meta_share_image_id";
  ALTER TABLE "about_page" DROP COLUMN "meta_share_image_id";
  ALTER TABLE "_about_page_v" DROP COLUMN "version_meta_share_image_id";
  ALTER TABLE "departments_page" DROP COLUMN "meta_share_image_id";
  ALTER TABLE "_departments_page_v" DROP COLUMN "version_meta_share_image_id";
  ALTER TABLE "team_page" DROP COLUMN "meta_share_image_id";
  ALTER TABLE "_team_page_v" DROP COLUMN "version_meta_share_image_id";
  ALTER TABLE "partners_page" DROP COLUMN "meta_share_image_id";
  ALTER TABLE "_partners_page_v" DROP COLUMN "version_meta_share_image_id";
  ALTER TABLE "career_page" DROP COLUMN "meta_share_image_id";
  ALTER TABLE "_career_page_v" DROP COLUMN "version_meta_share_image_id";
  ALTER TABLE "theory_of_change_page" DROP COLUMN "meta_share_image_id";
  ALTER TABLE "_theory_of_change_page_v" DROP COLUMN "version_meta_share_image_id";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "projects" ADD COLUMN "share_image_id" integer;
  ALTER TABLE "_projects_v" ADD COLUMN "version_share_image_id" integer;
  ALTER TABLE "publications" ADD COLUMN "share_image_id" integer;
  ALTER TABLE "_publications_v" ADD COLUMN "version_share_image_id" integer;
  ALTER TABLE "services" ADD COLUMN "meta_share_image_id" integer;
  ALTER TABLE "_services_v" ADD COLUMN "version_meta_share_image_id" integer;
  ALTER TABLE "tool_categories" ADD COLUMN "share_image_id" integer;
  ALTER TABLE "events" ADD COLUMN "share_image_id" integer;
  ALTER TABLE "_events_v" ADD COLUMN "version_share_image_id" integer;
  ALTER TABLE "pages" ADD COLUMN "meta_share_image_id" integer;
  ALTER TABLE "_pages_v" ADD COLUMN "version_meta_share_image_id" integer;
  ALTER TABLE "departments" ADD COLUMN "detail_share_image_id" integer;
  ALTER TABLE "_departments_v" ADD COLUMN "version_detail_share_image_id" integer;
  ALTER TABLE "home_page" ADD COLUMN "meta_share_image_id" integer;
  ALTER TABLE "_home_page_v" ADD COLUMN "version_meta_share_image_id" integer;
  ALTER TABLE "site_settings" ADD COLUMN "share_image_id" integer;
  ALTER TABLE "success_stories_page" ADD COLUMN "meta_share_image_id" integer;
  ALTER TABLE "_success_stories_page_v" ADD COLUMN "version_meta_share_image_id" integer;
  ALTER TABLE "publications_page" ADD COLUMN "meta_share_image_id" integer;
  ALTER TABLE "publications_page" ADD COLUMN "share_image_academic_id" integer;
  ALTER TABLE "publications_page" ADD COLUMN "share_image_blogs_id" integer;
  ALTER TABLE "publications_page" ADD COLUMN "share_image_policy_briefs_id" integer;
  ALTER TABLE "publications_page" ADD COLUMN "share_image_reports_id" integer;
  ALTER TABLE "_publications_page_v" ADD COLUMN "version_meta_share_image_id" integer;
  ALTER TABLE "_publications_page_v" ADD COLUMN "version_share_image_academic_id" integer;
  ALTER TABLE "_publications_page_v" ADD COLUMN "version_share_image_blogs_id" integer;
  ALTER TABLE "_publications_page_v" ADD COLUMN "version_share_image_policy_briefs_id" integer;
  ALTER TABLE "_publications_page_v" ADD COLUMN "version_share_image_reports_id" integer;
  ALTER TABLE "services_page" ADD COLUMN "meta_share_image_id" integer;
  ALTER TABLE "_services_page_v" ADD COLUMN "version_meta_share_image_id" integer;
  ALTER TABLE "tools_page" ADD COLUMN "meta_share_image_id" integer;
  ALTER TABLE "_tools_page_v" ADD COLUMN "version_meta_share_image_id" integer;
  ALTER TABLE "news_events_page" ADD COLUMN "meta_share_image_id" integer;
  ALTER TABLE "_news_events_page_v" ADD COLUMN "version_meta_share_image_id" integer;
  ALTER TABLE "about_page" ADD COLUMN "meta_share_image_id" integer;
  ALTER TABLE "_about_page_v" ADD COLUMN "version_meta_share_image_id" integer;
  ALTER TABLE "departments_page" ADD COLUMN "meta_share_image_id" integer;
  ALTER TABLE "_departments_page_v" ADD COLUMN "version_meta_share_image_id" integer;
  ALTER TABLE "team_page" ADD COLUMN "meta_share_image_id" integer;
  ALTER TABLE "_team_page_v" ADD COLUMN "version_meta_share_image_id" integer;
  ALTER TABLE "partners_page" ADD COLUMN "meta_share_image_id" integer;
  ALTER TABLE "_partners_page_v" ADD COLUMN "version_meta_share_image_id" integer;
  ALTER TABLE "career_page" ADD COLUMN "meta_share_image_id" integer;
  ALTER TABLE "_career_page_v" ADD COLUMN "version_meta_share_image_id" integer;
  ALTER TABLE "theory_of_change_page" ADD COLUMN "meta_share_image_id" integer;
  ALTER TABLE "_theory_of_change_page_v" ADD COLUMN "version_meta_share_image_id" integer;
  ALTER TABLE "projects" ADD CONSTRAINT "projects_share_image_id_media_id_fk" FOREIGN KEY ("share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v" ADD CONSTRAINT "_projects_v_version_share_image_id_media_id_fk" FOREIGN KEY ("version_share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "publications" ADD CONSTRAINT "publications_share_image_id_media_id_fk" FOREIGN KEY ("share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_publications_v" ADD CONSTRAINT "_publications_v_version_share_image_id_media_id_fk" FOREIGN KEY ("version_share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "services" ADD CONSTRAINT "services_meta_share_image_id_media_id_fk" FOREIGN KEY ("meta_share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_services_v" ADD CONSTRAINT "_services_v_version_meta_share_image_id_media_id_fk" FOREIGN KEY ("version_meta_share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "tool_categories" ADD CONSTRAINT "tool_categories_share_image_id_media_id_fk" FOREIGN KEY ("share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "events" ADD CONSTRAINT "events_share_image_id_media_id_fk" FOREIGN KEY ("share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_events_v" ADD CONSTRAINT "_events_v_version_share_image_id_media_id_fk" FOREIGN KEY ("version_share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages" ADD CONSTRAINT "pages_meta_share_image_id_media_id_fk" FOREIGN KEY ("meta_share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_version_meta_share_image_id_media_id_fk" FOREIGN KEY ("version_meta_share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "departments" ADD CONSTRAINT "departments_detail_share_image_id_media_id_fk" FOREIGN KEY ("detail_share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_departments_v" ADD CONSTRAINT "_departments_v_version_detail_share_image_id_media_id_fk" FOREIGN KEY ("version_detail_share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_page" ADD CONSTRAINT "home_page_meta_share_image_id_media_id_fk" FOREIGN KEY ("meta_share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_page_v" ADD CONSTRAINT "_home_page_v_version_meta_share_image_id_media_id_fk" FOREIGN KEY ("version_meta_share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_share_image_id_media_id_fk" FOREIGN KEY ("share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "success_stories_page" ADD CONSTRAINT "success_stories_page_meta_share_image_id_media_id_fk" FOREIGN KEY ("meta_share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_success_stories_page_v" ADD CONSTRAINT "_success_stories_page_v_version_meta_share_image_id_media_id_fk" FOREIGN KEY ("version_meta_share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "publications_page" ADD CONSTRAINT "publications_page_meta_share_image_id_media_id_fk" FOREIGN KEY ("meta_share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "publications_page" ADD CONSTRAINT "publications_page_share_image_academic_id_media_id_fk" FOREIGN KEY ("share_image_academic_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "publications_page" ADD CONSTRAINT "publications_page_share_image_blogs_id_media_id_fk" FOREIGN KEY ("share_image_blogs_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "publications_page" ADD CONSTRAINT "publications_page_share_image_policy_briefs_id_media_id_fk" FOREIGN KEY ("share_image_policy_briefs_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "publications_page" ADD CONSTRAINT "publications_page_share_image_reports_id_media_id_fk" FOREIGN KEY ("share_image_reports_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_publications_page_v" ADD CONSTRAINT "_publications_page_v_version_meta_share_image_id_media_id_fk" FOREIGN KEY ("version_meta_share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_publications_page_v" ADD CONSTRAINT "_publications_page_v_version_share_image_academic_id_media_id_fk" FOREIGN KEY ("version_share_image_academic_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_publications_page_v" ADD CONSTRAINT "_publications_page_v_version_share_image_blogs_id_media_id_fk" FOREIGN KEY ("version_share_image_blogs_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_publications_page_v" ADD CONSTRAINT "_publications_page_v_version_share_image_policy_briefs_id_media_id_fk" FOREIGN KEY ("version_share_image_policy_briefs_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_publications_page_v" ADD CONSTRAINT "_publications_page_v_version_share_image_reports_id_media_id_fk" FOREIGN KEY ("version_share_image_reports_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "services_page" ADD CONSTRAINT "services_page_meta_share_image_id_media_id_fk" FOREIGN KEY ("meta_share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_services_page_v" ADD CONSTRAINT "_services_page_v_version_meta_share_image_id_media_id_fk" FOREIGN KEY ("version_meta_share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "tools_page" ADD CONSTRAINT "tools_page_meta_share_image_id_media_id_fk" FOREIGN KEY ("meta_share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_tools_page_v" ADD CONSTRAINT "_tools_page_v_version_meta_share_image_id_media_id_fk" FOREIGN KEY ("version_meta_share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "news_events_page" ADD CONSTRAINT "news_events_page_meta_share_image_id_media_id_fk" FOREIGN KEY ("meta_share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_news_events_page_v" ADD CONSTRAINT "_news_events_page_v_version_meta_share_image_id_media_id_fk" FOREIGN KEY ("version_meta_share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "about_page" ADD CONSTRAINT "about_page_meta_share_image_id_media_id_fk" FOREIGN KEY ("meta_share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_about_page_v" ADD CONSTRAINT "_about_page_v_version_meta_share_image_id_media_id_fk" FOREIGN KEY ("version_meta_share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "departments_page" ADD CONSTRAINT "departments_page_meta_share_image_id_media_id_fk" FOREIGN KEY ("meta_share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_departments_page_v" ADD CONSTRAINT "_departments_page_v_version_meta_share_image_id_media_id_fk" FOREIGN KEY ("version_meta_share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "team_page" ADD CONSTRAINT "team_page_meta_share_image_id_media_id_fk" FOREIGN KEY ("meta_share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_team_page_v" ADD CONSTRAINT "_team_page_v_version_meta_share_image_id_media_id_fk" FOREIGN KEY ("version_meta_share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "partners_page" ADD CONSTRAINT "partners_page_meta_share_image_id_media_id_fk" FOREIGN KEY ("meta_share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_partners_page_v" ADD CONSTRAINT "_partners_page_v_version_meta_share_image_id_media_id_fk" FOREIGN KEY ("version_meta_share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "career_page" ADD CONSTRAINT "career_page_meta_share_image_id_media_id_fk" FOREIGN KEY ("meta_share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_career_page_v" ADD CONSTRAINT "_career_page_v_version_meta_share_image_id_media_id_fk" FOREIGN KEY ("version_meta_share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "theory_of_change_page" ADD CONSTRAINT "theory_of_change_page_meta_share_image_id_media_id_fk" FOREIGN KEY ("meta_share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_theory_of_change_page_v" ADD CONSTRAINT "_theory_of_change_page_v_version_meta_share_image_id_media_id_fk" FOREIGN KEY ("version_meta_share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "projects_share_image_idx" ON "projects" USING btree ("share_image_id");
  CREATE INDEX "_projects_v_version_version_share_image_idx" ON "_projects_v" USING btree ("version_share_image_id");
  CREATE INDEX "publications_share_image_idx" ON "publications" USING btree ("share_image_id");
  CREATE INDEX "_publications_v_version_version_share_image_idx" ON "_publications_v" USING btree ("version_share_image_id");
  CREATE INDEX "services_meta_meta_share_image_idx" ON "services" USING btree ("meta_share_image_id");
  CREATE INDEX "_services_v_version_meta_version_meta_share_image_idx" ON "_services_v" USING btree ("version_meta_share_image_id");
  CREATE INDEX "tool_categories_share_image_idx" ON "tool_categories" USING btree ("share_image_id");
  CREATE INDEX "events_share_image_idx" ON "events" USING btree ("share_image_id");
  CREATE INDEX "_events_v_version_version_share_image_idx" ON "_events_v" USING btree ("version_share_image_id");
  CREATE INDEX "pages_meta_meta_share_image_idx" ON "pages" USING btree ("meta_share_image_id");
  CREATE INDEX "_pages_v_version_meta_version_meta_share_image_idx" ON "_pages_v" USING btree ("version_meta_share_image_id");
  CREATE INDEX "departments_detail_detail_share_image_idx" ON "departments" USING btree ("detail_share_image_id");
  CREATE INDEX "_departments_v_version_detail_version_detail_share_image_idx" ON "_departments_v" USING btree ("version_detail_share_image_id");
  CREATE INDEX "home_page_meta_meta_share_image_idx" ON "home_page" USING btree ("meta_share_image_id");
  CREATE INDEX "_home_page_v_version_meta_version_meta_share_image_idx" ON "_home_page_v" USING btree ("version_meta_share_image_id");
  CREATE INDEX "site_settings_share_image_idx" ON "site_settings" USING btree ("share_image_id");
  CREATE INDEX "success_stories_page_meta_meta_share_image_idx" ON "success_stories_page" USING btree ("meta_share_image_id");
  CREATE INDEX "_success_stories_page_v_version_meta_version_meta_share__idx" ON "_success_stories_page_v" USING btree ("version_meta_share_image_id");
  CREATE INDEX "publications_page_meta_meta_share_image_idx" ON "publications_page" USING btree ("meta_share_image_id");
  CREATE INDEX "publications_page_share_image_academic_idx" ON "publications_page" USING btree ("share_image_academic_id");
  CREATE INDEX "publications_page_share_image_blogs_idx" ON "publications_page" USING btree ("share_image_blogs_id");
  CREATE INDEX "publications_page_share_image_policy_briefs_idx" ON "publications_page" USING btree ("share_image_policy_briefs_id");
  CREATE INDEX "publications_page_share_image_reports_idx" ON "publications_page" USING btree ("share_image_reports_id");
  CREATE INDEX "_publications_page_v_version_meta_version_meta_share_ima_idx" ON "_publications_page_v" USING btree ("version_meta_share_image_id");
  CREATE INDEX "_publications_page_v_version_version_share_image_academi_idx" ON "_publications_page_v" USING btree ("version_share_image_academic_id");
  CREATE INDEX "_publications_page_v_version_version_share_image_blogs_idx" ON "_publications_page_v" USING btree ("version_share_image_blogs_id");
  CREATE INDEX "_publications_page_v_version_version_share_image_policy__idx" ON "_publications_page_v" USING btree ("version_share_image_policy_briefs_id");
  CREATE INDEX "_publications_page_v_version_version_share_image_reports_idx" ON "_publications_page_v" USING btree ("version_share_image_reports_id");
  CREATE INDEX "services_page_meta_meta_share_image_idx" ON "services_page" USING btree ("meta_share_image_id");
  CREATE INDEX "_services_page_v_version_meta_version_meta_share_image_idx" ON "_services_page_v" USING btree ("version_meta_share_image_id");
  CREATE INDEX "tools_page_meta_meta_share_image_idx" ON "tools_page" USING btree ("meta_share_image_id");
  CREATE INDEX "_tools_page_v_version_meta_version_meta_share_image_idx" ON "_tools_page_v" USING btree ("version_meta_share_image_id");
  CREATE INDEX "news_events_page_meta_meta_share_image_idx" ON "news_events_page" USING btree ("meta_share_image_id");
  CREATE INDEX "_news_events_page_v_version_meta_version_meta_share_imag_idx" ON "_news_events_page_v" USING btree ("version_meta_share_image_id");
  CREATE INDEX "about_page_meta_meta_share_image_idx" ON "about_page" USING btree ("meta_share_image_id");
  CREATE INDEX "_about_page_v_version_meta_version_meta_share_image_idx" ON "_about_page_v" USING btree ("version_meta_share_image_id");
  CREATE INDEX "departments_page_meta_meta_share_image_idx" ON "departments_page" USING btree ("meta_share_image_id");
  CREATE INDEX "_departments_page_v_version_meta_version_meta_share_imag_idx" ON "_departments_page_v" USING btree ("version_meta_share_image_id");
  CREATE INDEX "team_page_meta_meta_share_image_idx" ON "team_page" USING btree ("meta_share_image_id");
  CREATE INDEX "_team_page_v_version_meta_version_meta_share_image_idx" ON "_team_page_v" USING btree ("version_meta_share_image_id");
  CREATE INDEX "partners_page_meta_meta_share_image_idx" ON "partners_page" USING btree ("meta_share_image_id");
  CREATE INDEX "_partners_page_v_version_meta_version_meta_share_image_idx" ON "_partners_page_v" USING btree ("version_meta_share_image_id");
  CREATE INDEX "career_page_meta_meta_share_image_idx" ON "career_page" USING btree ("meta_share_image_id");
  CREATE INDEX "_career_page_v_version_meta_version_meta_share_image_idx" ON "_career_page_v" USING btree ("version_meta_share_image_id");
  CREATE INDEX "theory_of_change_page_meta_meta_share_image_idx" ON "theory_of_change_page" USING btree ("meta_share_image_id");
  CREATE INDEX "_theory_of_change_page_v_version_meta_version_meta_share_idx" ON "_theory_of_change_page_v" USING btree ("version_meta_share_image_id");`)
}
