-- Create recruitment table for student status processing agency
CREATE TABLE IF NOT EXISTS recruitment (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    birth_date DATE NOT NULL,
    passport_number VARCHAR(50) NOT NULL,
    highschool_graduation_date DATE NOT NULL,
    poland_entry_date DATE NOT NULL,
    program_position VARCHAR(200) NOT NULL,
    passport_photo_url TEXT,
    highschool_diploma_url TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_process', 'ready', 'cancelled')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    company_id TEXT REFERENCES companies(id) ON DELETE CASCADE
);

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_recruitment_status ON recruitment(status);
CREATE INDEX IF NOT EXISTS idx_recruitment_company_id ON recruitment(company_id);
CREATE INDEX IF NOT EXISTS idx_recruitment_created_at ON recruitment(created_at DESC);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Drop trigger if it exists and create new one
DROP TRIGGER IF EXISTS update_recruitment_updated_at ON recruitment;
CREATE TRIGGER update_recruitment_updated_at 
    BEFORE UPDATE ON recruitment 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Add RLS policies
ALTER TABLE recruitment ENABLE ROW LEVEL SECURITY;

-- Allow users to see recruitment records for their company
CREATE POLICY "Users can view recruitment for their company" ON recruitment
    FOR SELECT
    USING (
        company_id = (SELECT current_setting('app.current_company_id', true)::text)
    );

-- Allow users to insert recruitment records for their company
CREATE POLICY "Users can insert recruitment for their company" ON recruitment
    FOR INSERT
    WITH CHECK (
        company_id = (SELECT current_setting('app.current_company_id', true)::text)
    );

-- Allow users to update recruitment records for their company
CREATE POLICY "Users can update recruitment for their company" ON recruitment
    FOR UPDATE
    USING (
        company_id = (SELECT current_setting('app.current_company_id', true)::text)
    )
    WITH CHECK (
        company_id = (SELECT current_setting('app.current_company_id', true)::text)
    );

-- Allow users to delete recruitment records for their company
CREATE POLICY "Users can delete recruitment for their company" ON recruitment
    FOR DELETE
    USING (
        company_id = (SELECT current_setting('app.current_company_id', true)::text)
    );