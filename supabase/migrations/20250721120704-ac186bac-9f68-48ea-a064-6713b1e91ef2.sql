-- Create founder questions table
CREATE TABLE public.founder_questions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  question_text TEXT NOT NULL,
  question_type TEXT NOT NULL DEFAULT 'text', -- text, multiple_choice, rating, textarea
  question_category TEXT NOT NULL, -- vision, team, strategy, personal
  options JSONB, -- for multiple choice questions
  order_sequence INTEGER NOT NULL,
  is_required BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create cofounder questions table
CREATE TABLE public.cofounder_questions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  question_text TEXT NOT NULL,
  question_type TEXT NOT NULL DEFAULT 'text',
  question_category TEXT NOT NULL, -- skills, collaboration, vision_alignment, personal
  options JSONB,
  order_sequence INTEGER NOT NULL,
  is_required BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create investor questions table
CREATE TABLE public.investor_questions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  question_text TEXT NOT NULL,
  question_type TEXT NOT NULL DEFAULT 'text',
  question_category TEXT NOT NULL, -- investment_focus, portfolio, value_add, personal
  options JSONB,
  order_sequence INTEGER NOT NULL,
  is_required BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all question tables
ALTER TABLE public.founder_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cofounder_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.investor_questions ENABLE ROW LEVEL SECURITY;

-- Create policies for public read access (questions are public)
CREATE POLICY "Anyone can view founder questions" ON public.founder_questions FOR SELECT USING (true);
CREATE POLICY "Anyone can view cofounder questions" ON public.cofounder_questions FOR SELECT USING (true);
CREATE POLICY "Anyone can view investor questions" ON public.investor_questions FOR SELECT USING (true);

-- Add triggers for updated_at
CREATE TRIGGER update_founder_questions_updated_at
  BEFORE UPDATE ON public.founder_questions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_cofounder_questions_updated_at
  BEFORE UPDATE ON public.cofounder_questions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_investor_questions_updated_at
  BEFORE UPDATE ON public.investor_questions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Insert founder questions (vision, startup idea, team-building mindset)
INSERT INTO public.founder_questions (question_text, question_type, question_category, options, order_sequence, is_required) VALUES
('What drives your entrepreneurial fire? Tell us about the moment you knew you had to build something meaningful.', 'textarea', 'vision', null, 1, true),
('Describe your startup idea in one compelling sentence that would make someone stop scrolling and pay attention.', 'textarea', 'vision', null, 2, true),
('What problem keeps you awake at night, knowing that solving it could change everything?', 'textarea', 'vision', null, 3, true),
('How do you envision your startup looking in 5 years? Paint us a picture of your dream outcome.', 'textarea', 'vision', null, 4, true),
('What''s your leadership philosophy when building and inspiring a team?', 'textarea', 'team', null, 5, true),
('How do you handle disagreement and conflict within your team? Share a specific approach.', 'textarea', 'team', null, 6, true),
('What qualities do you look for in potential co-founders or early team members?', 'multiple_choice', 'team', '{"options": ["Technical expertise", "Complementary skills", "Shared passion", "Strong work ethic", "Cultural fit", "Network connections"]}', 7, true),
('What''s your biggest fear about building a startup, and how are you overcoming it?', 'textarea', 'personal', null, 8, true),
('On a scale of 1-10, how ready are you to commit the next 2-3 years of your life to this vision?', 'rating', 'personal', '{"min": 1, "max": 10}', 9, true),
('What''s one non-obvious insight about your industry that gives you a competitive edge?', 'textarea', 'strategy', null, 10, true);

-- Insert cofounder questions (skills, collaboration style, alignment with vision)
INSERT INTO public.cofounder_questions (question_text, question_type, question_category, options, order_sequence, is_required) VALUES
('What unique superpower do you bring to a founding team that others might overlook?', 'textarea', 'skills', null, 1, true),
('Which skills energize you the most when working on challenging projects?', 'multiple_choice', 'skills', '{"options": ["Product development", "Technical architecture", "Marketing & growth", "Sales & partnerships", "Operations & strategy", "Design & user experience", "Data & analytics", "Finance & fundraising"]}', 2, true),
('Tell us about a time when you had to collaborate with someone who had a completely different working style. How did you make it work?', 'textarea', 'collaboration', null, 3, true),
('What''s your ideal way to give and receive feedback in a high-pressure environment?', 'textarea', 'collaboration', null, 4, true),
('How do you prefer to make important decisions - by consensus, delegation, or structured debate?', 'multiple_choice', 'collaboration', '{"options": ["Collaborative consensus", "Data-driven analysis", "Gut instinct with input", "Democratic voting", "Structured debate", "Expert delegation"]}', 5, true),
('What kind of startup vision excites you most? What problems do you feel called to solve?', 'textarea', 'vision_alignment', null, 6, true),
('How important is it that you deeply believe in your co-founder''s mission versus just respecting their execution ability?', 'rating', 'vision_alignment', '{"min": 1, "max": 10, "labels": {"1": "Execution matters most", "10": "Mission alignment is everything"}}', 7, true),
('What''s your biggest concern about joining someone else''s venture versus starting your own?', 'textarea', 'personal', null, 8, true),
('How do you stay motivated during the inevitable low points of a startup journey?', 'textarea', 'personal', null, 9, true),
('What does "successful partnership" look like to you in a co-founder relationship?', 'textarea', 'vision_alignment', null, 10, true);

-- Insert investor questions (investment interests, portfolio focus, value-add approach)
INSERT INTO public.investor_questions (question_text, question_type, question_category, options, order_sequence, is_required) VALUES
('What drew you to become an investor? Share the story behind your investment journey.', 'textarea', 'personal', null, 1, true),
('Which industries or problem spaces make you genuinely excited to write a check?', 'multiple_choice', 'investment_focus', '{"options": ["AI & Machine Learning", "HealthTech & Biotech", "FinTech & Crypto", "Climate & Sustainability", "EdTech & Future of Work", "Consumer & Retail", "Enterprise Software", "Deep Tech & Hardware", "Social Impact", "Emerging Markets"]}', 2, true),
('What stage of company growth do you find most compelling to invest in?', 'multiple_choice', 'investment_focus', '{"options": ["Pre-seed (idea stage)", "Seed (early product)", "Series A (product-market fit)", "Series B+ (scaling)", "Growth stage", "All stages depending on opportunity"]}', 3, true),
('Tell us about an investment thesis or trend you''re particularly bullish on right now.', 'textarea', 'investment_focus', null, 4, true),
('What''s your typical investment range, and how do you think about portfolio allocation?', 'multiple_choice', 'portfolio', '{"options": ["$1K - $10K (Angel)", "$10K - $50K (Active Angel)", "$50K - $250K (Super Angel)", "$250K - $1M (Institutional)", "$1M+ (Lead Investor)", "Flexible based on opportunity"]}', 5, true),
('Beyond capital, what unique value do you bring to your portfolio companies?', 'multiple_choice', 'value_add', '{"options": ["Industry expertise", "Network introductions", "Operational guidance", "Technical mentorship", "Go-to-market strategy", "Talent acquisition", "Follow-on funding", "Board experience"]}', 6, true),
('How hands-on do you prefer to be with your investments?', 'multiple_choice', 'value_add', '{"options": ["Very hands-on (weekly check-ins)", "Moderately involved (monthly updates)", "Available when needed", "Quarterly board participation", "Annual portfolio reviews", "Completely hands-off"]}', 7, true),
('What''s the most important quality you look for in founding teams?', 'textarea', 'portfolio', null, 8, true),
('Share a time when you helped a portfolio company overcome a major challenge. What was your approach?', 'textarea', 'value_add', null, 9, true),
('What''s your philosophy on supporting entrepreneurs through both successes and failures?', 'textarea', 'personal', null, 10, true);