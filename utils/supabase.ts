// utils/supabase.ts
import "react-native-url-polyfill/auto";
import { createClient } from "@supabase/supabase-js";
import AsyncStorage from "@react-native-async-storage/async-storage";

// *** Use your actual keys here. This is for testing purposes only. ***
const SUPABASE_URL = "https://poeowsycpdxndsugnanc.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBvZW93c3ljcGR4bmRzdWduYW5jIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ4ODE5ODksImV4cCI6MjA3MDQ1Nzk4OX0.yOkg7KVLyoNuZo3mWXYMCVgeAQG5g4Ks_f_KiXkiMlo";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
