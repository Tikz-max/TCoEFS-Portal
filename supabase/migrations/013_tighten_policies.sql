-- Closes gaps that let a signed-in person change records only staff should
-- change, by calling the database directly instead of using the portal.
-- The portal itself writes these records with the service role.
-- Safe to run more than once.

BEGIN;

-- Profiles: nobody can give themselves a staff role or approve themselves.
DROP POLICY IF EXISTS profiles_insert_own ON profiles;
CREATE POLICY profiles_insert_own ON profiles
  FOR INSERT
  WITH CHECK (user_id = auth.uid() AND role = 'participant');

DROP POLICY IF EXISTS profiles_update_own ON profiles;
CREATE POLICY profiles_update_own ON profiles
  FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (
    user_id = auth.uid()
    AND role = (SELECT p.role FROM profiles p WHERE p.user_id = auth.uid())
    AND verification_status IS NOT DISTINCT FROM
      (SELECT p.verification_status FROM profiles p WHERE p.user_id = auth.uid())
  );

-- Applications: applicants can start and submit, but not approve.
DROP POLICY IF EXISTS applications_insert_own ON applications;
CREATE POLICY applications_insert_own ON applications
  FOR INSERT
  WITH CHECK (user_id = auth.uid() AND status = 'pending');

DROP POLICY IF EXISTS applications_update_own ON applications;
CREATE POLICY applications_update_own ON applications
  FOR UPDATE
  USING (user_id = auth.uid() AND status = 'pending')
  WITH CHECK (user_id = auth.uid() AND status IN ('pending', 'review'));

DROP POLICY IF EXISTS training_applications_insert_own ON training_applications;
CREATE POLICY training_applications_insert_own ON training_applications
  FOR INSERT
  WITH CHECK (
    user_id = auth.uid()
    AND status = 'pending'
    AND EXISTS (
      SELECT 1 FROM training_programs
      WHERE training_programs.id = training_applications.training_id
        AND training_programs.status = 'published'
    )
  );

-- Payments: the server creates them, so nobody can add one already marked paid.
DROP POLICY IF EXISTS payments_insert_own ON payments;

-- Quizzes: the row holds the right answers, and the server marks attempts.
DROP POLICY IF EXISTS elearning_quizzes_select_enrolled ON elearning_quizzes;
DROP POLICY IF EXISTS elearning_quiz_submissions_insert_own ON elearning_quiz_submissions;

-- Training documents: these three were open to everyone, not only to staff.
DROP POLICY IF EXISTS training_documents_insert_admin ON training_documents;
DROP POLICY IF EXISTS training_documents_update_admin ON training_documents;
DROP POLICY IF EXISTS training_documents_delete_admin ON training_documents;

COMMIT;
