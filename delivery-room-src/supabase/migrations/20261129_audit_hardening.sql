-- Pre-pilot audit fixes (advisor findings).
-- 1. Trigger function should not be callable through the API.
revoke all on function public.enforce_staff_seats() from public, anon, authenticated;
-- 2. Pin search_path on the due-date trigger.
alter function public.reset_reminders_on_due_change() set search_path = public;
-- Rollback: grant execute on function public.enforce_staff_seats() to public; alter function public.reset_reminders_on_due_change() reset search_path;
