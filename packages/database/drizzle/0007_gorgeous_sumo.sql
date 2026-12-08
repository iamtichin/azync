CREATE TABLE "account_encrypted_payloads" (
	"id" text PRIMARY KEY NOT NULL,
	"account_id" text NOT NULL,
	"field_name" text NOT NULL,
	"key_version" text NOT NULL,
	"envelope" jsonb NOT NULL,
	"created_at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "deletion_ledger" (
	"account_id" text PRIMARY KEY NOT NULL,
	"account_epoch" integer NOT NULL,
	"status" text NOT NULL,
	"reason" text NOT NULL,
	"db_purged_at" timestamp with time zone,
	"storage_purged_at" timestamp with time zone,
	"processor_purged_at" timestamp with time zone,
	"reconcile_error_code" text,
	"requested_at" timestamp with time zone NOT NULL,
	"completed_at" timestamp with time zone,
	"updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
ALTER TABLE "accounts" ADD COLUMN "account_epoch" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "account_encrypted_payloads" ADD CONSTRAINT "account_encrypted_payloads_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "account_encrypted_payloads_account_field_idx" ON "account_encrypted_payloads" USING btree ("account_id","field_name");--> statement-breakpoint
ALTER TABLE "usage_reservations" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "usage_reservations" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE POLICY "usage_reservations_tenant_isolation" ON "usage_reservations" FOR ALL USING ("account_id" = NULLIF(current_setting('app.account_id', true), '')) WITH CHECK ("account_id" = NULLIF(current_setting('app.account_id', true), ''));--> statement-breakpoint
ALTER TABLE "usage_events" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "usage_events" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE POLICY "usage_events_tenant_isolation" ON "usage_events" FOR ALL USING ("account_id" = NULLIF(current_setting('app.account_id', true), '')) WITH CHECK ("account_id" = NULLIF(current_setting('app.account_id', true), ''));--> statement-breakpoint
ALTER TABLE "audit_events" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "audit_events" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE POLICY "audit_events_tenant_isolation" ON "audit_events" FOR ALL USING ("account_id" = NULLIF(current_setting('app.account_id', true), '')) WITH CHECK ("account_id" IS NULL OR "account_id" = NULLIF(current_setting('app.account_id', true), ''));--> statement-breakpoint
ALTER TABLE "job_runs" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "job_runs" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE POLICY "job_runs_tenant_isolation" ON "job_runs" FOR ALL USING ("account_id" = NULLIF(current_setting('app.account_id', true), '')) WITH CHECK ("account_id" = NULLIF(current_setting('app.account_id', true), ''));--> statement-breakpoint
ALTER TABLE "schedule_definitions" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "schedule_definitions" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE POLICY "schedule_definitions_tenant_isolation" ON "schedule_definitions" FOR ALL USING ("account_id" = NULLIF(current_setting('app.account_id', true), '')) WITH CHECK ("account_id" = NULLIF(current_setting('app.account_id', true), ''));--> statement-breakpoint
ALTER TABLE "cv_drafts" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "cv_drafts" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE POLICY "cv_drafts_tenant_isolation" ON "cv_drafts" FOR ALL USING ("account_id" = NULLIF(current_setting('app.account_id', true), '')) WITH CHECK ("account_id" = NULLIF(current_setting('app.account_id', true), ''));--> statement-breakpoint
ALTER TABLE "cv_revisions" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "cv_revisions" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE POLICY "cv_revisions_tenant_isolation" ON "cv_revisions" FOR ALL USING ("account_id" = NULLIF(current_setting('app.account_id', true), '')) WITH CHECK ("account_id" = NULLIF(current_setting('app.account_id', true), ''));--> statement-breakpoint
ALTER TABLE "cv_artifacts" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "cv_artifacts" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE POLICY "cv_artifacts_tenant_isolation" ON "cv_artifacts" FOR ALL USING ("account_id" = NULLIF(current_setting('app.account_id', true), '')) WITH CHECK ("account_id" = NULLIF(current_setting('app.account_id', true), ''));--> statement-breakpoint
ALTER TABLE "document_kits" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "document_kits" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE POLICY "document_kits_tenant_isolation" ON "document_kits" FOR ALL USING ("account_id" = NULLIF(current_setting('app.account_id', true), '')) WITH CHECK ("account_id" = NULLIF(current_setting('app.account_id', true), ''));--> statement-breakpoint
ALTER TABLE "job_observations" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "job_observations" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE POLICY "job_observations_tenant_isolation" ON "job_observations" FOR ALL USING ("account_id" = NULLIF(current_setting('app.account_id', true), '')) WITH CHECK ("account_id" = NULLIF(current_setting('app.account_id', true), ''));--> statement-breakpoint
ALTER TABLE "synthetic_items" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "synthetic_items" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE POLICY "synthetic_items_tenant_isolation" ON "synthetic_items" FOR ALL USING ("account_id" = NULLIF(current_setting('app.account_id', true), '')) WITH CHECK ("account_id" = NULLIF(current_setting('app.account_id', true), ''));--> statement-breakpoint
ALTER TABLE "account_encrypted_payloads" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "account_encrypted_payloads" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE POLICY "account_encrypted_payloads_tenant_isolation" ON "account_encrypted_payloads" FOR ALL USING ("account_id" = NULLIF(current_setting('app.account_id', true), '')) WITH CHECK ("account_id" = NULLIF(current_setting('app.account_id', true), ''));--> statement-breakpoint
ALTER TABLE "agent_form_checkpoints" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "agent_form_checkpoints" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE POLICY "agent_form_checkpoints_tenant_isolation" ON "agent_form_checkpoints" FOR ALL USING ("account_id" = NULLIF(current_setting('app.account_id', true), '')) WITH CHECK ("account_id" = NULLIF(current_setting('app.account_id', true), ''));--> statement-breakpoint
ALTER TABLE "agent_tool_executions" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "agent_tool_executions" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE POLICY "agent_tool_executions_tenant_isolation" ON "agent_tool_executions" FOR ALL USING ("account_id" = NULLIF(current_setting('app.account_id', true), '')) WITH CHECK ("account_id" = NULLIF(current_setting('app.account_id', true), ''));--> statement-breakpoint
ALTER TABLE "job_checkpoints" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "job_checkpoints" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE POLICY "job_checkpoints_tenant_isolation" ON "job_checkpoints" FOR ALL USING ("account_id" = NULLIF(current_setting('app.account_id', true), '')) WITH CHECK ("account_id" = NULLIF(current_setting('app.account_id', true), ''));--> statement-breakpoint
ALTER TABLE "schedule_occurrences" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "schedule_occurrences" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE POLICY "schedule_occurrences_tenant_isolation" ON "schedule_occurrences" FOR ALL USING ("account_id" = NULLIF(current_setting('app.account_id', true), '')) WITH CHECK ("account_id" = NULLIF(current_setting('app.account_id', true), ''));--> statement-breakpoint
ALTER TABLE "rate_limit_buckets" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "rate_limit_buckets" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE POLICY "rate_limit_buckets_tenant_isolation" ON "rate_limit_buckets" FOR ALL USING ("account_id" = NULLIF(current_setting('app.account_id', true), '')) WITH CHECK ("account_id" = NULLIF(current_setting('app.account_id', true), ''));--> statement-breakpoint
ALTER TABLE "discovery_runs" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "discovery_runs" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE POLICY "discovery_runs_tenant_isolation" ON "discovery_runs" FOR ALL USING ("account_id" = NULLIF(current_setting('app.account_id', true), '')) WITH CHECK ("account_id" = NULLIF(current_setting('app.account_id', true), ''));
