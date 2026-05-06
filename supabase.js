const SUPABASE_URL = "https://xpnynfzewhvxygqwyerc.supabase.co";
const SUPABASE_KEY = "sb_publishable_knuO5ycqYYTseUC1VUk5JQ_td02hITG";

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const isAdmin = window.location.search.includes("admin=b3n");