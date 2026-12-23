// src/pages/TransactionsPage.jsx


import React, { useMemo, useState } from "react";
import CollapsibleFormCard from "../components/CollapsibleFormCard";
import { useAuth } from "../context/AuthContext";
import { useFinance } from "../context/FinanceContext";
import { createTransaction, updateTransaction, deleteTransaction } from "../api/transactionsApi";
import { inr, sameId, shortId, formatDateTime, toLocalInput, inPeriod, PERIODS, downloadCsv } from "../utils/finance";

const PAGE_META = {
  all: { title: "Transactions", icon: "ti-arrows-exchange", subtitle: "Manage and track your financial transactions", addLabel: "Add Transaction" },
  CREDIT: { title: "Income", icon: "ti-trending-up", subtitle: "Track all the money coming in", addLabel: "Add Income" },
  DEBIT: { title: "Expenses", icon: "ti-trending-down", subtitle: "Track all the money going out", addLabel: "Add Expense" },
};

export default function TransactionsPage({ lockedType, focusedCategory, initialSearch }) {
  const { customer } = useAuth();
  const { transactions, categories, loading, error, refresh, getCategoryName } = useFinance();
  const meta = PAGE_META[lockedType || "all"];

  const defaultFilters = {
    period: "all",
    from: "",
    to: "",
    type: "All",
    categoryId: focusedCategory?.id || "All",
    search: initialSearch || "",
  };
  const [filters, setFilters] = useState(defaultFilters);
  const setFilter = (key, value) => setFilters((p) => ({ ...p, [key]: value }));

  const emptyForm = { categoryId: "", amount: "", comment: "", date: toLocalInput(), type: lockedType || "DEBIT" };
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [selected, setSelected] = useState([]);

  const typeCategories = useMemo(() => {
    if (!lockedType) return categories;
    const want = lockedType === "CREDIT" ? "INCOME" : "EXPENSE";
    return categories.filter((c) => c.categoryType === want);
  }, [categories, lockedType]);

  const rows = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    return transactions
      .filter((t) => {
        if (lockedType && t.type !== lockedType) return false;
        if (!lockedType && filters.type !== "All" && t.type !== filters.type) return false;
        if (filters.categoryId !== "All" && !sameId(t.categoryId, filters.categoryId)) return false;
        if (!inPeriod(t.date, filters.period, filters.from, filters.to)) return false;
        if (q) {
          const hay = `${t.comment} ${getCategoryName(t.categoryId)} ${t.amount} ${shortId(t.id)}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [transactions, filters, lockedType, getCategoryName]);

  const totalIncome = rows.filter((t) => t.type === "CREDIT").reduce((s, t) => s + Number(t.amount), 0);
  const totalExpense = rows.filter((t) => t.type === "DEBIT").reduce((s, t) => s + Number(t.amount), 0);
  const amounts = rows.map((t) => Number(t.amount));
  const lockedTotal = lockedType === "CREDIT" ? totalIncome : totalExpense;
  const cards = lockedType
    ? [
        { label: lockedType === "CREDIT" ? "Total Income" : "Total Expenses", value: inr(lockedTotal), icon: lockedType === "CREDIT" ? "ti-plus" : "ti-minus", tone: lockedType === "CREDIT" ? "green" : "coral" },
        { label: "Transaction Count", value: rows.length, icon: "ti-list", tone: "neutral" },
        { label: "Average Amount", value: inr(rows.length ? lockedTotal / rows.length : 0), icon: "ti-chart-line", tone: "blue" },
        { label: "Highest Amount", value: inr(amounts.length ? Math.max(...amounts) : 0), icon: "ti-arrow-up", tone: "neutral" },
      ]
    : [
        { label: "Total Income", value: inr(totalIncome), icon: "ti-plus", tone: "green" },
        { label: "Total Expenses", value: inr(totalExpense), icon: "ti-minus", tone: "coral" },
        { label: "Net Cash Flow", value: inr(totalIncome - totalExpense), icon: "ti-chart-line", tone: "blue" },
        { label: "Transaction Count", value: rows.length, icon: "ti-list", tone: "neutral" },
      ];

  function handleChange(field, value) {
    setForm((p) => ({ ...p, [field]: value }));
    if (errors[field]) setErrors((p) => ({ ...p, [field]: null }));
  }

  function handleCategoryChange(id) {
    const cat = categories.find((c) => sameId(c.id, id));
    setForm((p) => ({
      ...p,
      categoryId: id,
      type: lockedType || (cat ? (cat.categoryType === "INCOME" ? "CREDIT" : "DEBIT") : p.type),
    }));
    if (errors.categoryId) setErrors((p) => ({ ...p, categoryId: null }));
  }

  function validate() {
    const e = {};
    if (!form.categoryId) e.categoryId = "Please select a category.";
    if (!form.amount || Number(form.amount) <= 0) e.amount = "Enter an amount greater than 0.";
    if (!form.date) e.date = "Please pick a date and time.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function openAdd() {
    setEditingId(null);
    setForm({ ...emptyForm, categoryId: focusedCategory?.id || "" });
    setErrors({});
    setFormOpen(true);
  }

  function openEdit(t) {
    setEditingId(t.id);
    setForm({
      categoryId: String(t.categoryId),
      amount: String(t.amount),
      comment: t.comment || "",
      date: toLocalInput(t.date),
      type: t.type,
    });
    setErrors({});
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditingId(null);
    setErrors({});
  }

  async function handleSave() {
    if (!validate()) return;
    setSaving(true);
    try {
      const payload = {
        customerId: customer.id,
        categoryId: form.categoryId,
        amount: Number(form.amount),
        comment: form.comment.trim(),
        date: `${form.date}:00`,
        type: lockedType || form.type,
      };
      if (editingId) await updateTransaction(editingId, payload);
      else await createTransaction(payload);
      await refresh();
      closeForm();
    } catch (err) {
      setErrors({ form: "Could not save the transaction. Please try again." });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this transaction? This action cannot be undone.")) return;
    try {
      await deleteTransaction(id);
      setSelected((s) => s.filter((x) => x !== id));
      await refresh();
    } catch (err) {
      window.alert("Could not delete the transaction. Please try again.");
    }
  }

  async function handleBulkDelete() {
    if (!window.confirm(`Delete ${selected.length} selected transaction(s)? This action cannot be undone.`)) return;
    try {
      await Promise.all(selected.map((id) => deleteTransaction(id)));
      setSelected([]);
      await refresh();
    } catch (err) {
      window.alert("Some transactions could not be deleted. Please try again.");
      await refresh();
    }
  }

  const allSelected = rows.length > 0 && rows.every((r) => selected.includes(r.id));
  const toggleAll = () => setSelected(allSelected ? [] : rows.map((r) => r.id));
  const toggleOne = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  function handleExport() {
    downloadCsv("transactions.csv", [
      ["Date & Time", "Category", "Type", "Amount", "Comment"],
      ...rows.map((t) => [formatDateTime(t.date), getCategoryName(t.categoryId), t.type === "CREDIT" ? "Credit" : "Debit", t.amount, t.comment]),
    ]);
  }

  const formCategories = typeCategories.some((c) => sameId(c.id, form.categoryId)) || !form.categoryId
    ? typeCategories
    : [...typeCategories, ...categories.filter((c) => sameId(c.id, form.categoryId))];

  return (
    <div>
      {/* NAYA: page header — title + Export + Add button */}
      <div className="txn-head">
        <div>
          <h1 className="txn-title">
            <i className={`ti ${meta.icon}`} aria-hidden="true"></i> {meta.title}
          </h1>
          <p className="txn-subtitle">{meta.subtitle}</p>
        </div>
        <div className="txn-head-actions">
          <button className="btn btn-secondary" onClick={handleExport} disabled={rows.length === 0}>
            <i className="ti ti-download" aria-hidden="true"></i> Export
          </button>
          <button className="btn btn-primary" onClick={openAdd}>
            <i className="ti ti-plus" aria-hidden="true"></i> {meta.addLabel}
          </button>
        </div>
      </div>

      {error && (
        <div className="error-banner">
          <i className="ti ti-alert-circle" aria-hidden="true"></i>
          {error}
        </div>
      )}

      {/* NAYA: 4 summary cards */}
      <div className="txn-cards">
        {cards.map((c) => (
          <div key={c.label} className={`txn-card tone-${c.tone}`}>
            <div>
              <div className="txn-card-label">{c.label}</div>
              <div className="txn-card-value">{c.value}</div>
            </div>
            <div className="txn-card-icon">
              <i className={`ti ${c.icon}`} aria-hidden="true"></i>
            </div>
          </div>
        ))}
      </div>

      {/* NAYA: add / edit form (button dabane par khulta hai) */}
      <CollapsibleFormCard
        title={editingId ? "Edit transaction" : meta.addLabel}
        icon={editingId ? "ti-pencil" : "ti-receipt-2"}
        isOpen={formOpen}
        onToggle={() => (formOpen ? closeForm() : openAdd())}
      >
        {errors.form && (
          <div className="error-banner">
            <i className="ti ti-alert-circle" aria-hidden="true"></i>
            {errors.form}
          </div>
        )}
        <div className="form-grid">
          <div className="field">
            <label>Customer ID</label>
            <input type="text" value={customer?.id || ""} disabled />
          </div>
          <div className={`field ${errors.categoryId ? "field-error" : ""}`}>
            <label>Category</label>
            <select value={form.categoryId} onChange={(e) => handleCategoryChange(e.target.value)}>
              <option value="">Select category</option>
              {formCategories.map((c) => (
                <option key={c.id} value={c.id}>{c.categoryName}</option>
              ))}
            </select>
            {errors.categoryId && <span className="field-error-msg">{errors.categoryId}</span>}
            {formCategories.length === 0 && (
              <span className="field-error-msg">No matching categories yet. Create one on the Categories page first.</span>
            )}
          </div>
          <div className={`field ${errors.amount ? "field-error" : ""}`}>
            <label>Amount (₹)</label>
            <input type="number" placeholder="500" value={form.amount} onChange={(e) => handleChange("amount", e.target.value)} />
            {errors.amount && <span className="field-error-msg">{errors.amount}</span>}
          </div>
          <div className={`field ${errors.date ? "field-error" : ""}`}>
            <label>Date &amp; time</label>
            <input type="datetime-local" value={form.date} onChange={(e) => handleChange("date", e.target.value)} />
            {errors.date && <span className="field-error-msg">{errors.date}</span>}
          </div>
          <div className="field">
            <label>Type</label>
            <select value={lockedType || form.type} onChange={(e) => handleChange("type", e.target.value)} disabled={Boolean(lockedType)}>
              <option value="DEBIT">Debit</option>
              <option value="CREDIT">Credit</option>
            </select>
          </div>
          <div className="field" style={{ gridColumn: "1 / -1" }}>
            <label>Comment</label>
            <input type="text" placeholder="Weekly grocery run" value={form.comment} onChange={(e) => handleChange("comment", e.target.value)} />
          </div>
        </div>
        <div className="form-actions">
          <button className="btn btn-secondary" onClick={closeForm}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? (
              <><i className="ti ti-loader-2 spin" aria-hidden="true"></i> Saving...</>
            ) : (
              <><i className="ti ti-device-floppy" aria-hidden="true"></i> {editingId ? "Update" : "Save"}</>
            )}
          </button>
        </div>
      </CollapsibleFormCard>

      {/* NAYA: filters panel (Period + From/To, Type, Category, Search, Reset) */}
      <div className="txn-filters">
        <div className="txn-filters-head">
          <span><i className="ti ti-filter" aria-hidden="true"></i> Filters</span>
          <button className="btn-reset" onClick={() => setFilters({ ...defaultFilters, categoryId: "All", search: "" })}>
            <i className="ti ti-refresh" aria-hidden="true"></i> Reset All Filters
          </button>
        </div>
        <div className="txn-filters-body">
          <div className="field">
            <label>Period</label>
            <select value={filters.period} onChange={(e) => setFilter("period", e.target.value)}>
              {PERIODS.map((p) => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
          </div>
          {filters.period === "custom" && (
            <>
              <div className="field">
                <label>From</label>
                <input type="date" value={filters.from} onChange={(e) => setFilter("from", e.target.value)} />
              </div>
              <div className="field">
                <label>To</label>
                <input type="date" value={filters.to} onChange={(e) => setFilter("to", e.target.value)} />
              </div>
            </>
          )}
          {!lockedType && (
            <div className="field">
              <label>Type</label>
              <select value={filters.type} onChange={(e) => setFilter("type", e.target.value)}>
                <option value="All">All Types</option>
                <option value="CREDIT">Credit</option>
                <option value="DEBIT">Debit</option>
              </select>
            </div>
          )}
          <div className="field">
            <label>Category</label>
            <select value={filters.categoryId} onChange={(e) => setFilter("categoryId", e.target.value)}>
              <option value="All">All Categories</option>
              {typeCategories.map((c) => (
                <option key={c.id} value={c.id}>{c.categoryName}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Search</label>
            <input type="text" placeholder="Search transactions..." value={filters.search} onChange={(e) => setFilter("search", e.target.value)} />
          </div>
        </div>
      </div>

      {selected.length > 0 && (
        <div className="txn-bulkbar">
          <span>{selected.length} selected</span>
          <button className="btn-danger-ghost" onClick={handleBulkDelete}>
            <i className="ti ti-trash" aria-hidden="true"></i> Delete selected
          </button>
        </div>
      )}

      {/* NAYA: transactions table (checkbox, ID, date & time, description, category, type, amount, actions) */}
      <div className="table-card">
        <div className="txn-table-head">
          <span><i className={`ti ${meta.icon}`} aria-hidden="true"></i> {meta.title}</span>
          <span className="txn-count-pill">Transaction Count: {rows.length}</span>
        </div>
        {loading ? (
          <div className="empty-state">
            <i className="ti ti-loader-2 spin" aria-hidden="true"></i>
            <p>Loading transactions...</p>
          </div>
        ) : rows.length === 0 ? (
          <div className="empty-state">
            <i className="ti ti-receipt-off" aria-hidden="true"></i>
            <p>No transactions found. Try changing the filters or add a new one.</p>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th style={{ width: 36 }}>
                    <input type="checkbox" checked={allSelected} onChange={toggleAll} />
                  </th>
                  <th>ID</th>
                  <th>Date &amp; Time</th>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((t) => (
                  <tr key={t.id}>
                    <td>
                      <input type="checkbox" checked={selected.includes(t.id)} onChange={() => toggleOne(t.id)} />
                    </td>
                    <td><span className="id-chip" title={t.id}>{shortId(t.id)}</span></td>
                    <td style={{ fontSize: 12.5 }}>{formatDateTime(t.date)}</td>
                    <td className="comment-cell">{t.comment || "—"}</td>
                    <td>{getCategoryName(t.categoryId)}</td>
                    <td>
                      <span className={`type-chip ${t.type === "CREDIT" ? "type-credit" : "type-debit"}`}>
                        <i className={`ti ${t.type === "CREDIT" ? "ti-arrow-down-left" : "ti-arrow-up-right"}`} aria-hidden="true"></i>
                        {t.type === "CREDIT" ? "Credit" : "Debit"}
                      </span>
                    </td>
                    <td className={t.type === "CREDIT" ? "amount-credit" : "amount-debit"}>
                      {t.type === "CREDIT" ? "+" : "-"}{inr(t.amount)}
                    </td>
                    <td>
                      <div className="row-actions">
                        <button className="btn-icon-ghost" onClick={() => openEdit(t)} title="Edit">
                          <i className="ti ti-pencil" aria-hidden="true"></i>
                        </button>
                        <button className="btn-danger-ghost" onClick={() => handleDelete(t.id)} title="Delete">
                          <i className="ti ti-trash" aria-hidden="true"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}