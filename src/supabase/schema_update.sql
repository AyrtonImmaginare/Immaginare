
-- Add shift column to employees
ALTER TABLE employees ADD COLUMN IF NOT EXISTS shift text DEFAULT 'Standard';

-- Create requests table
CREATE TABLE IF NOT EXISTS requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id text NOT NULL,
  employee_id text NOT NULL,
  type text NOT NULL, -- 'vacation', 'sick', 'personal', 'other'
  start_date date NOT NULL,
  end_date date NOT NULL,
  reason text,
  status text NOT NULL DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
  created_at timestamptz DEFAULT now()
);

-- RLS Policies for requests
ALTER TABLE requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enable read access for all users" ON requests FOR SELECT USING (true);
CREATE POLICY "Enable insert for all users" ON requests FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update for all users" ON requests FOR UPDATE USING (true);
