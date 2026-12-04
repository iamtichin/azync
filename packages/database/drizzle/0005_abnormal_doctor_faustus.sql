CREATE TABLE "cv_artifacts" (
	"id" text PRIMARY KEY NOT NULL,
	"account_id" text NOT NULL,
	"revision_id" text NOT NULL,
	"job_run_id" text,
	"idempotency_key" text NOT NULL,
	"template_id" text NOT NULL,
	"template_version" text NOT NULL,
	"revision_number" integer NOT NULL,
	"snapshot_checksum" text NOT NULL,
	"pdf_checksum" text NOT NULL,
	"byte_size" integer NOT NULL,
	"page_count" integer NOT NULL,
	"storage_key" text NOT NULL,
	"status" text NOT NULL,
	"deleted_at" timestamp with time zone,
	"created_at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "cv_drafts" (
	"id" text PRIMARY KEY NOT NULL,
	"account_id" text NOT NULL,
	"template_id" text NOT NULL,
	"template_version" text NOT NULL,
	"title" text NOT NULL,
	"profile_data" jsonb NOT NULL,
	"revision_counter" integer DEFAULT 1 NOT NULL,
	"deleted_at" timestamp with time zone,
	"created_at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "cv_revisions" (
	"id" text PRIMARY KEY NOT NULL,
	"draft_id" text NOT NULL,
	"account_id" text NOT NULL,
	"kit_id" text,
	"job_run_id" text,
	"revision_number" integer NOT NULL,
	"template_id" text NOT NULL,
	"template_version" text NOT NULL,
	"snapshot_data" jsonb NOT NULL,
	"snapshot_checksum" text NOT NULL,
	"approval_version" integer DEFAULT 0 NOT NULL,
	"consent_version" integer DEFAULT 1 NOT NULL,
	"is_approved" boolean DEFAULT false NOT NULL,
	"deleted_at" timestamp with time zone,
	"created_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "document_kits" (
	"id" text PRIMARY KEY NOT NULL,
	"account_id" text NOT NULL,
	"job_run_id" text,
	"target_role" text NOT NULL,
	"target_company" text NOT NULL,
	"verified_evidence" jsonb NOT NULL,
	"claims" jsonb NOT NULL,
	"kit_checksum" text NOT NULL,
	"deleted_at" timestamp with time zone,
	"created_at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
ALTER TABLE "cv_artifacts" ADD CONSTRAINT "cv_artifacts_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cv_artifacts" ADD CONSTRAINT "cv_artifacts_revision_id_cv_revisions_id_fk" FOREIGN KEY ("revision_id") REFERENCES "public"."cv_revisions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cv_artifacts" ADD CONSTRAINT "cv_artifacts_job_run_id_job_runs_id_fk" FOREIGN KEY ("job_run_id") REFERENCES "public"."job_runs"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cv_drafts" ADD CONSTRAINT "cv_drafts_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cv_revisions" ADD CONSTRAINT "cv_revisions_draft_id_cv_drafts_id_fk" FOREIGN KEY ("draft_id") REFERENCES "public"."cv_drafts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cv_revisions" ADD CONSTRAINT "cv_revisions_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cv_revisions" ADD CONSTRAINT "cv_revisions_kit_id_document_kits_id_fk" FOREIGN KEY ("kit_id") REFERENCES "public"."document_kits"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cv_revisions" ADD CONSTRAINT "cv_revisions_job_run_id_job_runs_id_fk" FOREIGN KEY ("job_run_id") REFERENCES "public"."job_runs"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "document_kits" ADD CONSTRAINT "document_kits_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "document_kits" ADD CONSTRAINT "document_kits_job_run_id_job_runs_id_fk" FOREIGN KEY ("job_run_id") REFERENCES "public"."job_runs"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "cv_artifacts_account_idempotency_idx" ON "cv_artifacts" USING btree ("account_id","idempotency_key");--> statement-breakpoint
CREATE UNIQUE INDEX "cv_artifacts_revision_idx" ON "cv_artifacts" USING btree ("revision_id");--> statement-breakpoint
CREATE UNIQUE INDEX "cv_revisions_draft_rev_idx" ON "cv_revisions" USING btree ("draft_id","revision_number");