// src/pages/CategoriesPage.jsx
import React, { useMemo, useState } from "react";
import CollapsibleFormCard from "../components/CollapsibleFormCard";
import { useAuth } from "../context/AuthContext";
import { useFinance } from "../context/FinanceContext";
import { createCategory, updateCategory, deleteCategory } from "../api/categoriesApi";
import { inr, sameId, categoryIcon } from "../utils/finance";

const emptyForm = { categoryName: "", categoryDescription: "", categoryType: "EXPENSE" };

export default function CategoriesPage({ onOpenCategory }) {
  const { customer } = useAuth();
  const { categories, transactions, loading, error, refresh } = useFinance();

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [typeFilter, setTypeFilter] = useState("All");
  const [search, setSearch] = useState("");

  const cards = useMemo(() => {
    return categories
      .filter((c) => {
        if (typeFilter !== "All" && c.categoryType !== typeFilter) return false;
        const q = search.trim().toLowerCase();
        return !q || `${c.categoryName} ${c.categoryDescription}`.toLowerCase().includes(q);
      })
      .map((c) => {
        const mine = transactions.filter((t) => sameId(t.categoryId, c.id));
        const earned = mine.filter((t) => t.type === "CREDIT").reduce((s, t) => s + Number(t.amount), 0);
        const spent = mine.filter((t) => t.type === "DEBIT").reduce((s, t) => s + Number(t.amount), 0);
        return { ...c, earned, spent, net: earned - spent, count: mine.length };
      });
  }, [categories, transactions, typeFilter, search]);

  function handleChange(field, value) {
    setForm((p) => ({ ...p, [field]: value }));
    if (errors[field]) setErrors((p) => ({ ...p, [field]: null }));
  }

  function validate() {
    const e = {};
    if (!form.categoryName.trim()) e.categoryName = "Category name is required.";
    if (!form.categoryDescription.trim()) e.categoryDescription = "Please add a short description.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function openAdd() {
    setEditingId(null);
    setForm(emptyForm);
    setErrors({});
    setFormOpen(true);
  }

  function openEdit(c, e) {
    e.stopPropagation();
    setEditingId(c.id);
    setForm({ categoryName: c.categoryName, categoryDescription: c.categoryDescription, categoryType: c.categoryType });
    setErrors({});
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function closeForm() {
    setFormOpen(false);
    setEditingId(null);
    setErrors({});
    setForm(emptyForm);
  }

  async function handleSave() {
    if (!validate()) return;
    setSaving(true);
    try {
      const payload = {
        customerId: customer.id,
        categoryName: form.categoryName.trim(),
        categoryDescription: form.categoryDescription.trim(),
        categoryType: form.categoryType,
      };
      if (editingId) await updateCategory(editingId, payload);
      else await createCategory(payload);
      await refresh();
      closeForm();
    } catch (err) {
      setErrors({ form: "Could not save the category. Please try again." });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id, e) {
    e.stopPropagation();
    if (!window.confirm("Delete this category? Its transactions will stay but will show as 'Unknown'.")) return;
    try {
      await deleteCategory(id);
      await refresh();
    } catch (err) {
      window.alert("Could not delete the category. Please try again.");
    }
  }

  return (
    <div>
      {/* NAYA: header — CATEGORIES title + Create category button */}
      <div className="cat-head">
        <div>
          <h1 className="cat-title">CATEGORIES</h1>
          <p className="cat-subtitle">All your transactions across categories</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>
          <i className="ti ti-plus" aria-hidden="true"></i> Create category
        </button>
      </div>

      {error && (
        <div className="error-banner">
          <i className="ti ti-alert-circle" aria-hidden="true"></i>
          {error}
        </div>
      )}

      <CollapsibleFormCard
        title={editingId ? "Edit category" : "Create category"}
        icon={editingId ? "ti-pencil" : "ti-category-plus"}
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
          {/* Customer ID form me nahi dikhate (payload me chala jata hai); Category ID sirf edit me dikhti hai */}
          {editingId && (
            <div className="field">
              <label>Category ID</label>
              <input type="text" value={editingId} disabled />
            </div>
          )}
          <div className={`field ${errors.categoryName ? "field-error" : ""}`}>
            <label>Category name</label>
            <input type="text" placeholder="Groceries" value={form.categoryName} onChange={(e) => handleChange("categoryName", e.target.value)} />
            {errors.categoryName && <span className="field-error-msg">{errors.categoryName}</span>}
          </div>
          <div className="field">
            <label>Category type</label>
            <select value={form.categoryType} onChange={(e) => handleChange("categoryType", e.target.value)}>
              <option value="INCOME">Income</option>
              <option value="EXPENSE">Expense</option>
            </select>
          </div>
          <div className={`field ${errors.categoryDescription ? "field-error" : ""}`} style={{ gridColumn: "1 / -1" }}>
            <label>Description</label>
            <input type="text" placeholder="Daily and weekly grocery shopping" value={form.categoryDescription} onChange={(e) => handleChange("categoryDescription", e.target.value)} />
            {errors.categoryDescription && <span className="field-error-msg">{errors.categoryDescription}</span>}
          </div>
        </div>
        <div className="form-actions">
          <button className="btn btn-secondary" onClick={closeForm}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? (
              <><i className="ti ti-loader-2 spin" aria-hidden="true"></i> Saving...</>
            ) : (
              <><i className="ti ti-device-floppy" aria-hidden="true"></i> {editingId ? "Update category" : "Save category"}</>
            )}
          </button>
        </div>
      </CollapsibleFormCard>

      <div className="cat-toolbar">
        <div className="search-box">
          <i className="ti ti-search" aria-hidden="true"></i>
          <input type="text" placeholder="Search categories..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="filter-select" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
          <option value="All">All types</option>
          <option value="INCOME">Income</option>
          <option value="EXPENSE">Expense</option>
        </select>
      </div>

      {loading ? (
        <div className="empty-state">
          <i className="ti ti-loader-2 spin" aria-hidden="true"></i>
          <p>Loading categories...</p>
        </div>
      ) : cards.length === 0 ? (
        <div className="empty-state">
          <i className="ti ti-category" aria-hidden="true"></i>
          <p>No categories yet. Create your first one.</p>
        </div>
      ) : (
        <div className="cat-grid">
          {cards.map((c) => (
            <div
              key={c.id}
              className={`cat-card ${c.categoryType === "INCOME" ? "tone-income" : "tone-expense"}`}
              onClick={() => onOpenCategory(c)}
              title="View transactions of this category"
            >
              <div className="cat-card-head">
                <div className="cat-card-name">
                  <span className="cat-icon"><i className={`ti ${categoryIcon(c.categoryName, c.categoryType)}`} aria-hidden="true"></i></span>
                  {c.categoryName}
                </div>
                <div className={`cat-net ${c.net >= 0 ? "pos" : "neg"}`}>{c.net >= 0 ? "+" : "-"}{inr(Math.abs(c.net))}</div>
              </div>
              <div className="cat-card-body">
                <div>
                  <div className="cat-label">EARNED</div>
                  <div className="cat-amount">{inr(c.earned)}</div>
                </div>
                <div>
                  <div className="cat-label">SPENT</div>
                  <div className="cat-amount">{inr(c.spent)}</div>
                </div>
                <div className="cat-card-actions">
                  <button className="btn-icon-ghost" onClick={(e) => openEdit(c, e)} title="Edit">
                    <i className="ti ti-pencil" aria-hidden="true"></i>
                  </button>
                  <button className="btn-danger-ghost" onClick={(e) => handleDelete(c.id, e)} title="Delete">
                    <i className="ti ti-trash" aria-hidden="true"></i>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}