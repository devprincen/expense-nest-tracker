// src/pages/BudgetPage.jsx
import React, { useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useFinance } from "../context/FinanceContext";
import { inr, monthKey } from "../utils/finance";

export default function BudgetPage() {
    const { customer, updateCustomerProfile } = useAuth();
    const { transactions, getCategoryName } = useFinance();
    const [editing, setEditing] = useState(false);
    const [budgetInput, setBudgetInput] = useState("");
    const [incomeInput, setIncomeInput] = useState("");
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({ text: "", ok: true });

    const budget = Number(customer?.budget) || 0;
    const income = Number(customer?.income) || 0;

    const month = useMemo(() => {
        const nowKey = monthKey(new Date());
        let spent = 0;
        const byCat = {};
        transactions.forEach((t) => {
            if (t.type !== "DEBIT" || !t.date || monthKey(t.date) !== nowKey) return;
            const amt = Number(t.amount) || 0;
            spent += amt;
            const name = getCategoryName(t.categoryId);
            byCat[name] = (byCat[name] || 0) + amt;
        });
        const top = Object.entries(byCat).sort((a, b) => b[1] - a[1]).slice(0, 5);
        return { spent, top };
    }, [transactions, getCategoryName]);

    const usedPct = budget > 0 ? Math.round((month.spent / budget) * 100) : 0;
    const remaining = budget - month.spent;
    const plannedSaving = income - budget;

    function startEdit() {
        setBudgetInput(budget || "");
        setIncomeInput(income || "");
        setMessage({ text: "", ok: true });
        setEditing(true);
    }

    async function handleSave() {
        if (budgetInput === "" || incomeInput === "" || Number(budgetInput) < 0 || Number(incomeInput) < 0) {
            setMessage({ text: "Please enter valid amounts (0 or more) for both fields.", ok: false });
            return;
        }
        setSaving(true);
        try {
            await updateCustomerProfile({ budget: Number(budgetInput), income: Number(incomeInput) });
            setEditing(false);
            setMessage({ text: "Budget and income saved.", ok: true });
        } catch (err) {
            setMessage({ text: "Could not save your changes. Please try again.", ok: false });
        } finally {
            setSaving(false);
        }
    }

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1>Budget</h1>
                    <p>Plan and track your monthly spending</p>
                </div>
                {!editing && (
                    <button className="btn btn-primary" onClick={startEdit}>
                        <i className="ti ti-pencil" aria-hidden="true"></i> Set budget &amp; income
                    </button>
                )}
            </div>

            {message.text && (
                <div className="error-banner" style={{ background: message.ok ? "var(--green-50)" : "var(--coral-50)", color: message.ok ? "var(--green-700)" : "var(--coral-700)" }}>
                    <i className={`ti ${message.ok ? "ti-circle-check" : "ti-alert-circle"}`} aria-hidden="true"></i>
                    {message.text}
                </div>
            )}

            {editing && (
                <div className="bud-edit-card">
                    <div className="form-grid">
                        <div className="field">
                            <label>Monthly budget (₹)</label>
                            <input type="number" placeholder="25000" value={budgetInput} onChange={(e) => setBudgetInput(e.target.value)} autoFocus />
                        </div>
                        <div className="field">
                            <label>Monthly income (₹)</label>
                            <input type="number" placeholder="45000" value={incomeInput} onChange={(e) => setIncomeInput(e.target.value)} />
                        </div>
                    </div>
                    <div className="form-actions">
                        <button className="btn btn-secondary" onClick={() => setEditing(false)}>Cancel</button>
                        <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                            {saving ? (
                                <><i className="ti ti-loader-2 spin" aria-hidden="true"></i> Saving...</>
                            ) : (
                                <><i className="ti ti-check" aria-hidden="true"></i> Save</>
                            )}
                        </button>
                    </div>
                </div>
            )}

            <div className="bud-cards">
                <div className="bud-card">
                    <div className="bud-card-label">Monthly Budget</div>
                    <div className="bud-card-value">{budget ? inr(budget) : "Not set"}</div>
                </div>
                <div className="bud-card">
                    <div className="bud-card-label">Monthly Income</div>
                    <div className="bud-card-value">{income ? inr(income) : "Not set"}</div>
                </div>
                <div className="bud-card">
                    <div className="bud-card-label">Spent This Month</div>
                    <div className="bud-card-value" style={{ color: "var(--coral-600)" }}>{inr(month.spent)}</div>
                </div>
                <div className="bud-card">
                    <div className="bud-card-label">Remaining</div>
                    <div className="bud-card-value" style={{ color: remaining >= 0 ? "var(--green-600)" : "var(--coral-600)" }}>
                        {budget ? inr(remaining) : "—"}
                    </div>
                </div>
            </div>

            <div className="bud-panel">
                <div className="bud-panel-head">
                    <h2>Budget usage this month</h2>
                    <span>{budget ? `${usedPct}% used` : "Set a budget to track usage"}</span>
                </div>
                <div className="goal-bar-track">
                    <div className="goal-bar-fill" style={{ width: `${Math.min(100, usedPct)}%`, background: usedPct >= 100 ? "var(--coral-500)" : undefined }} />
                </div>
                {budget > 0 && usedPct >= 100 && (
                    <div className="bud-warning">
                        <i className="ti ti-alert-triangle" aria-hidden="true"></i> You have exceeded your monthly budget.
                    </div>
                )}
                {budget > 0 && income > 0 && (
                    <div className="bud-note">
                        Planned saving (income − budget): <strong style={{ color: plannedSaving >= 0 ? "var(--green-600)" : "var(--coral-600)" }}>{inr(plannedSaving)}</strong>
                    </div>
                )}
            </div>

            <div className="bud-panel">
                <div className="bud-panel-head">
                    <h2>Top spending categories this month</h2>
                </div>
                {month.top.length === 0 ? (
                    <div className="empty-state" style={{ padding: "24px 0" }}>
                        <p>No expenses recorded this month</p>
                    </div>
                ) : (
                    month.top.map(([name, amount]) => (
                        <div key={name} className="bud-cat-row">
                            <span className="bud-cat-name">{name}</span>
                            <div className="goal-bar-track" style={{ flex: 1 }}>
                                <div className="goal-bar-fill" style={{ width: `${month.spent ? (amount / month.spent) * 100 : 0}%` }} />
                            </div>
                            <span className="bud-cat-amount">{inr(amount)}</span>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}