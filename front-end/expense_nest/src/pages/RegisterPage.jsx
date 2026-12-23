// src/pages/ReportPage.jsx
// BADLA: Reports & Analytics — ab data FinanceContext se aata hai (alag fetch nahi), title badla; charts same hain
import React, { useMemo, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from "recharts";
import { useAuth } from "../context/AuthContext";
import { useFinance } from "../context/FinanceContext";
import { inr, MONTHS } from "../utils/finance";

const PIE_COLORS = ["#3E84C4", "#3FA46D", "#D9694F", "#5B9BD5", "#5CB985", "#E08A78", "#235680", "#226942"];
const fmt = (v) => (v >= 100000 ? `₹${(v / 100000).toFixed(1)}L` : v >= 1000 ? `₹${Math.round(v / 1000)}k` : `₹${v}`);

export default function ReportPage() {
    const { customer } = useAuth();
    const { transactions, loading, getCategoryName } = useFinance();
    const [year, setYear] = useState(new Date().getFullYear());

    const years = useMemo(() => {
        const set = new Set(transactions.filter((t) => t.date).map((t) => new Date(t.date).getFullYear()));
        set.add(new Date().getFullYear());
        return Array.from(set).sort((a, b) => b - a);
    }, [transactions]);

    const yearTxns = useMemo(() => transactions.filter((t) => t.date && new Date(t.date).getFullYear() === year), [transactions, year]);

    const totalIncome = yearTxns.filter((t) => t.type === "CREDIT").reduce((s, t) => s + Number(t.amount), 0);
    const totalExpense = yearTxns.filter((t) => t.type === "DEBIT").reduce((s, t) => s + Number(t.amount), 0);
    const totalSaving = totalIncome - totalExpense;
    const budget = Number(customer?.budget) || 0;
    const budgetPct = budget > 0 ? Math.min(100, Math.round((totalExpense / (budget * 12)) * 100)) : null;

    const monthly = useMemo(() => {
        const data = MONTHS.map((m) => ({ month: m, Income: 0, Expense: 0, Saving: 0 }));
        yearTxns.forEach((t) => {
            const m = new Date(t.date).getMonth();
            if (t.type === "CREDIT") data[m].Income += Number(t.amount);
            else data[m].Expense += Number(t.amount);
        });
        data.forEach((d) => (d.Saving = Math.max(0, d.Income - d.Expense)));
        return data;
    }, [yearTxns]);

    const trend = useMemo(() => {
        let run = 0;
        return monthly.map((d) => {
            run += d.Saving;
            return { month: d.month, "Cumulative Saving": run };
        });
    }, [monthly]);

    const catData = useMemo(() => {
        const map = {};
        yearTxns.filter((t) => t.type === "DEBIT").forEach((t) => {
            const name = getCategoryName(t.categoryId);
            map[name] = (map[name] || 0) + Number(t.amount);
        });
        return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([name, value]) => ({ name, value }));
    }, [yearTxns, getCategoryName]);

    if (loading) {
        return (
            <div className="empty-state">
                <i className="ti ti-loader-2 spin" aria-hidden="true"></i>
                <p>Loading your report...</p>
            </div>
        );
    }

    const tip = { contentStyle: { borderRadius: 10, border: "1px solid #E4ECE9", fontSize: 13 }, formatter: (v) => inr(v) };

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1>Reports &amp; Analytics</h1>
                    <p>Your financial summary at a glance</p>
                </div>
                <select className="filter-select" value={year} onChange={(e) => setYear(Number(e.target.value))}>
                    {years.map((y) => (
                        <option key={y} value={y}>{y}</option>
                    ))}
                </select>
            </div>

            <div className="rpt-summary-grid">
                <div className="rpt-card">
                    <div className="rpt-card-icon" style={{ background: "var(--green-50)", color: "var(--green-600)" }}><i className="ti ti-arrow-down-left" aria-hidden="true"></i></div>
                    <div><div className="rpt-card-label">Total income</div><div className="rpt-card-value" style={{ color: "var(--green-600)" }}>{inr(totalIncome)}</div></div>
                </div>
                <div className="rpt-card">
                    <div className="rpt-card-icon" style={{ background: "var(--coral-50)", color: "var(--coral-600)" }}><i className="ti ti-arrow-up-right" aria-hidden="true"></i></div>
                    <div><div className="rpt-card-label">Total expense</div><div className="rpt-card-value" style={{ color: "var(--coral-600)" }}>{inr(totalExpense)}</div></div>
                </div>
                <div className="rpt-card">
                    <div className="rpt-card-icon" style={{ background: "var(--blue-50)", color: "var(--blue-600)" }}><i className={`ti ${totalSaving >= 0 ? "ti-trending-up" : "ti-trending-down"}`} aria-hidden="true"></i></div>
                    <div><div className="rpt-card-label">Net saving</div><div className="rpt-card-value" style={{ color: totalSaving >= 0 ? "var(--green-600)" : "var(--coral-600)" }}>{inr(totalSaving)}</div></div>
                </div>
                {budgetPct !== null && (
                    <div className="rpt-card" style={{ flexDirection: "column", alignItems: "stretch", gap: 8 }}>
                        <div className="rpt-card-label">Annual budget used</div>
                        <div className="rpt-card-value">{budgetPct}%</div>
                        <div className="goal-bar-track" style={{ height: 8 }}>
                            <div className="goal-bar-fill" style={{ width: `${budgetPct}%`, background: budgetPct > 90 ? "var(--coral-500)" : undefined }} />
                        </div>
                        <div style={{ fontSize: 11, color: "var(--text-tertiary)" }}>{inr(totalExpense)} of {inr(budget * 12)} yearly budget</div>
                    </div>
                )}
            </div>

            {yearTxns.length === 0 ? (
                <div className="empty-state">
                    <i className="ti ti-chart-bar-off" aria-hidden="true"></i>
                    <p>No transactions in {year}. Add some to see your report.</p>
                </div>
            ) : (
                <>
                    <div className="rpt-chart-card">
                        <div className="rpt-chart-header"><h2>Monthly Income vs Expense — {year}</h2></div>
                        <ResponsiveContainer width="100%" height={280}>
                            <BarChart data={monthly} margin={{ top: 10, right: 10, left: 0, bottom: 0 }} barCategoryGap="30%" barGap={4}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#E4ECE9" vertical={false} />
                                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#8B9A95" }} axisLine={false} tickLine={false} />
                                <YAxis tickFormatter={fmt} tick={{ fontSize: 11, fill: "#8B9A95" }} axisLine={false} tickLine={false} width={56} />
                                <Tooltip {...tip} />
                                <Legend iconType="circle" iconSize={8} />
                                <Bar dataKey="Income" fill="#5CB985" radius={[4, 4, 0, 0]} />
                                <Bar dataKey="Expense" fill="#E08A78" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="rpt-chart-card">
                        <div className="rpt-chart-header"><h2>Cumulative Saving Trend — {year}</h2></div>
                        <ResponsiveContainer width="100%" height={220}>
                            <LineChart data={trend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#E4ECE9" vertical={false} />
                                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#8B9A95" }} axisLine={false} tickLine={false} />
                                <YAxis tickFormatter={fmt} tick={{ fontSize: 11, fill: "#8B9A95" }} axisLine={false} tickLine={false} width={56} />
                                <Tooltip {...tip} />
                                <Line type="monotone" dataKey="Cumulative Saving" stroke="#3E84C4" strokeWidth={2.5} dot={{ fill: "#3E84C4", r: 4 }} activeDot={{ r: 6 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>

                    {catData.length > 0 && (
                        <div className="rpt-chart-card">
                            <div className="rpt-chart-header"><h2>Category-wise Expenses — {year}</h2></div>
                            <div className="rpt-pie-wrap">
                                <ResponsiveContainer width="100%" height={260}>
                                    <PieChart>
                                        <Pie data={catData} cx="50%" cy="50%" outerRadius={110} innerRadius={55} dataKey="value" stroke="none">
                                            {catData.map((_, i) => (
                                                <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip {...tip} />
                                    </PieChart>
                                </ResponsiveContainer>
                                <div className="rpt-pie-legend">
                                    {catData.map((d, i) => (
                                        <div key={d.name} className="rpt-pie-legend-row">
                                            <div className="rpt-pie-dot" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                                            <div className="rpt-pie-legend-name">{d.name}</div>
                                            <div className="rpt-pie-legend-amount">{inr(d.value)}</div>
                                            <div className="rpt-pie-legend-pct">{totalExpense > 0 ? Math.round((d.value / totalExpense) * 100) : 0}%</div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}