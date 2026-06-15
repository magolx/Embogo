/* ==========================================================================
   MOCK DATA LAYER
   Simulates the MySQL tables described in the system design using
   localStorage, so the demo behaves like a real, persistent app.
   ========================================================================== */

const DB_KEY = "fizzpop_db_v1";

const SEED_DATA = {
  users: [
    { id: 1, username: "admin", password: "admin123", role: "admin", full_name: "Grace Nakimuli" },
    { id: 2, username: "moses", password: "sales123", role: "salesperson", full_name: "Moses Okello" },
    { id: 3, username: "ritah", password: "sales123", role: "salesperson", full_name: "Ritah Tumwine" },
  ],
  customers: [
    { id: 1, name: "Kireka Fresh Mart", location: "Kireka Trading Center" },
    { id: 2, name: "Namuwongo Quick Shop", location: "Namuwongo Rd" },
    { id: 3, name: "Bweyogerere Mini Mart", location: "Bweyogerere" },
    { id: 4, name: "Ntinda Corner Shop", location: "Ntinda Trading Center" },
    { id: 5, name: "Kyaliwajjala Stores", location: "Kyaliwajjala" },
  ],
  records: [
    {
      id: 1001,
      date: "2026-06-12",
      salesperson_id: 2,
      customer_id: 1,
      cartons_issued: 20,
      cartons_sold: 12,
      cartons_returned: 8,
      unit_price: 18000,
      payment_type: "cash",
      amount_paid: 216000,
      notes: "Morning round, no issues.",
      status: "submitted",
      created_at: "2026-06-12T09:14:00",
    },
    {
      id: 1002,
      date: "2026-06-12",
      salesperson_id: 2,
      customer_id: 4,
      cartons_issued: 15,
      cartons_sold: 15,
      cartons_returned: 0,
      unit_price: 18000,
      payment_type: "credit",
      amount_paid: 0,
      notes: "Owner asked for 1 week credit terms.",
      status: "submitted",
      created_at: "2026-06-12T11:02:00",
    },
    {
      id: 1003,
      date: "2026-06-12",
      salesperson_id: 3,
      customer_id: 2,
      cartons_issued: 25,
      cartons_sold: 18,
      cartons_returned: 7,
      unit_price: 18000,
      payment_type: "partial",
      amount_paid: 200000,
      notes: "Balance to be cleared on Friday.",
      status: "submitted",
      created_at: "2026-06-12T13:40:00",
    },
    {
      id: 1004,
      date: "2026-06-13",
      salesperson_id: 3,
      customer_id: 3,
      cartons_issued: 10,
      cartons_sold: 10,
      cartons_returned: 0,
      unit_price: 18000,
      payment_type: "cash",
      amount_paid: 180000,
      notes: "",
      status: "submitted",
      created_at: "2026-06-13T08:55:00",
    },
    {
      id: 1005,
      date: "2026-06-13",
      salesperson_id: 2,
      customer_id: 5,
      cartons_issued: 18,
      cartons_sold: 11,
      cartons_returned: 7,
      unit_price: 18000,
      payment_type: "credit",
      amount_paid: 0,
      notes: "Regular customer, pays end of month.",
      status: "submitted",
      created_at: "2026-06-13T10:20:00",
    },
  ],
  next_record_id: 1006,
  next_customer_id: 6,
};

function loadDB() {
  let raw = localStorage.getItem(DB_KEY);
  if (!raw) {
    localStorage.setItem(DB_KEY, JSON.stringify(SEED_DATA));
    return JSON.parse(JSON.stringify(SEED_DATA));
  }
  return JSON.parse(raw);
}

function saveDB(db) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

function resetDB() {
  localStorage.setItem(DB_KEY, JSON.stringify(SEED_DATA));
}

/* ---- Auth helpers ---- */

const SESSION_KEY = "fizzpop_session_v1";

function login(username, password, expectedRole) {
  const db = loadDB();
  const user = db.users.find(
    (u) => u.username === username && u.password === password && u.role === expectedRole
  );
  if (!user) return null;
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
  return user;
}

function getSession() {
  const raw = sessionStorage.getItem(SESSION_KEY);
  return raw ? JSON.parse(raw) : null;
}

function logout() {
  sessionStorage.removeItem(SESSION_KEY);
  window.location.href = "../login.html";
}

function requireRole(role) {
  const session = getSession();
  if (!session || session.role !== role) {
    window.location.href = "../login.html";
    return null;
  }
  return session;
}

/* ---- Formatting helpers ---- */

function formatUGX(amount) {
  return "UGX " + Number(amount || 0).toLocaleString("en-UG");
}

function formatDate(dateStr) {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

function formatDateTime(isoStr) {
  const d = new Date(isoStr);
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) +
    " · " + d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

/* ---- Record helpers ---- */

function getCustomerName(db, customerId) {
  const c = db.customers.find((c) => c.id === customerId);
  return c ? c.name : "Unknown customer";
}

function getSalespersonName(db, userId) {
  const u = db.users.find((u) => u.id === userId);
  return u ? u.full_name : "Unknown";
}

function computeTotals(record) {
  const total_amount = record.cartons_sold * record.unit_price;
  const balance = total_amount - (record.amount_paid || 0);
  const unaccounted = record.cartons_issued - record.cartons_sold - record.cartons_returned;
  return { total_amount, balance, unaccounted };
}

function paymentBadge(type) {
  const map = {
    cash: { label: "Cash", cls: "cash" },
    credit: { label: "Credit", cls: "credit" },
    partial: { label: "Partial", cls: "partial" },
  };
  const info = map[type] || { label: type, cls: "" };
  return `<span class="badge ${info.cls}">${info.label}</span>`;
}

/* ---- Toast ---- */

function showToast(message) {
  let toast = document.querySelector(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove("show"), 2400);
}
