CREATE TABLE "career_profiles" (
	"account_id" text PRIMARY KEY NOT NULL,
	"profile_version" integer DEFAULT 1 NOT NULL,
	"full_name" text,
	"contact_email" text,
	"phone" text,
	"headline" text,
	"location" text,
	"summary" text,
	"education" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"links" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"career_goal" jsonb,
	"hydrated_from_onboarding_at" timestamp with time zone,
	"created_at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "profile_experiences" (
	"id" text PRIMARY KEY NOT NULL,
	"account_id" text NOT NULL,
	"company" text NOT NULL,
	"title" text NOT NULL,
	"achievements" text NOT NULL,
	"technologies" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"start_date" text,
	"end_date" text,
	"created_at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "profile_projects" (
	"id" text PRIMARY KEY NOT NULL,
	"account_id" text NOT NULL,
	"title" text NOT NULL,
	"role" text NOT NULL,
	"contribution" text NOT NULL,
	"technologies" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"repo_url" text,
	"demo_url" text,
	"start_date" text,
	"end_date" text,
	"created_at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "profile_skills" (
	"id" text PRIMARY KEY NOT NULL,
	"account_id" text NOT NULL,
	"name" text NOT NULL,
	"proficiency" text DEFAULT 'unknown' NOT NULL,
	"evidence_ids" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"created_at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "saved_jobs" (
	"id" text PRIMARY KEY NOT NULL,
	"account_id" text NOT NULL,
	"job_posting_id" text NOT NULL,
	"saved_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
ALTER TABLE "career_profiles" ADD CONSTRAINT "career_profiles_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profile_experiences" ADD CONSTRAINT "profile_experiences_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profile_projects" ADD CONSTRAINT "profile_projects_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profile_skills" ADD CONSTRAINT "profile_skills_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "saved_jobs" ADD CONSTRAINT "saved_jobs_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "saved_jobs" ADD CONSTRAINT "saved_jobs_job_posting_id_job_postings_id_fk" FOREIGN KEY ("job_posting_id") REFERENCES "public"."job_postings"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "profile_experiences_account_idx" ON "profile_experiences" USING btree ("account_id");--> statement-breakpoint
CREATE INDEX "profile_projects_account_idx" ON "profile_projects" USING btree ("account_id");--> statement-breakpoint
CREATE INDEX "profile_skills_account_idx" ON "profile_skills" USING btree ("account_id");--> statement-breakpoint
CREATE UNIQUE INDEX "saved_jobs_account_job_idx" ON "saved_jobs" USING btree ("account_id","job_posting_id");--> statement-breakpoint
ALTER TABLE "career_profiles" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "career_profiles" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE POLICY "career_profiles_tenant_isolation" ON "career_profiles" FOR ALL USING ("account_id" = NULLIF(current_setting('app.account_id', true), '')) WITH CHECK ("account_id" = NULLIF(current_setting('app.account_id', true), ''));--> statement-breakpoint
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE "career_profiles" TO "api_runtime", "worker_runtime";--> statement-breakpoint
ALTER TABLE "profile_skills" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "profile_skills" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE POLICY "profile_skills_tenant_isolation" ON "profile_skills" FOR ALL USING ("account_id" = NULLIF(current_setting('app.account_id', true), '')) WITH CHECK ("account_id" = NULLIF(current_setting('app.account_id', true), ''));--> statement-breakpoint
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE "profile_skills" TO "api_runtime", "worker_runtime";--> statement-breakpoint
ALTER TABLE "profile_projects" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "profile_projects" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE POLICY "profile_projects_tenant_isolation" ON "profile_projects" FOR ALL USING ("account_id" = NULLIF(current_setting('app.account_id', true), '')) WITH CHECK ("account_id" = NULLIF(current_setting('app.account_id', true), ''));--> statement-breakpoint
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE "profile_projects" TO "api_runtime", "worker_runtime";--> statement-breakpoint
ALTER TABLE "profile_experiences" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "profile_experiences" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE POLICY "profile_experiences_tenant_isolation" ON "profile_experiences" FOR ALL USING ("account_id" = NULLIF(current_setting('app.account_id', true), '')) WITH CHECK ("account_id" = NULLIF(current_setting('app.account_id', true), ''));--> statement-breakpoint
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE "profile_experiences" TO "api_runtime", "worker_runtime";--> statement-breakpoint
ALTER TABLE "saved_jobs" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "saved_jobs" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE POLICY "saved_jobs_tenant_isolation" ON "saved_jobs" FOR ALL USING ("account_id" = NULLIF(current_setting('app.account_id', true), '')) WITH CHECK ("account_id" = NULLIF(current_setting('app.account_id', true), ''));--> statement-breakpoint
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE "saved_jobs" TO "api_runtime", "worker_runtime";