
const SUPABASE_URL = "https://yctlsrhrjzxzueojrpen.supabase.co";

const SUPABASE_ANON_KEY = "sb_publishable_oPr9rV2Hb3e13arfhu-hyg_9Z76u_Z9";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
);

window.supabaseClient = supabaseClient;
