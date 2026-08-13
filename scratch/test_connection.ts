import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';

// Read .env.local manually
const envPath = path.resolve(process.cwd(), '.env.local');
const envContent = fs.readFileSync(envPath, 'utf-8');

let supabaseUrl = '';
let supabaseAnonKey = '';

for (const line of envContent.split('\n')) {
  if (line.startsWith('VITE_SUPABASE_URL=')) {
    supabaseUrl = line.replace('VITE_SUPABASE_URL=', '').trim();
  }
  if (line.startsWith('VITE_SUPABASE_ANON_KEY=')) {
    supabaseAnonKey = line.replace('VITE_SUPABASE_ANON_KEY=', '').trim();
  }
}

console.log('Testing Supabase project URL:', supabaseUrl);

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testSchema() {
  const tables = ['profiles', 'user_settings', 'courses', 'tasks', 'study_sessions', 'grades'];

  for (const table of tables) {
    const { data, error } = await supabase.from(table).select('*').limit(1);
    if (error) {
      console.log(`❌ Table [${table}]:`, error.message);
    } else {
      console.log(`✅ Table [${table}]: EXISTS (rows: ${data?.length})`);
    }
  }
}

testSchema();
