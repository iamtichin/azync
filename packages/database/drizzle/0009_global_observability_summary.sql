CREATE POLICY "job_runs_ops_summary_read" ON "job_runs"
  AS PERMISSIVE
  FOR SELECT
  USING (
    current_user = 'migrator'
    AND NULLIF(current_setting('app.ops_aggregate_scope', true), '') = 'summary_only'
  );--> statement-breakpoint
CREATE POLICY "notification_deliveries_ops_summary_read" ON "notification_deliveries"
  AS PERMISSIVE
  FOR SELECT
  USING (
    current_user = 'migrator'
    AND NULLIF(current_setting('app.ops_aggregate_scope', true), '') = 'summary_only'
  );--> statement-breakpoint
CREATE OR REPLACE FUNCTION public.azync_global_observability_summary(p_now timestamptz DEFAULT now())
RETURNS TABLE (
  queued_jobs integer,
  running_jobs integer,
  failed_jobs integer,
  stale_leases integer,
  oldest_queue_lag_sec integer,
  latest_heartbeat_at timestamptz,
  outbox_pending integer,
  outbox_failed integer,
  outbox_dead_letters integer,
  oldest_outbox_lag_sec integer
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  PERFORM set_config('app.ops_aggregate_scope', 'summary_only', true);
  RETURN QUERY
  SELECT
    jr.queued_jobs,
    jr.running_jobs,
    jr.failed_jobs,
    jr.stale_leases,
    jr.oldest_queue_lag_sec,
    jr.latest_heartbeat_at,
    nd.outbox_pending,
    nd.outbox_failed,
    nd.outbox_dead_letters,
    nd.oldest_outbox_lag_sec
  FROM (
    SELECT
      COUNT(*) FILTER (WHERE status = 'queued')::integer AS queued_jobs,
      COUNT(*) FILTER (WHERE status = 'running')::integer AS running_jobs,
      COUNT(*) FILTER (WHERE status = 'failed')::integer AS failed_jobs,
      COUNT(*) FILTER (WHERE status = 'running' AND lease_expires_at < p_now)::integer AS stale_leases,
      CASE
        WHEN MIN(created_at) FILTER (WHERE status = 'queued') IS NULL THEN 0
        ELSE GREATEST(0, FLOOR(EXTRACT(EPOCH FROM (p_now - MIN(created_at) FILTER (WHERE status = 'queued')))))::integer
      END AS oldest_queue_lag_sec,
      MAX(heartbeat_at) AS latest_heartbeat_at
    FROM public.job_runs
  ) jr
  CROSS JOIN (
    SELECT
      COUNT(*) FILTER (WHERE status = 'pending')::integer AS outbox_pending,
      COUNT(*) FILTER (WHERE status = 'failed')::integer AS outbox_failed,
      COUNT(*) FILTER (WHERE status = 'dead_letter')::integer AS outbox_dead_letters,
      CASE
        WHEN MIN(created_at) FILTER (WHERE status = 'pending') IS NULL THEN 0
        ELSE GREATEST(0, FLOOR(EXTRACT(EPOCH FROM (p_now - MIN(created_at) FILTER (WHERE status = 'pending')))))::integer
      END AS oldest_outbox_lag_sec
    FROM public.notification_deliveries
  ) nd;
  PERFORM set_config('app.ops_aggregate_scope', '', true);
END;
$$;--> statement-breakpoint
ALTER FUNCTION public.azync_global_observability_summary(timestamptz) OWNER TO migrator;--> statement-breakpoint
REVOKE ALL ON FUNCTION public.azync_global_observability_summary(timestamptz) FROM PUBLIC;--> statement-breakpoint
GRANT EXECUTE ON FUNCTION public.azync_global_observability_summary(timestamptz) TO api_runtime, worker_runtime;
