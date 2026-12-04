CREATE TABLE "agent_form_checkpoints" (
	"id" text PRIMARY KEY NOT NULL,
	"job_run_id" text NOT NULL,
	"account_id" text NOT NULL,
	"form_id" text NOT NULL,
	"schema_version" text NOT NULL,
	"revision" integer DEFAULT 1 NOT NULL,
	"profile_version" integer DEFAULT 1 NOT NULL,
	"status" text NOT NULL,
	"form_schema" jsonb NOT NULL,
	"known_facts" jsonb NOT NULL,
	"answers" jsonb NOT NULL,
	"skipped_field_ids" jsonb NOT NULL,
	"stale_reason" text,
	"created_at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "agent_tool_executions" (
	"id" text PRIMARY KEY NOT NULL,
	"job_run_id" text NOT NULL,
	"account_id" text NOT NULL,
	"idempotency_key" text NOT NULL,
	"workflow" text NOT NULL,
	"tool_name" text NOT NULL,
	"payload_hash" text NOT NULL,
	"outcome" text NOT NULL,
	"reason_code" text,
	"approval_version" integer DEFAULT 0 NOT NULL,
	"consent_version" integer DEFAULT 1 NOT NULL,
	"masked_args" jsonb NOT NULL,
	"masked_output" jsonb,
	"created_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
ALTER TABLE "agent_form_checkpoints" ADD CONSTRAINT "agent_form_checkpoints_job_run_id_job_runs_id_fk" FOREIGN KEY ("job_run_id") REFERENCES "public"."job_runs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_form_checkpoints" ADD CONSTRAINT "agent_form_checkpoints_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_tool_executions" ADD CONSTRAINT "agent_tool_executions_job_run_id_job_runs_id_fk" FOREIGN KEY ("job_run_id") REFERENCES "public"."job_runs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_tool_executions" ADD CONSTRAINT "agent_tool_executions_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "agent_form_checkpoints_run_form_idx" ON "agent_form_checkpoints" USING btree ("job_run_id","form_id");--> statement-breakpoint
CREATE UNIQUE INDEX "agent_tool_executions_account_idempotency_idx" ON "agent_tool_executions" USING btree ("account_id","idempotency_key");