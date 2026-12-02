import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

export const supabase = createClient(
  "https://njxstocpbcovephdkuse.supabase.co",
  "sb_publishable_AW5ZivXKY-UYZdHeGhL7jg_ImCXJogG",
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false
    }
  }
);
