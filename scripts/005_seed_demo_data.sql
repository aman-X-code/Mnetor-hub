-- Demo data for testing the application
-- Run this after creating a user account through the app

-- Insert default availability for mentors (9 AM - 5 PM, Monday-Friday)
-- This will be linked to mentors after they are created

-- Note: To test the system:
-- 1. Sign up as a user with role "admin" 
-- 2. Sign up as a user with role "mentor"
-- 3. Sign up as a user with role "sales"
-- 4. As admin, create a mentor profile for the mentor user
-- 5. As sales, schedule sessions with the mentor

-- Sample availability template (uncomment and modify with actual mentor_id after setup):
-- INSERT INTO public.mentor_availability (mentor_id, day_of_week, start_time, end_time, is_available)
-- VALUES
--   ('MENTOR_UUID', 1, '09:00', '17:00', true),  -- Monday
--   ('MENTOR_UUID', 2, '09:00', '17:00', true),  -- Tuesday
--   ('MENTOR_UUID', 3, '09:00', '17:00', true),  -- Wednesday
--   ('MENTOR_UUID', 4, '09:00', '17:00', true),  -- Thursday
--   ('MENTOR_UUID', 5, '09:00', '17:00', true);  -- Friday
