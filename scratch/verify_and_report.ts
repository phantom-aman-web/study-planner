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

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function checkDatabaseSchema() {
  console.log('🔍 Checking Supabase Schema for project:', supabaseUrl);

  const tables = [
    'profiles',
    'user_settings',
    'courses',
    'tasks',
    'study_sessions',
    'grades',
  ];

  const results: Record<string, boolean> = {};

  for (const table of tables) {
    const { data, error } = await supabase.from(table).select('*').limit(1);
    if (error) {
      results[table] = false;
      console.log(`❌ Table [public.${table}]: Not Found (${error.message})`);
    } else {
      results[table] = true;
      console.log(`✅ Table [public.${table}]: Verified & Active!`);
    }
  }

  const allExist = Object.values(results).every(Boolean);
  if (allExist) {
    console.log('\n🎉 ALL TABLES SUCCESSFULLY CREATED AND VERIFIED!');
  } else {
    console.log('\n⚠️ Migration SQL needs to be executed in Supabase SQL Editor.');
  }
}

checkDatabaseSchema();
