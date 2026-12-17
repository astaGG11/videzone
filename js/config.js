// Ganti dengan Project URL & Anon Key dari Supabase Anda
const SUPABASE_URL = 'https://hbvfczsgkrbftxscklzm.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhidmZjenNna3JiZnR4c2NrbHptIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc1MjQ3ODksImV4cCI6MjExMzEwMDc4OX0.EVJJCFXggeDnXPlbMIyAmzwjiHOqATiOP17tgkldrNw';

const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Helper: konversi link YouTube ke embed
function toEmbedUrl(url) {
  const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/);
  if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}`;
  return url;
}

// Helper: cek status login & tampilkan navbar
async function setupNavbar() {
  const nav = document.getElementById('navLinks');
  if (!nav) return null;
  const { data: { session } } = await db.auth.getSession();
  if (session) {
    const { data: prof } = await db.from('profiles').select('role, username').eq('id', session.user.id).single();
    nav.innerHTML = `
      <a href="index.html" class="btn btn-outline btn-sm">Beranda</a>
      <a href="dashboard.html" class="btn btn-sm">Dashboard</a>
      ${prof && prof.role === 'admin' ? '<a href="admin.html" class="btn btn-outline btn-sm">Admin</a>' : ''}
      <button class="btn btn-danger btn-sm" id="btnLogout">Logout</button>
    `;
    document.getElementById('btnLogout').onclick = async () => {
      await db.auth.signOut();
      window.location.href = 'index.html';
    };
    return { user: session.user, profile: prof };
  } else {
    nav.innerHTML = `
      <a href="index.html" class="btn btn-outline btn-sm">Beranda</a>
      <a href="auth.html" class="btn btn-sm">Login / Register</a>
    `;
    return null;
  }
}

// Helper: muat iklan berdasarkan slot
async function loadAd(slotName, elementId) {
  const el = document.getElementById(elementId);
  if (!el) return;
  const { data } = await db.from('ads').select('ad_code, is_active').eq('slot_name', slotName).single();
  if (data && data.is_active && data.ad_code) {
    el.innerHTML = '';
    const range = document.createRange();
    const fragment = range.createContextualFragment(data.ad_code);
    el.appendChild(fragment);
    el.style.display = 'block';
  } else {
    el.style.display = 'none';
  }
}
