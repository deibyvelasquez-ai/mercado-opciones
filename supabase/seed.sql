-- OPTIONS ACADEMY · Optional Seed Data (Live Sessions)
-- Run AFTER schema.sql in Supabase SQL Editor.

insert into public.live_sessions (title_es, title_en, instructor_name, level, scheduled_at, tier_required)
values
  (
    'Fundamentos: Cómo leer una cadena de opciones CALL y PUT',
    'Fundamentals: How to read a CALL & PUT options chain',
    'Elena Vance, CFA (Edu)',
    'beginner',
    now() + interval '2 days',
    'free'
  ),
  (
    'Taller práctico: Covered Calls paso a paso en mercado lateral',
    'Hands-on Workshop: Step-by-step Covered Calls in sideways markets',
    'Carlos Méndez',
    'intermediate',
    now() + interval '5 days',
    'premium'
  ),
  (
    'Gestión de riesgo en Iron Condor y volatilidad implícita',
    'Risk Management in Iron Condors & Implied Volatility',
    'Elena Vance, CFA (Edu)',
    'advanced',
    now() + interval '8 days',
    'community'
  );

-- Note: To promote your first registered user to Administrator, run:
-- update public.profiles set role = 'admin', plan = 'community' where email = 'tu-email@ejemplo.com';
