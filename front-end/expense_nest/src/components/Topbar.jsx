// src/components/Topbar.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useFinance } from "../context/FinanceContext";
import Avatar from "./Avatar";
import { computeAlerts } from "../utils/finance";

export default function Topbar({ onNavigate, onSearch }) {
    const { customer } = useAuth();
    const { transactions } = useFinance();
    const [text, setText] = useState("");
    const [bellOpen, setBellOpen] = useState(false);
    const bellRef = useRef(null);

    const alerts = useMemo(() => computeAlerts(customer, transactions), [customer, transactions]);

    useEffect(() => {
        function onDocClick(e) {
            if (bellRef.current && !bellRef.current.contains(e.target)) setBellOpen(false);
        }
        document.addEventListener("mousedown", onDocClick);
        return () => document.removeEventListener("mousedown", onDocClick);
    }, []);

    function handleSubmit(e) {
        e.preventDefault();
        const q = text.trim();
        if (!q) return;
        onSearch(q);
        setText("");
    }

    return (
        <div className="topbar">
            <form className="topbar-search" onSubmit={handleSubmit}>
                <i className="ti ti-search" aria-hidden="true"></i>
                <input
                    type="text"
                    placeholder="Search transactions..."
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                />
            </form>

            <div className="topbar-right">
                <div className="bell-wrap" ref={bellRef}>
                    <button className="bell-btn" onClick={() => setBellOpen((o) => !o)} title="Notifications">
                        <i className="ti ti-bell" aria-hidden="true"></i>
                        {alerts.length > 0 && <span className="bell-badge">{alerts.length}</span>}
                    </button>
                    {bellOpen && (
                        <div className="bell-pop">
                            <div className="bell-pop-title">Notifications</div>
                            {alerts.length === 0 ? (
                                <div className="bell-empty">You're all caught up.</div>
                            ) : (
                                alerts.map((a, i) => (
                                    <div key={i} className={`bell-item ${a.level}`}>
                                        <i className={`ti ${a.level === "danger" ? "ti-alert-octagon" : "ti-alert-triangle"}`} aria-hidden="true"></i>
                                        <span>{a.text}</span>
                                    </div>
                                ))
                            )}
                        </div>
                    )}
                </div>
                <button className="topbar-user" onClick={() => onNavigate("profile")} title="Open profile">
                    <Avatar customer={customer} className="avatar-circle" />
                    <span className="topbar-user-name">{customer?.firstName || "User"}</span>
                </button>
            </div>
        </div>
    );
}