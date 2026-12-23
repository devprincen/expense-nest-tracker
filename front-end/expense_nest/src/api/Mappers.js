// src/api/mappers.js

export function mapCustomer(c) {
    if (!c) return null;
    return {
        id: c.id,
        firstName: c.first_name || c.firstName || "",
        lastName: c.last_name || c.lastName || "",
        email: c.email || "",
        budget: c.budget ?? 0,
        income: c.income ?? 0,
        status: c.status || "ACTIVE",
        profilePhoto: c.profile_photo || c.profilePhoto || null,
    };
}

export function mapCategory(c) {
    if (!c) return null;
    return {
        id: c.id,
        customerId: c.customer_id || c.customerId || null,
        categoryName: c.category_name || c.categoryName || "",
        categoryDescription: c.category_description || c.categoryDescription || "",
        categoryType: c.category_type || c.categoryType || "EXPENSE",
    };
}

export function mapTransaction(t) {
    if (!t) return null;
    return {
        id: t.id,
        customerId: t.customer_id || t.customerId || null,
        categoryId: t.category_id || t.categoryId || null,
        amount: t.amount ?? 0,
        comment: t.comment || "",
        date: t.date || null,
        type: t.transaction_type || t.transactionType || t.type || "DEBIT",
    };
}

export function mapSavingsGoal(g) {
    if (!g) return null;
    return {
        id: g.id,
        customerId: g.customer_id || g.customerId || null,
        goalName: g.goal_name || g.goalName || "",
        targetAmount: Number(g.target_amount ?? g.targetAmount ?? 0),
        savedAmount: Number(g.saved_amount ?? g.savedAmount ?? 0),
        monthlyTarget: Number(g.monthly_target ?? g.monthlyTarget ?? 0),
    };
}

const toCamel = (k) => k.replace(/_([a-z])/g, (_, ch) => ch.toUpperCase());
export function dualKeys(obj) {
    const out = {};
    Object.entries(obj).forEach(([k, v]) => {
        out[k] = v;
        out[toCamel(k)] = v;
    });
    return out;
}