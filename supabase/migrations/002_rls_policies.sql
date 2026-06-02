alter table public.profiles enable row level security;
alter table public.classes enable row level security;
alter table public.class_members enable row level security;
alter table public.tests enable row level security;
alter table public.test_files enable row level security;
alter table public.questions enable row level security;
alter table public.question_assets enable row level security;
alter table public.audio_segments enable row level security;
alter table public.scripts enable row level security;
alter table public.assignments enable row level security;
alter table public.assignment_targets enable row level security;
alter table public.submissions enable row level security;
alter table public.submission_answers enable row level security;
alter table public.wrong_question_reviews enable row level security;
alter table public.shadowing_attempts enable row level security;
alter table public.processing_jobs enable row level security;
alter table public.inquiries enable row level security;
alter table public.audit_logs enable row level security;

create or replace function public.current_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_role() in ('teacher', 'admin', 'super_admin'), false)
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_role() in ('admin', 'super_admin'), false)
$$;

create policy "profiles view own or staff" on public.profiles
for select using (id = auth.uid() or public.is_staff());

create policy "students view own submissions" on public.submissions
for select using (student_id = auth.uid() or public.is_staff());

create policy "students mutate own submissions" on public.submissions
for insert with check (student_id = auth.uid());

create policy "students update own submissions" on public.submissions
for update using (student_id = auth.uid()) with check (student_id = auth.uid());

create policy "students view own answers" on public.submission_answers
for select using (
  exists (
    select 1 from public.submissions
    where submissions.id = submission_answers.submission_id
    and (submissions.student_id = auth.uid() or public.is_staff())
  )
);

create policy "students mutate own answers" on public.submission_answers
for all using (
  exists (
    select 1 from public.submissions
    where submissions.id = submission_answers.submission_id
    and submissions.student_id = auth.uid()
  )
) with check (
  exists (
    select 1 from public.submissions
    where submissions.id = submission_answers.submission_id
    and submissions.student_id = auth.uid()
  )
);

create policy "students view assigned assignments" on public.assignments
for select using (
  public.is_staff()
  or exists (
    select 1
    from public.assignment_targets at
    where at.assignment_id = assignments.id
    and (
      at.student_id = auth.uid()
      or exists (
        select 1 from public.class_members cm
        where cm.class_id = at.class_id
        and cm.student_id = auth.uid()
        and cm.status = 'active'
      )
    )
  )
);

create policy "staff manage core tables" on public.classes for all using (public.is_staff()) with check (public.is_staff());
create policy "staff manage class members" on public.class_members for all using (public.is_staff()) with check (public.is_staff());
create policy "staff manage tests" on public.tests for all using (public.is_staff()) with check (public.is_staff());
create policy "staff manage test files" on public.test_files for all using (public.is_staff()) with check (public.is_staff());
create policy "staff manage questions" on public.questions for all using (public.is_staff()) with check (public.is_staff());
create policy "staff manage assets" on public.question_assets for all using (public.is_staff()) with check (public.is_staff());
create policy "staff manage audio" on public.audio_segments for all using (public.is_staff()) with check (public.is_staff());
create policy "staff manage scripts" on public.scripts for all using (public.is_staff()) with check (public.is_staff());
create policy "staff manage assignments" on public.assignments for all using (public.is_staff()) with check (public.is_staff());
create policy "staff manage targets" on public.assignment_targets for all using (public.is_staff()) with check (public.is_staff());
create policy "staff view reviews" on public.wrong_question_reviews for select using (public.is_staff() or student_id = auth.uid());
create policy "students manage own reviews" on public.wrong_question_reviews for all using (student_id = auth.uid()) with check (student_id = auth.uid());
create policy "staff view shadowing" on public.shadowing_attempts for select using (public.is_staff() or student_id = auth.uid());
create policy "students insert own shadowing" on public.shadowing_attempts for insert with check (student_id = auth.uid());
create policy "staff manage jobs" on public.processing_jobs for all using (public.is_staff()) with check (public.is_staff());
create policy "admins manage inquiries" on public.inquiries for all using (public.is_admin()) with check (public.is_admin());
create policy "admins view audit logs" on public.audit_logs for select using (public.is_admin());

create policy "assigned students view questions" on public.questions
for select using (
  public.is_staff()
  or exists (
    select 1
    from public.assignments a
    join public.assignment_targets at on at.assignment_id = a.id
    where a.test_id = questions.test_id
    and (
      at.student_id = auth.uid()
      or exists (
        select 1 from public.class_members cm
        where cm.class_id = at.class_id
        and cm.student_id = auth.uid()
        and cm.status = 'active'
      )
    )
  )
);
