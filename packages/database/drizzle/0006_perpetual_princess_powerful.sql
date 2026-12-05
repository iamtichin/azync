CREATE TABLE "discovery_runs" (
	"id" text PRIMARY KEY NOT NULL,
	"account_id" text NOT NULL,
	"job_run_id" text,
	"query_matrix_version" text NOT NULL,
	"status" text NOT NULL,
	"paid_provider_calls" integer DEFAULT 0 NOT NULL,
	"cost_usd" integer DEFAULT 0 NOT NULL,
	"total_candidates" integer DEFAULT 0 NOT NULL,
	"unique_active_count" integer DEFAULT 0 NOT NULL,
	"expired_count" integer DEFAULT 0 NOT NULL,
	"blocked_count" integer DEFAULT 0 NOT NULL,
	"missing_count" integer DEFAULT 0 NOT NULL,
	"error_count" integer DEFAULT 0 NOT NULL,
	"started_at" timestamp with time zone NOT NULL,
	"completed_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "job_observations" (
	"id" text PRIMARY KEY NOT NULL,
	"discovery_run_id" text NOT NULL,
	"account_id" text NOT NULL,
	"source_key" text NOT NULL,
	"posting_id" text,
	"query_id" text NOT NULL,
	"candidate_id" text NOT NULL,
	"fetched_url" text NOT NULL,
	"canonical_url" text NOT NULL,
	"raw_hash" text NOT NULL,
	"fetch_mode" text NOT NULL,
	"outcome" text NOT NULL,
	"blocked_reason" text,
	"error_code" text,
	"fetched_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "job_postings" (
	"id" text PRIMARY KEY NOT NULL,
	"primary_source_key" text NOT NULL,
	"canonical_url" text NOT NULL,
	"content_hash" text NOT NULL,
	"status" text NOT NULL,
	"title" text NOT NULL,
	"company" text NOT NULL,
	"location" text NOT NULL,
	"salary_text" text,
	"employment_type" text,
	"posted_at" text,
	"valid_through" text,
	"description" text NOT NULL,
	"quarantined_directives" jsonb NOT NULL,
	"merged_from_count" integer DEFAULT 1 NOT NULL,
	"first_seen_at" timestamp with time zone NOT NULL,
	"last_seen_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "job_sources" (
	"source_key" text PRIMARY KEY NOT NULL,
	"display_name" text NOT NULL,
	"rights_status" text NOT NULL,
	"fetch_mode" text NOT NULL,
	"allowed_fields" jsonb NOT NULL,
	"max_pages_per_run" integer NOT NULL,
	"max_cost_usd" integer DEFAULT 0 NOT NULL,
	"paid_provider_calls_allowed" integer DEFAULT 0 NOT NULL,
	"terms_note" text NOT NULL,
	"created_at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
ALTER TABLE "discovery_runs" ADD CONSTRAINT "discovery_runs_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "discovery_runs" ADD CONSTRAINT "discovery_runs_job_run_id_job_runs_id_fk" FOREIGN KEY ("job_run_id") REFERENCES "public"."job_runs"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "job_observations" ADD CONSTRAINT "job_observations_discovery_run_id_discovery_runs_id_fk" FOREIGN KEY ("discovery_run_id") REFERENCES "public"."discovery_runs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "job_observations" ADD CONSTRAINT "job_observations_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "job_observations" ADD CONSTRAINT "job_observations_source_key_job_sources_source_key_fk" FOREIGN KEY ("source_key") REFERENCES "public"."job_sources"("source_key") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "job_observations" ADD CONSTRAINT "job_observations_posting_id_job_postings_id_fk" FOREIGN KEY ("posting_id") REFERENCES "public"."job_postings"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "job_postings" ADD CONSTRAINT "job_postings_primary_source_key_job_sources_source_key_fk" FOREIGN KEY ("primary_source_key") REFERENCES "public"."job_sources"("source_key") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "job_observations_run_candidate_idx" ON "job_observations" USING btree ("discovery_run_id","candidate_id");--> statement-breakpoint
CREATE UNIQUE INDEX "job_observations_source_fetched_run_idx" ON "job_observations" USING btree ("source_key","fetched_url","discovery_run_id");--> statement-breakpoint
CREATE UNIQUE INDEX "job_postings_canonical_url_idx" ON "job_postings" USING btree ("canonical_url");--> statement-breakpoint
CREATE UNIQUE INDEX "job_postings_source_canonical_idx" ON "job_postings" USING btree ("primary_source_key","canonical_url");