-- ============================================================
-- HMT FLASH STUDY - SUPABASE DATABASE SCHEMA WITH ADMIN ROLE
-- Execute this script in your Supabase SQL Editor
-- ============================================================

-- 1. Enable Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. Create PROFILES Table with ROLE
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE,
  display_name TEXT DEFAULT 'Người học',
  birth_date DATE,
  role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  account_status TEXT DEFAULT 'active' CHECK (account_status IN ('active', 'disabled', 'pending')),
  registration_completed BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Ensure column 'role' exists if migrating from older schema
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'profiles' AND column_name = 'role'
  ) THEN
    ALTER TABLE public.profiles ADD COLUMN role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin'));
  END IF;
END $$;

-- 3. Create LEARNING_PROGRESS Table (Stores Tree XP, Streak, Completed Lessons & User Settings)
CREATE TABLE IF NOT EXISTS public.learning_progress (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE UNIQUE NOT NULL,
  state JSONB NOT NULL DEFAULT '{}'::jsonb,
  schema_version INT DEFAULT 1,
  client_updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Create ATTEMPT_HISTORY Table (Stores detailed test submissions)
CREATE TABLE IF NOT EXISTS public.attempt_history (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  lesson_id TEXT NOT NULL,
  lesson_title TEXT NOT NULL,
  track_id TEXT NOT NULL, -- 'grammar', 'topics', 'cefr'
  level TEXT NOT NULL,    -- 'easy', 'medium', 'hard'
  correct_count INT NOT NULL,
  total_questions INT NOT NULL,
  score_percent NUMERIC(5,2) NOT NULL,
  rating INT DEFAULT 0 CHECK (rating BETWEEN 0 AND 3),
  completed_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Create USER_NOTEBOOK Table (Word bookmarks for review)
CREATE TABLE IF NOT EXISTS public.user_notebook (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  word TEXT NOT NULL,
  deck_id TEXT,
  meaning_vi TEXT,
  pos TEXT,
  memory_level INT DEFAULT 0, -- 0: Cần ôn, 1: Đang nhớ, 2: Đã thuộc
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, word)
);

-- 6. Helper Function: Check Admin Permission (SECURITY DEFINER)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 7. Row Level Security (RLS) Setup
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attempt_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_notebook ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if need to recreate cleanly
DROP POLICY IF EXISTS "Users can read own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Admins can update all profiles" ON public.profiles;
DROP POLICY IF EXISTS "profiles_select_policy" ON public.profiles;
DROP POLICY IF EXISTS "profiles_update_policy" ON public.profiles;

DROP POLICY IF EXISTS "Users can manage own learning progress" ON public.learning_progress;
DROP POLICY IF EXISTS "Admins can view all learning progress" ON public.learning_progress;
DROP POLICY IF EXISTS "learning_progress_all_policy" ON public.learning_progress;

DROP POLICY IF EXISTS "Users can manage own attempt history" ON public.attempt_history;
DROP POLICY IF EXISTS "Admins can view all attempt history" ON public.attempt_history;
DROP POLICY IF EXISTS "attempt_history_all_policy" ON public.attempt_history;

DROP POLICY IF EXISTS "Users can manage own notebook" ON public.user_notebook;
DROP POLICY IF EXISTS "Admins can view all notebooks" ON public.user_notebook;
DROP POLICY IF EXISTS "notebook_all_policy" ON public.user_notebook;

-- Profiles Policies (Non-recursive check via auth.jwt())
CREATE POLICY "profiles_select_policy"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (
    auth.uid() = id
    OR LOWER(auth.jwt()->>'email') = 'admin@gmail.com'
  );

CREATE POLICY "profiles_update_policy"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = id
    OR LOWER(auth.jwt()->>'email') = 'admin@gmail.com'
  );

CREATE POLICY "profiles_delete_policy"
  ON public.profiles FOR DELETE
  TO authenticated
  USING (
    LOWER(auth.jwt()->>'email') = 'admin@gmail.com'
    AND id <> auth.uid()
  );

-- Trigger: Prevent self privilege escalation (role, account_status)
CREATE OR REPLACE FUNCTION public.prevent_self_privilege_escalation()
RETURNS TRIGGER AS $$
BEGIN
  IF LOWER(COALESCE(auth.jwt()->>'email', '')) <> 'admin@gmail.com' THEN
    NEW.role := OLD.role;
    NEW.account_status := OLD.account_status;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS tr_prevent_self_privilege_escalation ON public.profiles;
CREATE TRIGGER tr_prevent_self_privilege_escalation
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.prevent_self_privilege_escalation();

-- Learning Progress Policies (Block disabled accounts)
CREATE POLICY "learning_progress_all_policy"
  ON public.learning_progress FOR ALL
  TO authenticated
  USING (
    (auth.uid() = user_id AND EXISTS (
      SELECT 1 FROM public.profiles WHERE id = auth.uid() AND account_status = 'active'
    ))
    OR LOWER(auth.jwt()->>'email') = 'admin@gmail.com'
  );

-- Attempt History Policies (Block disabled accounts)
CREATE POLICY "attempt_history_all_policy"
  ON public.attempt_history FOR ALL
  TO authenticated
  USING (
    (auth.uid() = user_id AND EXISTS (
      SELECT 1 FROM public.profiles WHERE id = auth.uid() AND account_status = 'active'
    ))
    OR LOWER(auth.jwt()->>'email') = 'admin@gmail.com'
  );

-- User Notebook Policies (Block disabled accounts)
CREATE POLICY "notebook_all_policy"
  ON public.user_notebook FOR ALL
  TO authenticated
  USING (
    (auth.uid() = user_id AND EXISTS (
      SELECT 1 FROM public.profiles WHERE id = auth.uid() AND account_status = 'active'
    ))
    OR LOWER(auth.jwt()->>'email') = 'admin@gmail.com'
  );

-- 8. Trigger to automatically create a profile record when a new user signs up in Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  assigned_role TEXT := 'user';
BEGIN
  IF LOWER(new.email) = 'admin@gmail.com' THEN
    assigned_role := 'admin';
  END IF;

  INSERT INTO public.profiles (id, email, display_name, role)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)),
    assigned_role
  )
  ON CONFLICT (id) DO UPDATE
  SET email = EXCLUDED.email,
      role = CASE WHEN LOWER(EXCLUDED.email) = 'admin@gmail.com' THEN 'admin' ELSE public.profiles.role END;

  INSERT INTO public.learning_progress (user_id, state)
  VALUES (
    new.id,
    jsonb_build_object(
      'totalXp', 0,
      'streak', 1,
      'treeStage', 1,
      'completedLessons', '{}'::jsonb,
      'lastActiveDate', to_char(NOW(), 'YYYY-MM-DD'),
      'dailyDate', to_char(NOW(), 'YYYY-MM-DD'),
      'dailyXp', 0,
      'dailyLevels', 0,
      'dailyCorrect', 0
    )
  )
  ON CONFLICT (user_id) DO NOTHING;

  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 9. RPC Functions for complete registration
CREATE OR REPLACE FUNCTION public.complete_registration(
  learner_display_name TEXT,
  learner_birth_date DATE DEFAULT NULL
)
RETURNS JSON AS $$
DECLARE
  v_user_id UUID := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  UPDATE public.profiles
  SET
    display_name = learner_display_name,
    birth_date = learner_birth_date,
    registration_completed = TRUE,
    updated_at = NOW()
  WHERE id = v_user_id;

  RETURN json_build_object('success', TRUE);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 10. RPC Function: Admin Delete User (Deletes from auth.users, cascading to all tables)
CREATE OR REPLACE FUNCTION public.admin_delete_user(target_user_id UUID)
RETURNS JSON AS $$
BEGIN
  IF LOWER(COALESCE(auth.jwt()->>'email', '')) <> 'admin@gmail.com' THEN
    RAISE EXCEPTION 'Chỉ quản trị viên mới có quyền thực hiện thao tác này';
  END IF;

  IF target_user_id = auth.uid() THEN
    RAISE EXCEPTION 'Không thể xóa tài khoản của chính mình';
  END IF;

  DELETE FROM auth.users WHERE id = target_user_id;

  RETURN json_build_object('success', TRUE);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 10b. Table & RPCs: Password Reset Requests (User submits email -> Admin resets in Dashboard)
CREATE TABLE IF NOT EXISTS public.password_reset_requests (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'resolved', 'dismissed')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

ALTER TABLE public.password_reset_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "password_reset_requests_admin_policy" ON public.password_reset_requests;
CREATE POLICY "password_reset_requests_admin_policy"
  ON public.password_reset_requests FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
    OR LOWER(COALESCE(auth.jwt()->>'email', '')) = 'admin@gmail.com'
  );

-- Public-safe RPC allowing guests/users to submit a reset request without exposing profiles
CREATE OR REPLACE FUNCTION public.submit_password_reset_request(request_email TEXT)
RETURNS JSON AS $$
DECLARE
  v_clean_email TEXT := LOWER(TRIM(COALESCE(request_email, '')));
  v_user_id UUID;
  v_existing_id UUID;
BEGIN
  IF v_clean_email = '' OR POSITION('@' IN v_clean_email) = 0 THEN
    RAISE EXCEPTION 'Địa chỉ email không hợp lệ';
  END IF;

  SELECT id INTO v_user_id
  FROM public.profiles
  WHERE LOWER(email) = v_clean_email
  LIMIT 1;

  SELECT id INTO v_existing_id
  FROM public.password_reset_requests
  WHERE LOWER(email) = v_clean_email AND status = 'pending'
  LIMIT 1;

  IF v_existing_id IS NOT NULL THEN
    UPDATE public.password_reset_requests
    SET user_id = COALESCE(user_id, v_user_id),
        created_at = NOW()
    WHERE id = v_existing_id;
  ELSE
    INSERT INTO public.password_reset_requests (user_id, email, status)
    VALUES (v_user_id, v_clean_email, 'pending');
  END IF;

  RETURN json_build_object('success', TRUE);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions;

REVOKE ALL ON FUNCTION public.submit_password_reset_request(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_password_reset_request(TEXT) TO anon, authenticated;

-- 10c. RPC Function: Admin Reset User Password (Admin-only, auto-resolves pending requests)
CREATE OR REPLACE FUNCTION public.admin_reset_user_password(
  target_user_id UUID,
  new_password TEXT
)
RETURNS JSON AS $$
DECLARE
  v_updated INT := 0;
  v_email TEXT;
BEGIN
  IF NOT (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
    OR LOWER(COALESCE(auth.jwt()->>'email', '')) = 'admin@gmail.com'
  ) THEN
    RAISE EXCEPTION 'Chỉ quản trị viên mới có quyền đặt lại mật khẩu học viên';
  END IF;

  IF new_password IS NULL OR LENGTH(TRIM(new_password)) < 6 THEN
    RAISE EXCEPTION 'Mật khẩu mới phải có tối thiểu 6 ký tự';
  END IF;

  UPDATE auth.users
  SET encrypted_password = crypt(new_password, gen_salt('bf')),
      updated_at = NOW()
  WHERE id = target_user_id
  RETURNING email INTO v_email;

  GET DIAGNOSTICS v_updated = ROW_COUNT;
  IF v_updated = 0 THEN
    RAISE EXCEPTION 'Không tìm thấy tài khoản người dùng tương ứng';
  END IF;

  -- Mark any pending reset requests for this user/email as resolved
  UPDATE public.password_reset_requests
  SET status = 'resolved',
      resolved_at = NOW()
  WHERE status = 'pending'
    AND (user_id = target_user_id OR LOWER(email) = LOWER(COALESCE(v_email, '')));

  RETURN json_build_object('success', TRUE);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions;

REVOKE ALL ON FUNCTION public.admin_reset_user_password(UUID, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_reset_user_password(UUID, TEXT) TO authenticated;

-- 11. Seed Default Admin Account: admin@gmail.com / 12345678a
DO $$
DECLARE
  v_admin_id UUID;
BEGIN
  SELECT id INTO v_admin_id FROM auth.users WHERE email = 'admin@gmail.com';

  IF v_admin_id IS NULL THEN
    v_admin_id := gen_random_uuid();
    INSERT INTO auth.users (
      id,
      instance_id,
      email,
      encrypted_password,
      email_confirmed_at,
      raw_app_meta_data,
      raw_user_meta_data,
      created_at,
      updated_at,
      role,
      aud,
      confirmation_token
    ) VALUES (
      v_admin_id,
      '00000000-0000-0000-0000-000000000000',
      'admin@gmail.com',
      crypt('12345678a', gen_salt('bf')),
      NOW(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"display_name":"HMT Super Admin"}'::jsonb,
      NOW(),
      NOW(),
      'authenticated',
      'authenticated',
      ''
    );
  ELSE
    -- If already exists, update password and metadata
    UPDATE auth.users
    SET encrypted_password = crypt('12345678a', gen_salt('bf')),
        email_confirmed_at = COALESCE(email_confirmed_at, NOW()),
        raw_user_meta_data = COALESCE(raw_user_meta_data, '{}'::jsonb) || '{"display_name":"HMT Super Admin"}'::jsonb,
        updated_at = NOW()
    WHERE id = v_admin_id;
  END IF;

  -- Ensure profile exists with role admin
  INSERT INTO public.profiles (id, email, display_name, role, account_status)
  VALUES (
    v_admin_id,
    'admin@gmail.com',
    'HMT Super Admin',
    'admin',
    'active'
  )
  ON CONFLICT (id) DO UPDATE
  SET role = 'admin',
      account_status = 'active',
      display_name = 'HMT Super Admin',
      updated_at = NOW();

  -- Ensure learning_progress exists
  INSERT INTO public.learning_progress (user_id, state)
  VALUES (
    v_admin_id,
    jsonb_build_object(
      'totalXp', 25000,
      'streak', 14,
      'treeStage', 6,
      'completedLessons', '{}'::jsonb,
      'lastActiveDate', to_char(NOW(), 'YYYY-MM-DD'),
      'dailyDate', to_char(NOW(), 'YYYY-MM-DD'),
      'dailyXp', 500,
      'dailyLevels', 5,
      'dailyCorrect', 50
    )
  )
  ON CONFLICT (user_id) DO NOTHING;
END $$;
