import React from "react";

const NAV_ITEMS = [
    { key: "dashboard", label: "Dashboard", icon: "ti-layout-dashboard" },
    { key: "categories", label: "Categories", icon: "ti-category" },
    { key: "transactions", label: "Transactions", icon: "ti-receipt" },
    { key: "income", label: "Income", icon: "ti-trending-up"},
    { key: "budget", label: "Budget", icon: "ti-wallet"},
    { key: "goals", label: "Saving Goals", icon: "ti-pig-money"},
    { key: "expense", label: "Expense", icon: "ti-trending-down"},
    { key: "reports", label: "Reports", icon: "ti-chart-bar" },
    { key: "profile", label: "Profile", icon: "ti-user-circle" },
    { key: "settings", label: "Settings", icon: "ti-settings"},

];

export default function Sidebar({ activePage, setActivePage, collapsed, onToggleCollapse, onLogout }) {
    return (
        <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
            <div className="sidebar-brand">
                <div className="brand-icon">
                    <i className="ti ti-leaf" aria-hidden="true"></i>
                </div>
                <div>
                    <div className="brand-name">ExpenseNest</div>
                    <div className="brand-tagline">Daily expense tracker</div>
                </div>
            </div>

            <button
                className="sidebar-toggle-btn"
                onClick={onToggleCollapse}
                title={collapsed ? "Expand menu" : "Collapse menu"}
            >
                <i className={`ti ${collapsed ? "ti-layout-sidebar-right-expand" : "ti-layout-sidebar-left-collapse"}`} aria-hidden="true"></i>
            </button>

            <nav className="sidebar-nav">
                {NAV_ITEMS.map((item) => (
                    <button
                        key={item.key}
                        className={`sidebar-nav-item ${activePage === item.key ? "active" : ""}`}
                        onClick={() => setActivePage(item.key)}
                        title={collapsed ? item.label : undefined}
                    >
                        <i className={`ti ${item.icon}`} aria-hidden="true"></i>
                        <span>{item.label}</span>
                    </button>
                ))}

                <button className="sidebar-nav-item logout" onClick={onLogout} title={collapsed ? "Logout" : undefined}>
                    <i className="ti ti-logout-2" aria-hidden="true"></i>
                    <span>Logout</span>
                </button>
            </nav>
        </aside>
    );
}