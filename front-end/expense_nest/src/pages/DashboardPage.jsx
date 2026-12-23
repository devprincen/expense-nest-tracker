// src/pages/DashboardPage.jsx
import React, { useMemo, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { useFinance } from "../context/FinanceContext";
import { inr, MONTHS, monthlySeries, pctChange, formatDate, inPeriod } from "../utils/finance";

const COLOR_INCOME = "#5CB985";
const COLOR_EXPENSE = "#E08A78";
const PIE_COLORS = ["#3E84C4", "#3FA46D", "#D9694F", "#5B9BD5", "#5CB985", "#E08A78", "#235680", "#226942"];

function MiniBars({ values, color }) {
  const max = Math.max(...values.map((v) => Math.max(v, 0)), 1);
  return (
    <div className="dash2-minibars">
      {values.map((v, i) => (
        <span
          key={i}
          style={{
            height: `${Math.max(6, (Math.max(v, 0) / max) * 40)}px`,
            background: color,
            opacity: 0.35 + (i / Math.max(values.length - 1, 1)) * 0.65,
          }}
        />
      ))}
    </div>
  );
}

function StatCard({ title, caption, value, previous, bars, color, goodWhenUp }) {
  const change = pctChange(value, previous);
  const isUp = change !== null && change >= 0;
  const good = change === null ? null : isUp === goodWhenUp;
  return (
    <div className="dash2-stat-card">
      <div className="dash2-stat-top">
        <div>
          <div className="dash2-stat-title">{title}</div>
          <div className="dash2-stat-sub">{caption}</div>
        </div>
        <MiniBars values={bars} color={color} />
      </div>
      <div className="dash2-stat-value">{inr(value)}</div>
      {change === null ? (
        <div className="dash2-change muted">No data for last month</div>
      ) : (
        <div className={`dash2-change ${good ? "good" : "bad"}`}>
          <i className={`ti ${isUp ? "ti-arrow-up" : "ti-arrow-down"}`} aria-hidden="true"></i>
          {Math.abs(change).toFixed(1)}% from last month
        </div>
      )}
      <div className="dash2-updated">Last updated: {formatDate(new Date())}</div>
    </div>
  );
}

export default function DashboardPage({ onNavigate }) {
  const { transactions, goals, loading, error, getCategoryName } = useFinance();
  const [year, setYear] = useState(new Date().getFullYear());
  const [donutPeriod, setDonutPeriod] = useState("this_month");

  const series = useMemo(() => monthlySeries(transactions, 6), [transactions]);
  const cur = series[series.length - 1];
  const prev = series[series.length - 2];

  const years = useMemo(() => {
    const set = new Set(transactions.filter((t) => t.date).map((t) => new Date(t.date).getFullYear()));
    set.add(new Date().getFullYear());
    return Array.from(set).sort((a, b) => b - a);
  }, [transactions]);

  const earnings = useMemo(() => {
    const arr = MONTHS.map((m) => ({ month: m, Income: 0, Expenses: 0 }));
    transactions.forEach((t) => {
      if (!t.date) return;
      const d = new Date(t.date);
      if (d.getFullYear() !== year) return;
      const amt = Number(t.amount) || 0;
      if (t.type === "CREDIT") arr[d.getMonth()].Income += amt;
      else arr[d.getMonth()].Expenses += amt;
    });
    return arr;
  }, [transactions, year]);

  const donut = useMemo(() => {
    const map = {};
    transactions.forEach((t) => {
      if (t.type !== "DEBIT" || !inPeriod(t.date, donutPeriod)) return;
      const name = getCategoryName(t.categoryId);
      map[name] = (map[name] || 0) + (Number(t.amount) || 0);
    });
    const data = Object.entries(map).sort((a, b) => b[1] - a[1]).map(([name, value]) => ({ name, value }));
    return { data, total: data.reduce((s, d) => s + d.value, 0) };
  }, [transactions, donutPeriod, getCategoryName]);

  const recent = useMemo(
    () => [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5),
    [transactions]
  );

  const goal = goals[0];
  const goalPct = goal && goal.targetAmount > 0 ? Math.min(100, Math.round((goal.savedAmount / goal.targetAmount) * 100)) : 0;

  if (loading) {
    return (
      <div className="empty-state">
        <i className="ti ti-loader-2 spin" aria-hidden="true"></i>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div>
      {error && (
        <div className="error-banner">
          <i className="ti ti-alert-circle" aria-hidden="true"></i>
          {error}
        </div>
      )}

      {/* NAYA: row 1 — 4 stat cards */}
      <div className="dash2-stats">
        <StatCard title="Total Balance" caption="All time" value={cur.balance} previous={prev.balance} bars={series.map((s) => s.balance)} color="#5B9BD5" goodWhenUp />
        <StatCard title="Total Income" caption="This month" value={cur.income} previous={prev.income} bars={series.map((s) => s.income)} color={COLOR_INCOME} goodWhenUp />
        <StatCard title="Total Expense" caption="This month" value={cur.expense} previous={prev.expense} bars={series.map((s) => s.expense)} color={COLOR_EXPENSE} goodWhenUp={false} />
        <StatCard title="Savings" caption="This month" value={cur.savings} previous={prev.savings} bars={series.map((s) => s.savings)} color="#3E84C4" goodWhenUp />
      </div>

      {/* NAYA: row 2 — earnings chart + expense by category */}
      <div className="dash2-row">
        <div className="dash2-card">
          <div className="dash2-card-head">
            <h2>Earnings</h2>
            <div className="dash2-head-right">
              <span className="dash2-legend-dot" style={{ background: COLOR_EXPENSE }} /> Expenses
              <span className="dash2-legend-dot" style={{ background: COLOR_INCOME }} /> Income
              <select className="filter-select" value={year} onChange={(e) => setYear(Number(e.target.value))}>
                {years.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={earnings} margin={{ top: 6, right: 6, left: 0, bottom: 0 }} barGap={4} barCategoryGap="28%">
              <CartesianGrid strokeDasharray="3 3" stroke="#E4ECE9" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#8B9A95" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#8B9A95" }} axisLine={false} tickLine={false} width={48} tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : v)} />
              <Tooltip formatter={(v) => inr(v)} cursor={{ fill: "rgba(0,0,0,0.03)" }} contentStyle={{ borderRadius: 10, border: "1px solid #E4ECE9", fontSize: 13 }} />
              <Bar dataKey="Expenses" fill={COLOR_EXPENSE} radius={[5, 5, 0, 0]} />
              <Bar dataKey="Income" fill={COLOR_INCOME} radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="dash2-card">
          <div className="dash2-card-head">
            <h2>Expense by Category</h2>
            <select className="filter-select" value={donutPeriod} onChange={(e) => setDonutPeriod(e.target.value)}>
              <option value="this_month">This month</option>
              <option value="this_year">This year</option>
              <option value="all">All time</option>
            </select>
          </div>
          {donut.data.length === 0 ? (
            <div className="empty-state" style={{ padding: "36px 0" }}>
              <p>No expenses in this period</p>
            </div>
          ) : (
            <>
              <div className="dash2-donut">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={donut.data} dataKey="value" innerRadius="62%" outerRadius="92%" paddingAngle={2} stroke="none">
                      {donut.data.map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => inr(v)} contentStyle={{ borderRadius: 10, border: "1px solid #E4ECE9", fontSize: 13 }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="dash2-donut-center">{inr(donut.total)}</div>
              </div>
              <ul className="dash2-legend">
                {donut.data.slice(0, 6).map((d, i) => (
                  <li key={d.name}>
                    <span className="dash2-legend-dot" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                    {d.name}
                  </li>
                ))}
              </ul>
            </>
          )}
          <button className="dash2-details-btn" onClick={() => onNavigate("reports")}>
            Details <i className="ti ti-arrow-up-right" aria-hidden="true"></i>
          </button>
        </div>
      </div>

      {/* NAYA: row 3 — recent transactions + savings goal */}
      <div className="dash2-row">
        <div className="dash2-card">
          <div className="dash2-card-head">
            <h2>Recent Transactions</h2>
            <button className="btn-icon-ghost" onClick={() => onNavigate("transactions")}>
              View all <i className="ti ti-arrow-right" aria-hidden="true"></i>
            </button>
          </div>
          {recent.length === 0 ? (
            <div className="empty-state" style={{ padding: "30px 0" }}>
              <p>No transactions yet</p>
            </div>
          ) : (
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Category</th>
                    <th>Description</th>
                    <th>Amount</th>
                    {/* BADLA: reference me "Status" tha, hamare data me status nahi hota isliye Type dikhate hain */}
                    <th>Type</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((t) => (
                    <tr key={t.id}>
                      <td>{formatDate(t.date)}</td>
                      <td>{getCategoryName(t.categoryId)}</td>
                      <td className="comment-cell">{t.comment || "—"}</td>
                      <td className={t.type === "CREDIT" ? "amount-credit" : "amount-debit"}>
                        {t.type === "CREDIT" ? "+" : "-"}{inr(t.amount)}
                      </td>
                      <td>
                        <span className={`type-chip ${t.type === "CREDIT" ? "type-credit" : "type-debit"}`}>
                          {t.type === "CREDIT" ? "Credit" : "Debit"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="dash2-card">
          <div className="dash2-card-head">
            <h2>Savings Goal</h2>
            <button className="btn-icon-ghost" onClick={() => onNavigate("goals")}>
              All goals <i className="ti ti-arrow-right" aria-hidden="true"></i>
            </button>
          </div>
          {!goal ? (
            <div className="empty-state" style={{ padding: "26px 0" }}>
              <p>No savings goal yet</p>
              <button className="btn btn-primary" style={{ marginTop: 14 }} onClick={() => onNavigate("goals")}>
                <i className="ti ti-plus" aria-hidden="true"></i> Create a goal
              </button>
            </div>
          ) : (
            <>
              <div className="dash2-goal-name">
                <i className="ti ti-pig-money" aria-hidden="true"></i> {goal.goalName}
              </div>
              <div className="dash2-goal-amount">
                {inr(goal.savedAmount)} of {inr(goal.targetAmount)}
              </div>
              <div className="goal-bar-track">
                <div className="goal-bar-fill" style={{ width: `${goalPct}%` }}>
                  {goalPct >= 12 ? `${goalPct}%` : ""}
                </div>
              </div>
              {goalPct < 12 && <div className="dash2-goal-pct">{goalPct}%</div>}
              <div className="dash2-goal-monthly">
                <span>Monthly Target</span>
                <strong>{inr(goal.monthlyTarget)}</strong>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}