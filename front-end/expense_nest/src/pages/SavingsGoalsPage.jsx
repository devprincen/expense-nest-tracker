// src/pages/SavingsGoalsPage.jsx
import React, { useState } from "react";
import CollapsibleFormCard from "../components/CollapsibleFormCard";
import { useAuth } from "../context/AuthContext";
import { useFinance } from "../context/FinanceContext";
import { createSavingsGoal, updateSavingsGoal, deleteSavingsGoal } from "../api/savingsGoalsApi";
import { inr } from "../utils/finance";

const emptyForm = { goalName: "", targetAmount: "", savedAmount: "0", monthlyTarget: "0" };

export default function SavingsGoalsPage() {
    const { customer } = useAuth();
    const { goals, goalsError, refresh } = useFinance();
    const [form, setForm] = useState(emptyForm);
    const [errors, setErrors] = useState({});
    const [formOpen, setFormOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [saving, setSaving] = useState(false);
    const [addAmounts, setAddAmounts] = useState({});

    function handleChange(field, value) {
        setForm((p) => ({ ...p, [field]: value }));
        if (errors[field]) setErrors((p) => ({ ...p, [field]: null }));
    }

    function validate() {
        const e = {};
        if (!form.goalName.trim()) e.goalName = "Goal name is required.";
        if (!form.targetAmount || Number(form.targetAmount) <= 0) e.targetAmount = "Enter a target amount greater than 0.";
        if (form.savedAmount === "" || Number(form.savedAmount) < 0) e.savedAmount = "Saved amount cannot be negative.";
        if (form.monthlyTarget === "" || Number(form.monthlyTarget) < 0) e.monthlyTarget = "Monthly target cannot be negative.";
        setErrors(e);
        return Object.keys(e).length === 0;
    }

    function openAdd() {
        setEditingId(null);
        setForm(emptyForm);
        setErrors({});
        setFormOpen(true);
    }

    function openEdit(g) {
        setEditingId(g.id);
        setForm({ goalName: g.goalName, targetAmount: String(g.targetAmount), savedAmount: String(g.savedAmount), monthlyTarget: String(g.monthlyTarget) });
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
                goalName: form.goalName.trim(),
                targetAmount: Number(form.targetAmount),
                savedAmount: Number(form.savedAmount),
                monthlyTarget: Number(form.monthlyTarget),
            };
            if (editingId) await updateSavingsGoal(editingId, payload);
            else await createSavingsGoal(payload);
            await refresh();
            closeForm();
        } catch (err) {
            setErrors({ form: "Could not save the goal. Please try again." });
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete(id) {
        if (!window.confirm("Delete this savings goal? This action cannot be undone.")) return;
        try {
            await deleteSavingsGoal(id);
            await refresh();
        } catch (err) {
            window.alert("Could not delete the goal. Please try again.");
        }
    }

    async function handleAddSavings(g) {
        const amt = Number(addAmounts[g.id]);
        if (!amt || amt <= 0) {
            window.alert("Enter an amount greater than 0 to add.");
            return;
        }
        try {
            await updateSavingsGoal(g.id, { customerId: customer.id, goalName: g.goalName, targetAmount: g.targetAmount, savedAmount: g.savedAmount + amt, monthlyTarget: g.monthlyTarget });
            setAddAmounts((p) => ({ ...p, [g.id]: "" }));
            await refresh();
        } catch (err) {
            window.alert("Could not add savings. Please try again.");
        }
    }

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1>Savings Goals</h1>
                    <p>Set targets and watch your savings grow</p>
                </div>
                <button className="btn btn-primary" onClick={openAdd} disabled={Boolean(goalsError)}>
                    <i className="ti ti-plus" aria-hidden="true"></i> Create goal
                </button>
            </div>

            {goalsError && (
                <div className="error-banner">
                    <i className="ti ti-alert-circle" aria-hidden="true"></i>
                    {goalsError}
                </div>
            )}

            <CollapsibleFormCard
                title={editingId ? "Edit goal" : "Create goal"}
                icon={editingId ? "ti-pencil" : "ti-target"}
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
                    <div className={`field ${errors.goalName ? "field-error" : ""}`}>
                        <label>Goal name</label>
                        <input type="text" placeholder="Vacation fund" value={form.goalName} onChange={(e) => handleChange("goalName", e.target.value)} />
                        {errors.goalName && <span className="field-error-msg">{errors.goalName}</span>}
                    </div>
                    <div className={`field ${errors.targetAmount ? "field-error" : ""}`}>
                        <label>Target amount (₹)</label>
                        <input type="number" placeholder="50000" value={form.targetAmount} onChange={(e) => handleChange("targetAmount", e.target.value)} />
                        {errors.targetAmount && <span className="field-error-msg">{errors.targetAmount}</span>}
                    </div>
                    <div className={`field ${errors.savedAmount ? "field-error" : ""}`}>
                        <label>Saved so far (₹)</label>
                        <input type="number" value={form.savedAmount} onChange={(e) => handleChange("savedAmount", e.target.value)} />
                        {errors.savedAmount && <span className="field-error-msg">{errors.savedAmount}</span>}
                    </div>
                    <div className={`field ${errors.monthlyTarget ? "field-error" : ""}`}>
                        <label>Monthly target (₹)</label>
                        <input type="number" value={form.monthlyTarget} onChange={(e) => handleChange("monthlyTarget", e.target.value)} />
                        {errors.monthlyTarget && <span className="field-error-msg">{errors.monthlyTarget}</span>}
                    </div>
                </div>
                <div className="form-actions">
                    <button className="btn btn-secondary" onClick={closeForm}>Cancel</button>
                    <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                        {saving ? (
                            <><i className="ti ti-loader-2 spin" aria-hidden="true"></i> Saving...</>
                        ) : (
                            <><i className="ti ti-device-floppy" aria-hidden="true"></i> {editingId ? "Update goal" : "Save goal"}</>
                        )}
                    </button>
                </div>
            </CollapsibleFormCard>

            {goals.length === 0 ? (
                <div className="empty-state">
                    <i className="ti ti-pig-money" aria-hidden="true"></i>
                    <p>No savings goals yet. Create your first goal.</p>
                </div>
            ) : (
                <div className="goal-grid">
                    {goals.map((g) => {
                        const pct = g.targetAmount > 0 ? Math.min(100, Math.round((g.savedAmount / g.targetAmount) * 100)) : 0;
                        return (
                            <div key={g.id} className="goal-card">
                                <div className="goal-card-head">
                                    <div className="dash2-goal-name">
                                        <i className="ti ti-pig-money" aria-hidden="true"></i> {g.goalName}
                                    </div>
                                    <div className="row-actions">
                                        <button className="btn-icon-ghost" onClick={() => openEdit(g)} title="Edit">
                                            <i className="ti ti-pencil" aria-hidden="true"></i>
                                        </button>
                                        <button className="btn-danger-ghost" onClick={() => handleDelete(g.id)} title="Delete">
                                            <i className="ti ti-trash" aria-hidden="true"></i>
                                        </button>
                                    </div>
                                </div>
                                <div className="dash2-goal-amount">{inr(g.savedAmount)} of {inr(g.targetAmount)}</div>
                                <div className="goal-bar-track">
                                    <div className="goal-bar-fill" style={{ width: `${pct}%` }}>{pct >= 12 ? `${pct}%` : ""}</div>
                                </div>
                                {pct < 12 && <div className="dash2-goal-pct">{pct}%</div>}
                                <div className="dash2-goal-monthly">
                                    <span>Monthly Target</span>
                                    <strong>{inr(g.monthlyTarget)}</strong>
                                </div>
                                <div className="goal-add-row">
                                    <input type="number" placeholder="Add amount" value={addAmounts[g.id] || ""} onChange={(e) => setAddAmounts((p) => ({ ...p, [g.id]: e.target.value }))} />
                                    <button className="btn btn-secondary" onClick={() => handleAddSavings(g)}>
                                        <i className="ti ti-plus" aria-hidden="true"></i> Add
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}