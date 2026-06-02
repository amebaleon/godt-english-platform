drop policy if exists "public assets are readable" on storage.objects;

revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;

create index if not exists idx_assignment_targets_assignment on public.assignment_targets(assignment_id);
create index if not exists idx_assignments_created_by on public.assignments(created_by);
create index if not exists idx_assignments_test on public.assignments(test_id);
create index if not exists idx_audio_segments_question on public.audio_segments(question_id);
create index if not exists idx_audit_logs_actor on public.audit_logs(actor_id);
create index if not exists idx_classes_teacher on public.classes(teacher_id);
create index if not exists idx_processing_jobs_test on public.processing_jobs(test_id);
create index if not exists idx_question_assets_question on public.question_assets(question_id);
create index if not exists idx_shadowing_attempts_student on public.shadowing_attempts(student_id);
create index if not exists idx_shadowing_attempts_question on public.shadowing_attempts(question_id);
create index if not exists idx_shadowing_attempts_script on public.shadowing_attempts(script_id);
create index if not exists idx_submission_answers_question on public.submission_answers(question_id);
create index if not exists idx_test_files_test on public.test_files(test_id);
create index if not exists idx_tests_created_by on public.tests(created_by);
create index if not exists idx_wrong_reviews_assignment on public.wrong_question_reviews(assignment_id);
create index if not exists idx_wrong_reviews_question on public.wrong_question_reviews(question_id);
