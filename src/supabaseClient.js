import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://lmrswzxjottfwgztclxs.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_K7GPJjm3jrAOfUMsv8OBVA_-_3ksyte';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);