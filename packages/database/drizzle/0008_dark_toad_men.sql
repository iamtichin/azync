CREATE TABLE "device_bindings" (
	"id" text PRIMARY KEY NOT NULL,
	"account_id" text NOT NULL,
	"device_id" text NOT NULL,
	"installation_id" text NOT NULL,
	"push_token" text NOT NULL,
	"platform" text DEFAULT 'android_synthetic' NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"account_epoch" integer DEFAULT 1 NOT NULL,
	"os_permission_granted" boolean DEFAULT false NOT NULL,
	"push_consent_enabled" boolean DEFAULT true NOT NULL,
	"revoked_reason" text,
	"revoked_at" timestamp with time zone,
	"deleted_at" timestamp with time zone,
	"last_seen_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "notification_deliveries" (
	"id" text PRIMARY KEY NOT NULL,
	"account_id" text NOT NULL,
	"notification_id" text NOT NULL,
	"binding_id" text,
	"dedup_key" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"attempt_count" integer DEFAULT 0 NOT NULL,
	"max_attempts" integer DEFAULT 5 NOT NULL,
	"provider_message_id" text,
	"last_error_code" text,
	"next_retry_at" timestamp with time zone,
	"dispatched_at" timestamp with time zone,
	"created_at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "notifications" (
	"id" text PRIMARY KEY NOT NULL,
	"account_id" text NOT NULL,
	"job_run_id" text,
	"dedup_key" text NOT NULL,
	"event_type" text NOT NULL,
	"target_route" text NOT NULL,
	"revision" integer NOT NULL,
	"account_epoch" integer DEFAULT 1 NOT NULL,
	"read_at" timestamp with time zone,
	"created_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
ALTER TABLE "device_bindings" ADD CONSTRAINT "device_bindings_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notification_deliveries" ADD CONSTRAINT "notification_deliveries_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notification_deliveries" ADD CONSTRAINT "notification_deliveries_notification_id_notifications_id_fk" FOREIGN KEY ("notification_id") REFERENCES "public"."notifications"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notification_deliveries" ADD CONSTRAINT "notification_deliveries_binding_id_device_bindings_id_fk" FOREIGN KEY ("binding_id") REFERENCES "public"."device_bindings"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_job_run_id_job_runs_id_fk" FOREIGN KEY ("job_run_id") REFERENCES "public"."job_runs"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "device_bindings_account_device_idx" ON "device_bindings" USING btree ("account_id","device_id");--> statement-breakpoint
CREATE INDEX "device_bindings_push_token_idx" ON "device_bindings" USING btree ("push_token");--> statement-breakpoint
CREATE UNIQUE INDEX "notification_deliveries_account_dedup_idx" ON "notification_deliveries" USING btree ("account_id","dedup_key");--> statement-breakpoint
CREATE INDEX "notification_deliveries_status_idx" ON "notification_deliveries" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "notifications_account_dedup_idx" ON "notifications" USING btree ("account_id","dedup_key");--> statement-breakpoint
CREATE INDEX "notifications_account_revision_idx" ON "notifications" USING btree ("account_id","revision");--> statement-breakpoint
ALTER TABLE "device_bindings" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "device_bindings" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE POLICY "device_bindings_tenant_isolation" ON "device_bindings" FOR ALL USING ("account_id" = NULLIF(current_setting('app.account_id', true), '')) WITH CHECK ("account_id" = NULLIF(current_setting('app.account_id', true), ''));--> statement-breakpoint
ALTER TABLE "notifications" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "notifications" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE POLICY "notifications_tenant_isolation" ON "notifications" FOR ALL USING ("account_id" = NULLIF(current_setting('app.account_id', true), '')) WITH CHECK ("account_id" = NULLIF(current_setting('app.account_id', true), ''));--> statement-breakpoint
ALTER TABLE "notification_deliveries" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "notification_deliveries" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE POLICY "notification_deliveries_tenant_isolation" ON "notification_deliveries" FOR ALL USING ("account_id" = NULLIF(current_setting('app.account_id', true), '')) WITH CHECK ("account_id" = NULLIF(current_setting('app.account_id', true), ''));--> statement-breakpoint
CREATE TABLE "device_push_claims" (
	"claim_hash" text PRIMARY KEY NOT NULL,
	"owner_account_id" text NOT NULL,
	"owner_binding_id" text NOT NULL,
	"updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
ALTER TABLE "device_push_claims" ADD CONSTRAINT "device_push_claims_owner_account_id_accounts_id_fk" FOREIGN KEY ("owner_account_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "device_push_claims" ADD CONSTRAINT "device_push_claims_owner_binding_id_device_bindings_id_fk" FOREIGN KEY ("owner_binding_id") REFERENCES "public"."device_bindings"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "device_push_claims_account_idx" ON "device_push_claims" USING btree ("owner_account_id");--> statement-breakpoint
CREATE INDEX "device_push_claims_binding_idx" ON "device_push_claims" USING btree ("owner_binding_id");