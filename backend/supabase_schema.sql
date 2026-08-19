-- ==============================================================================
-- Somnus Clinical Decision Support System - Supabase Schema
-- ==============================================================================

-- 1. Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Conversations Table
CREATE TABLE IF NOT EXISTS public.conversations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL DEFAULT 'New Clinical Query',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Messages Table
CREATE TABLE IF NOT EXISTS public.messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    conversation_id UUID REFERENCES public.conversations(id) ON DELETE CASCADE NOT NULL,
    sender TEXT NOT NULL CHECK (sender IN ('user', 'assistant')),
    content TEXT NOT NULL,
    evidence JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Patient Sleep Logs Table (Patient Analytics)
CREATE TABLE IF NOT EXISTS public.patient_sleep_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    log_date DATE NOT NULL DEFAULT CURRENT_DATE,
    
    -- Sleep data
    sleep_latency_min INT DEFAULT 0,
    waso_min INT DEFAULT 0,
    total_sleep_hours NUMERIC(3,1) NOT NULL DEFAULT 0.0,
    time_in_bed_hours NUMERIC(3,1) NOT NULL DEFAULT 0.0,
    
    -- Auto-calculated Sleep Efficiency %
    sleep_efficiency NUMERIC(4,1) GENERATED ALWAYS AS (
        CASE 
            WHEN time_in_bed_hours > 0 THEN ROUND((total_sleep_hours / time_in_bed_hours) * 100, 1)
            ELSE 0.0
        END
    ) STORED,
    
    -- Clinical classification
    insomnia_type TEXT CHECK (insomnia_type IN ('onset', 'maintenance', 'terminal', 'mixed', 'unspecified')),
    chronicity TEXT CHECK (chronicity IN ('acute', 'chronic', 'persistent_poor_sleep')),
    estimated_isi INT CHECK (estimated_isi BETWEEN 0 AND 28),
    cbt_adherence_score INT CHECK (cbt_adherence_score BETWEEN 0 AND 100),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. Row Level Security (RLS)
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patient_sleep_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own conversations"
ON public.conversations FOR ALL
USING (auth.uid() = user_id OR auth.uid() IS NULL)
WITH CHECK (auth.uid() = user_id OR auth.uid() IS NULL);

CREATE POLICY "Users can manage messages in their conversations"
ON public.messages FOR ALL
USING (
    EXISTS (
        SELECT 1 FROM public.conversations
        WHERE public.conversations.id = public.messages.conversation_id
        AND (public.conversations.user_id = auth.uid() OR auth.uid() IS NULL)
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.conversations
        WHERE public.conversations.id = public.messages.conversation_id
        AND (public.conversations.user_id = auth.uid() OR auth.uid() IS NULL)
    )
);

CREATE POLICY "Users can manage their own sleep logs"
ON public.patient_sleep_logs FOR ALL
USING (auth.uid() = user_id OR auth.uid() IS NULL)
WITH CHECK (auth.uid() = user_id OR auth.uid() IS NULL);

-- Indexes for optimal performance
CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON public.messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_conversations_user_id ON public.conversations(user_id);
CREATE INDEX IF NOT EXISTS idx_sleep_logs_user_id ON public.patient_sleep_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_sleep_logs_date ON public.patient_sleep_logs(log_date);

