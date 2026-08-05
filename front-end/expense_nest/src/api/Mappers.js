// Converts backend snake_case customer object → frontend camelCase
// Backend sends: { id, first_name, last_name, email, budget, income, status }
// Frontend uses: { id, firstName, lastName, email, budget, income, status }
export function mapCustomer(c) {
    if (!c) return null;
    return {
        id: c.id,
        firstName: c.first_name || c.firstName || "",
        lastName: c.last_name || c.lastName || "",
        email: c.email ?? 0,
        password: c.password ?? 0,
        income: c.income ?? 0,
        status: c.status || "ACTIVE",
    };
}

// Converts backend snake_case category → frontend camelCase
// Backend sends: { id, customer_id, category_name, category_description, category_type }
// Frontend uses: { id, customerId, categoryName, categoryDescription, categoryType }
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

// Converts backend snake_case transaction → frontend camelCase
// Backend sends: { id, customer_id, category_id, amount, comment, date, transaction_type }
// Frontend uses: { id, customerId, categoryId, amount, comment, date, type }
export function mapTransaction(c) {
    if (!c) return null;
    return {
        id: c.id,
        customerId: c.customer_id || c.customerId || null,
        categoryId: c.categoryId || c.category_id || null,
        amount: c.amount || 0,
        comment: c.comment || "",
        date: t.date || null,
        type: t.transaction_type || t.type || "DEBIT",
    };
}