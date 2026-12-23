// src/utils/finance.js
// NAYA FILE: poore project me use hone wale chhote helper functions (paisa format, date, alerts, CSV export)

export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// NAYA: rupee format (Indian style) — negative number ke liye minus sign pehle aata hai
export function inr(value) {
    const n = Number(value) || 0;
    const body = Math.abs(n).toLocaleString("en-IN", { maximumFractionDigits: 2 });
    return `${n < 0 ? "-" : ""}₹${body}`;
}

// NAYA: UUID compare karne ke liye (case ka farak nahi padta)
export function sameId(a, b) {
    return String(a ?? "").toLowerCase() === String(b ?? "").toLowerCase();
}

// NAYA: UUID ke pehle 8 akshar (table me chhota ID dikhane ke liye)
export function shortId(id) {
    return String(id || "").slice(0, 8).toUpperCase();
}

// NAYA: "Prince Nath" -> "PN"
export function getInitials(firstName, lastName) {
    const f = (firstName || "")[0] || "";
    const l = (lastName || "")[0] || "";
    return (f + l).toUpperCase() || "?";
}

export function getFullName(customer) {
    if (!customer) return "";
    return `${customer.firstName || ""} ${customer.lastName || ""}`.trim();
}

// NAYA: mahine ko ek number me badalta hai taaki mahine compare karna aasan ho
export function monthKey(value) {
    const d = value instanceof Date ? value : new Date(value);
    return d.getFullYear() * 12 + d.getMonth();
}

const pad = (n) => String(n).padStart(2, "0");

// NAYA: <input type="datetime-local"> ke format me (YYYY-MM-DDTHH:mm)
export function toLocalInput(value) {
    const d = value ? new Date(value) : new Date();
    const safe = isNaN(d) ? new Date() : d;
    return `${safe.getFullYear()}-${pad(safe.getMonth() + 1)}-${pad(safe.getDate())}T${pad(safe.getHours())}:${pad(safe.getMinutes())}`;
}

export function formatDateTime(value) {
    if (!value) return "—";
    const d = new Date(value);
    if (isNaN(d)) return String(value);
    return d.toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true });
}

export function formatDate(value) {
    if (!value) return "—";
    const d = new Date(value);
    if (isNaN(d)) return String(value);
    return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

// NAYA: pichhle N mahino ka income / expense / savings / balance (dashboard ke chhote bars aur % change ke liye)
export function monthlySeries(transactions, count = 6) {
    const now = new Date();
    const base = now.getFullYear() * 12 + now.getMonth();
    const series = [];
    for (let i = count - 1; i >= 0; i--) {
        const key = base - i;
        let income = 0;
        let expense = 0;
        let balance = 0;
        transactions.forEach((t) => {
            if (!t.date) return;
            const k = monthKey(t.date);
            const amt = Number(t.amount) || 0;
            if (k === key) {
                if (t.type === "CREDIT") income += amt;
                else expense += amt;
            }
            if (k <= key) balance += t.type === "CREDIT" ? amt : -amt;
        });
        series.push({ key, label: MONTHS[((key % 12) + 12) % 12], income, expense, savings: income - expense, balance });
    }
    return series;
}

// NAYA: pichhle mahine se kitna % badla. Pichhle mahine ka data 0 ho to null return hota hai
export function pctChange(current, previous) {
    if (!previous) return null;
    return ((current - previous) / Math.abs(previous)) * 100;
}

// NAYA: period filter ke options (Transactions page + Dashboard donut)
export const PERIODS = [
    { value: "all", label: "All time" },
    { value: "this_month", label: "This month" },
    { value: "last_month", label: "Last month" },
    { value: "last_3_months", label: "Last 3 months" },
    { value: "this_year", label: "This year" },
    { value: "custom", label: "Custom range" },
];

export function inPeriod(value, period, from, to) {
    if (period === "all") return true;
    const d = new Date(value);
    if (isNaN(d)) return false;
    const now = new Date();
    const nowKey = monthKey(now);
    if (period === "this_month") return monthKey(d) === nowKey;
    if (period === "last_month") return monthKey(d) === nowKey - 1;
    if (period === "last_3_months") return monthKey(d) >= nowKey - 2 && monthKey(d) <= nowKey;
    if (period === "this_year") return d.getFullYear() === now.getFullYear();
    if (period === "custom") {
        // NAYA: From-To date filter (jo future me chahiye tha)
        if (from && d < new Date(`${from}T00:00:00`)) return false;
        if (to && d > new Date(`${to}T23:59:59`)) return false;
        return true;
    }
    return true;
}

// NAYA: category ke naam se icon chunta hai (koi match na mile to type ke hisaab se default icon)
const ICON_RULES = [
    [/food|grocer|restaurant|meal|dining|snack/i, "ti-pizza"],
    [/transport|travel|fuel|petrol|bus|cab|taxi/i, "ti-bus"],
    [/medic|pharma|doctor|medicine/i, "ti-pill"],
    [/health|gym|fitness/i, "ti-heartbeat"],
    [/salary|work|job|business|freelance/i, "ti-briefcase"],
    [/util|electric|bill|water|internet|recharge/i, "ti-bolt"],
    [/tech|gadget|laptop|phone|mobile/i, "ti-device-laptop"],
    [/shop|cloth|fashion/i, "ti-shopping-cart"],
    [/rent|home|house/i, "ti-home"],
    [/movie|entertain|game|fun|outing/i, "ti-movie"],
    [/educat|school|college|course|fee/i, "ti-school"],
    [/gift|donat/i, "ti-gift"],
];

export function categoryIcon(name, type) {
    const hit = ICON_RULES.find(([re]) => re.test(name || ""));
    if (hit) return hit[1];
    return type === "INCOME" ? "ti-cash" : "ti-receipt";
}

// NAYA: bell icon ke alerts — is mahine ke budget aur income/expense se calculate hote hain
export function computeAlerts(customer, transactions) {
    const alerts = [];
    const nowKey = monthKey(new Date());
    let spent = 0;
    let earned = 0;
    transactions.forEach((t) => {
        if (!t.date || monthKey(t.date) !== nowKey) return;
        if (t.type === "DEBIT") spent += Number(t.amount) || 0;
        else earned += Number(t.amount) || 0;
    });
    const budget = Number(customer?.budget) || 0;
    if (budget > 0) {
        const pct = Math.round((spent / budget) * 100);
        if (pct >= 100) alerts.push({ level: "danger", text: `You have exceeded your monthly budget (${pct}% used).` });
        else if (pct >= 80) alerts.push({ level: "warning", text: `You have used ${pct}% of your monthly budget.` });
    }
    if (earned > 0 && spent > earned) alerts.push({ level: "warning", text: "Your expenses are higher than your income this month." });
    return alerts;
}

// NAYA: table ka data CSV file me download karta hai
export function downloadCsv(filename, rows) {
    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = rows.map((r) => r.map(esc).join(",")).join("\r\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
}