import React, { useState, useEffect, useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
    ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, } from "recharts";
import { useAuth } from "../context/AuthContext";
import { fetchTransactions } from "../api/transactionsApi";
import { fetchCategories } from "../api/categoriesApi";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const PIE_COLORS = ["#3E84C4", "#3FA46D", "#D9694F", "#5B9BD5", "#5CB985", "#E08A78", "#235680", "#226942"];

// Custom tooltip for bar/line chart
function CustomTooltip({ active, payload, label }) {
    if (!active || !payload?.length) return null;
    return (
        <div style={{
            background: "#fff", border: "1px solid #E4ECE9", borderRadius: 10,
            padding: "10px 14px", fontSize: 13,
        }}>
            <div style={{ fontWeight: 700, marginBottom: 6, color: "#1F2D29" }}>{label}</div>
            {payload.map((p) => (
                <div key={p.name} style={{ color: p.color, marginBottom: 3 }}>
                    {p.name}: ₹{Number(p.value).toLocaleString("en-IN")}
                </div>
            ))}
        </div>
    );
}

// Custom label for pie chart
function PieLabel({ cx, cy, midAngle, innerRadius, outerRadius, percent }) {
    if (percent < 0.05) return null;
    const RADIAN = Math.PI / 180;
    const r = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + r * Math.cos(-midAngle * RADIAN);
    const y = cy + r * Math.sin(-midAngle * RADIAN);
    return (
        <text x={x} y={y} fill="#fff" textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight={700}>
            {`${(percent * 100).toFixed(0)}%`}
        </text>
    );
}

function fmt(val) {
    if (val >= 100000) return `₹${(val / 100000).toFixed(1)}L`;
    if (val >= 1000) return `₹${(val / 1000).toFixed(0)}k`;
    return `₹${val}`;
}

export default function ReportPage() {
    const { customer } = useAuth();
    const [transactions, setTransactions] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

    useEffect(() => {
        let isMounted = true;
        async function load() {
            setLoading(true);
            try {
                const [txns, cats] = await Promise.all([
                    fetchTransactions(customer?.id),
                    fetchCategories(),
                ]);
                if (isMounted) { setTransactions(txns); setCategories(cats); }
            } catch (e) { console.error("Report load error", e); }
            finally { if (isMounted) setLoading(false); }
        }
        load();
        return () => { isMounted = false; };
    }, [customer?.id]);

    const years = useMemo(() => {
        const ys = new Set(transactions.map((t) => new Date(t.date).getFullYear()));
        const arr = Array.from(ys).sort((a, b) => b - a);
        return arr.length ? arr : [new Date().getFullYear()];
    }, [transactions]);

    const yearTxns = useMemo(
        () => transactions.filter((t) => new Date(t.date).getFullYear() === selectedYear),
        [transactions, selectedYear]
    );

    const totalIncome = yearTxns.filter((t) => t.type === "CREDIT").reduce((s, t) => s + Number(t.amount), 0);
    const totalExpense = yearTxns.filter((t) => t.type === "DEBIT").reduce((s, t) => s + Number(t.amount), 0);
    const totalSaving = totalIncome - totalExpense;
    const budget = Number(customer?.budget || 0);
    const budgetPct = budget > 0 ? Math.min(100, Math.round((totalExpense / (budget * 12)) * 100)) : null;

    // Monthly bar chart data
    const monthlyData = useMemo(() => {
        const data = MONTHS.map((m) => ({ month: m, Income: 0, Expense: 0, Saving: 0 }));
        yearTxns.forEach((t) => {
            const m = new Date(t.date).getMonth();
            if (t.type === "CREDIT") data[m].Income += Number(t.amount);
            else data[m].Expense += Number(t.amount);
        });
        data.forEach((d) => { d.Saving = Math.max(0, d.Income - d.Expense); });
        return data;
    }, [yearTxns]);

    // Category pie chart data
    const catData = useMemo(() => {
        const map = {};
        yearTxns.filter((t) => t.type === "DEBIT").forEach((t) => {
            const cat = categories.find(
                (c) => String(c.id).toLowerCase() === String(t.categoryId).toLowerCase()
            );
            const name = cat ? cat.categoryName : "Unknown";
            map[name] = (map[name] || 0) + Number(t.amount);
        });
        return Object.entries(map)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 8)
            .map(([name, value]) => ({ name, value }));
    }, [yearTxns, categories]);

    // Saving line chart data (cumulative)
    const savingTrend = useMemo(() => {
        let cumulative = 0;
        return monthlyData.map((d) => {
            cumulative += d.Saving;
            return { month: d.month, "Cumulative Saving": cumulative };
        });
    }, [monthlyData]);

    if (loading) return (
        <div className="empty-state">
            <i className="ti ti-loader-2 spin" aria-hidden="true"></i>
            <p>Loading your report...</p>
        </div>
    );

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1>Reports</h1>
                    <p>Your financial summary at a glance</p>
                </div>
                <div className="page-stats">
                    <select
                        className="filter-select"
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(Number(e.target.value))}
                    >
                        {years.map((y) => <option key={y} value={y}>{y}</option>)}
                    </select>
                </div>
            </div>

            {/* Summary cards */}
            <div className="rpt-summary-grid">
                <div className="rpt-card">
                    <div className="rpt-card-icon" style={{ background: "var(--green-50)", color: "var(--green-600)" }}>
                        <i className="ti ti-arrow-down-left" aria-hidden="true"></i>
                    </div>
                    <div>
                        <div className="rpt-card-label">Total income</div>
                        <div className="rpt-card-value" style={{ color: "var(--green-600)" }}>
                            ₹{totalIncome.toLocaleString("en-IN")}
                        </div>
                    </div>
                </div>

                <div className="rpt-card">
                    <div className="rpt-card-icon" style={{ background: "var(--coral-50)", color: "var(--coral-600)" }}>
                        <i className="ti ti-arrow-up-right" aria-hidden="true"></i>
                    </div>
                    <div>
                        <div className="rpt-card-label">Total expense</div>
                        <div className="rpt-card-value" style={{ color: "var(--coral-600)" }}>
                            ₹{totalExpense.toLocaleString("en-IN")}
                        </div>
                    </div>
                </div>

                <div className="rpt-card">
                    <div className="rpt-card-icon" style={{ background: "var(--blue-50)", color: "var(--blue-600)" }}>
                        <i className={`ti ${totalSaving >= 0 ? "ti-trending-up" : "ti-trending-down"}`} aria-hidden="true"></i>
                    </div>
                    <div>
                        <div className="rpt-card-label">Net saving</div>
                        <div className="rpt-card-value" style={{ color: totalSaving >= 0 ? "var(--green-600)" : "var(--coral-600)" }}>
                            {totalSaving >= 0 ? "+" : ""}₹{Math.abs(totalSaving).toLocaleString("en-IN")}
                        </div>
                    </div>
                </div>

                {budget > 0 && (
                    <div className="rpt-card" style={{ flexDirection: "column", alignItems: "stretch", gap: 8 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                            <div className="rpt-card-icon" style={{ background: "var(--blue-50)", color: "var(--blue-600)" }}>
                                <i className="ti ti-wallet" aria-hidden="true"></i>
                            </div>
                            <div>
                                <div className="rpt-card-label">Annual budget used</div>
                                <div className="rpt-card-value">{budgetPct}%</div>
                            </div>
                        </div>
                        <div style={{ background: "var(--border-light)", borderRadius: 6, height: 7 }}>
                            <div style={{
                                background: budgetPct > 90 ? "var(--coral-500)" : "var(--blue-400)",
                                borderRadius: 6, height: 7, width: `${budgetPct}%`, transition: "width 0.5s",
                            }} />
                        </div>
                        <div style={{ fontSize: 11, color: "var(--text-tertiary)" }}>
                            ₹{totalExpense.toLocaleString("en-IN")} of ₹{(budget * 12).toLocaleString("en-IN")} yearly budget
                        </div>
                    </div>
                )}
            </div>

            {yearTxns.length === 0 ? (
                <div className="empty-state">
                    <i className="ti ti-chart-bar-off" aria-hidden="true"></i>
                    <p>No transactions in {selectedYear} — add some to see your report</p>
                </div>
            ) : (
                <>
                    {/* Monthly Income vs Expense Bar Chart */}
                    <div className="rpt-chart-card">
                        <div className="rpt-chart-header">
                            <h2>Monthly Income vs Expense — {selectedYear}</h2>
                        </div>
                        <ResponsiveContainer width="100%" height={280}>
                            <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                                barCategoryGap="30%" barGap={4}>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-light)" vertical={false} />
                                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "var(--text-tertiary)" }} axisLine={false} tickLine={false} />
                                <YAxis tickFormatter={fmt} tick={{ fontSize: 11, fill: "var(--text-tertiary)" }} axisLine={false} tickLine={false} width={56} />
                                <Tooltip content={<CustomTooltip />} />
                                <Legend iconType="circle" iconSize={8}
                                    formatter={(val) => <span style={{ fontSize: 12.5, color: "var(--text-secondary)" }}>{val}</span>} />
                                <Bar dataKey="Income" fill="var(--green-400)" radius={[4, 4, 0, 0]} />
                                <Bar dataKey="Expense" fill="var(--coral-400)" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Saving Trend Line Chart */}
                    <div className="rpt-chart-card">
                        <div className="rpt-chart-header">
                            <h2>Cumulative Saving Trend — {selectedYear}</h2>
                        </div>
                        <ResponsiveContainer width="100%" height={220}>
                            <LineChart data={savingTrend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-light)" vertical={false} />
                                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "var(--text-tertiary)" }} axisLine={false} tickLine={false} />
                                <YAxis tickFormatter={fmt} tick={{ fontSize: 11, fill: "var(--text-tertiary)" }} axisLine={false} tickLine={false} width={56} />
                                <Tooltip content={<CustomTooltip />} />
                                <Line
                                    type="monotone"
                                    dataKey="Cumulative Saving"
                                    stroke="var(--blue-500)"
                                    strokeWidth={2.5}
                                    dot={{ fill: "var(--blue-500)", r: 4 }}
                                    activeDot={{ r: 6 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Category-wise Expense Pie Chart */}
                    {catData.length > 0 && (
                        <div className="rpt-chart-card">
                            <div className="rpt-chart-header">
                                <h2>Category-wise Expenses — {selectedYear}</h2>
                            </div>
                            <div className="rpt-pie-wrap">
                                <ResponsiveContainer width="100%" height={260}>
                                    <PieChart>
                                        <Pie
                                            data={catData}
                                            cx="50%"
                                            cy="50%"
                                            outerRadius={110}
                                            innerRadius={55}
                                            dataKey="value"
                                            labelLine={false}
                                            label={PieLabel}
                                        >
                                            {catData.map((_, i) => (
                                                <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip
                                            formatter={(val) => [`₹${Number(val).toLocaleString("en-IN")}`, "Expense"]}
                                            contentStyle={{ borderRadius: 10, border: "1px solid #E4ECE9", fontSize: 13 }}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>

                                {/* Legend */}
                                <div className="rpt-pie-legend">
                                    {catData.map((d, i) => (
                                        <div key={d.name} className="rpt-pie-legend-row">
                                            <div className="rpt-pie-dot" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                                            <div className="rpt-pie-legend-name">{d.name}</div>
                                            <div className="rpt-pie-legend-amount">₹{Number(d.value).toLocaleString("en-IN")}</div>
                                            <div className="rpt-pie-legend-pct">
                                                {totalExpense > 0 ? Math.round((d.value / totalExpense) * 100) : 0}%
                                            </div>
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