import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

// load .env from the backend root, independent of the working directory
dotenv.config({ path: join(dirname(fileURLToPath(import.meta.url)), '..', '.env') });

const url = process.env.SUPABASE_URL || 'https://placeholder.supabase.co';
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || 'placeholder-key';

if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
  console.warn('Supabase env not set. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env');
} else {
  console.log('Supabase host:', new URL(url).host);
}

// server-side client (service role)
export const supabase = createClient(url, key, {
  auth: { persistSession: false },
});

export const BUCKET = process.env.SUPABASE_BUCKET || 'uploads';
