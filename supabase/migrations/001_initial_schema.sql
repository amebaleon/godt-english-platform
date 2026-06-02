create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('student', 'teacher', 'admin', 'super_admin')),
  username text unique,
  name text not null,
  school text,
  grade text,
  status text not null default 'active' check (status in ('active', 'paused', 'left', 'test')),
  created_at timestamptz not null default now()
);

create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  teacher_id uuid references public.profiles(id),
  status text not null default 'active',
  created_at timestamptz not null default now()
);

create table if not exists public.class_members (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  status text not null default 'active',
  unique (class_id, student_id)
);

create table if not exists public.tests (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  level text,
  status text not null default 'draft',
  question_count integer not null check (question_count > 0),
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table if not exists public.test_files (
  id uuid primary key default gen_random_uuid(),
  test_id uuid not null references public.tests(id) on delete cascade,
  file_type text not null check (file_type in ('paper', 'audio', 'script')),
  storage_path text not null,
  mime_type text,
  created_at timestamptz not null default now()
);

create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  test_id uuid not null references public.tests(id) on delete cascade,
  number integer not null,
  answer_index integer check (answer_index between 1 and 5),
  points integer not null default 1,
  status text not null default 'active',
  unique (test_id, number)
);

create table if not exists public.question_assets (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions(id) on delete cascade,
  image_path text not null,
  page_no integer not null,
  crop_x numeric not null,
  crop_y numeric not null,
  crop_w numeric not null,
  crop_h numeric not null,
  confidence numeric,
  created_at timestamptz not null default now()
);

create table if not exists public.audio_segments (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions(id) on delete cascade,
  start_sec numeric not null,
  end_sec numeric not null,
  check (end_sec > start_sec)
);

create table if not exists public.scripts (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions(id) on delete cascade,
  sentence_index integer not null default 1,
  text text not null,
  required boolean not null default true,
  unique (question_id, sentence_index)
);

create table if not exists public.assignments (
  id uuid primary key default gen_random_uuid(),
  test_id uuid not null references public.tests(id),
  title text not null,
  visible_from timestamptz,
  due_at timestamptz,
  settings jsonb not null default '{}'::jsonb,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table if not exists public.assignment_targets (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  student_id uuid references public.profiles(id) on delete cascade,
  class_id uuid references public.classes(id) on delete cascade,
  check (student_id is not null or class_id is not null)
);

create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'in_progress',
  score integer,
  submitted_at timestamptz,
  created_at timestamptz not null default now(),
  unique (assignment_id, student_id)
);

create table if not exists public.submission_answers (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.submissions(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  selected_index integer check (selected_index between 1 and 5),
  is_correct boolean,
  updated_at timestamptz not null default now(),
  unique (submission_id, question_id)
);

create table if not exists public.wrong_question_reviews (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  status text not null default 'pending',
  listened_at timestamptz,
  completed_at timestamptz,
  unique (student_id, assignment_id, question_id)
);

create table if not exists public.shadowing_attempts (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  script_id uuid references public.scripts(id) on delete set null,
  recognized_text text,
  score integer,
  passed boolean not null default false,
  attempt_count integer not null default 1,
  created_at timestamptz not null default now()
);

create table if not exists public.processing_jobs (
  id uuid primary key default gen_random_uuid(),
  test_id uuid references public.tests(id) on delete cascade,
  job_type text not null,
  status text not null default 'queued',
  input jsonb not null default '{}'::jsonb,
  output jsonb not null default '{}'::jsonb,
  error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  grade text not null,
  school text,
  message text not null,
  status text not null default 'new',
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id),
  action text not null,
  target_table text,
  target_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_profiles_role on public.profiles(role);
create index if not exists idx_class_members_student on public.class_members(student_id);
create index if not exists idx_questions_test on public.questions(test_id);
create index if not exists idx_submissions_student on public.submissions(student_id);
create index if not exists idx_assignment_targets_student on public.assignment_targets(student_id);
create index if not exists idx_assignment_targets_class on public.assignment_targets(class_id);
