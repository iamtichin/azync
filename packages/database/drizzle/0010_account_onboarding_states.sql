CREATE TABLE "account_onboarding_states" (
	"account_id" text PRIMARY KEY NOT NULL,
	"current_step" text DEFAULT 'E03' NOT NULL,
	"completed_at" timestamp with time zone,
	"skipped_steps" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"career_goal" jsonb,
	"career_context" jsonb,
	"agent_draft" jsonb,
	"notification_choice" text DEFAULT 'unset' NOT NULL,
	"version" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
ALTER TABLE "account_onboarding_states" ADD CONSTRAINT "account_onboarding_states_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "account_onboarding_states" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "account_onboarding_states" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE POLICY "account_onboarding_states_tenant_isolation" ON "account_onboarding_states" FOR ALL USING ("account_id" = NULLIF(current_setting('app.account_id', true), '')) WITH CHECK ("account_id" = NULLIF(current_setting('app.account_id', true), ''));--> statement-breakpoint
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE "account_onboarding_states" TO "api_runtime", "worker_runtime";
