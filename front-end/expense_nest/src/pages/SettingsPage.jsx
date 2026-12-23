// src/pages/SettingsPage.jsx
// NAYA FILE: Settings page — abhi sirf basic info. Theme/colour options tab jodenge jab tum naya theme doge
import React from "react";

export default function SettingsPage() {
    return (
        <div>
            <div className="page-header">
                <div>
                    <h1>Settings</h1>
                    <p>Manage how ExpenseNest looks and behaves</p>
                </div>
            </div>

            <div className="set-card">
                <div className="set-row">
                    <div>
                        <div className="set-title">Theme</div>
                        <div className="set-sub">More themes and colour options are coming soon.</div>
                    </div>
                    <select className="filter-select" disabled value="light">
                        <option value="light">Light (default)</option>
                    </select>
                </div>
                <div className="set-row">
                    <div>
                        <div className="set-title">Currency</div>
                        <div className="set-sub">All amounts are shown in Indian Rupees.</div>
                    </div>
                    <select className="filter-select" disabled value="inr">
                        <option value="inr">INR (₹)</option>
                    </select>
                </div>
                <div className="set-row">
                    <div>
                        <div className="set-title">Language</div>
                        <div className="set-sub">The app is currently available in English only.</div>
                    </div>
                    <select className="filter-select" disabled value="en">
                        <option value="en">English</option>
                    </select>
                </div>
            </div>
        </div>
    );
}