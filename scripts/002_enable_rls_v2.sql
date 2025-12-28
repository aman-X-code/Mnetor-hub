-- Enable Row Level Security on all tables
-- Run this INSTEAD of 002_enable_rls.sql (fixes trigger permissions)

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mentors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mentor_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meeting_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Users policies (allow trigger to create profiles)
CREATE POLICY "Users can view all users" ON public.users FOR SELECT USING (true);
CREATE POLICY "Users can update their own profile" ON public.users FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert their own profile" ON public.users FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Service role can insert users" ON public.users FOR INSERT TO service_role WITH CHECK (true);

-- Mentors policies
CREATE POLICY "Anyone can view active mentors" ON public.mentors FOR SELECT USING (true);
CREATE POLICY "Admins can manage mentors" ON public.mentors FOR ALL USING (
  EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Mentors can update their own profile" ON public.mentors FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "Service role can insert mentors" ON public.mentors FOR INSERT TO service_role WITH CHECK (true);

-- Mentor availability policies
CREATE POLICY "Anyone can view mentor availability" ON public.mentor_availability FOR SELECT USING (true);
CREATE POLICY "Mentors can manage their availability" ON public.mentor_availability FOR ALL USING (
  EXISTS (SELECT 1 FROM public.mentors WHERE id = mentor_id AND user_id = auth.uid())
);
CREATE POLICY "Admins can manage all availability" ON public.mentor_availability FOR ALL USING (
  EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
);

-- Meeting links policies
CREATE POLICY "Anyone can view meeting links" ON public.meeting_links FOR SELECT USING (true);
CREATE POLICY "Mentors can manage their links" ON public.meeting_links FOR ALL USING (
  EXISTS (SELECT 1 FROM public.mentors WHERE id = mentor_id AND user_id = auth.uid())
);
CREATE POLICY "Admins can manage all links" ON public.meeting_links FOR ALL USING (
  EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
);

-- Sessions policies
CREATE POLICY "Sales can view their sessions" ON public.sessions FOR SELECT USING (
  sales_user_id = auth.uid() OR
  EXISTS (SELECT 1 FROM public.mentors WHERE id = mentor_id AND user_id = auth.uid()) OR
  EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Sales can create sessions" ON public.sessions FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('sales', 'admin'))
);
CREATE POLICY "Sales can update their sessions" ON public.sessions FOR UPDATE USING (
  sales_user_id = auth.uid() OR
  EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Admins can delete sessions" ON public.sessions FOR DELETE USING (
  EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
);

-- Notifications policies
CREATE POLICY "Users can view their notifications" ON public.notifications FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can update their notifications" ON public.notifications FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "System can create notifications" ON public.notifications FOR INSERT WITH CHECK (true);

-- Audit logs policies
CREATE POLICY "Admins can view all audit logs" ON public.audit_logs FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "System can create audit logs" ON public.audit_logs FOR INSERT WITH CHECK (true);
