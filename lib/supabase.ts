import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://igyggguyzpmcpgjqwldo.supabase.co';
const supabaseAnonKey = 'sb_publishable_Ue-br8g3dZcKqdeyrzJAKw_FjjsrStS';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
