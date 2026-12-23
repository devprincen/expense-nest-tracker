// src/pages/ProfilePage.jsx
import React, { useMemo, useRef, useState } from "react";
import Avatar from "../components/Avatar";
import { useAuth } from "../context/AuthContext";
import { useFinance } from "../context/FinanceContext";
import { changePassword } from "../api/customersApi";
import { resizeImage } from "../utils/image";
import { inr, getFullName } from "../utils/finance";

export default function ProfilePage({ onNavigate }) {
    const { customer, updateCustomerProfile } = useAuth();
    const { transactions } = useFinance();
    const fileRef = useRef(null);

    const [editing, setEditing] = useState(false);
    const [form, setForm] = useState({ firstName: "", lastName: "", email: "" });
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({ text: "", ok: true });

    const [pw, setPw] = useState({ current: "", next: "" });
    const [showPw, setShowPw] = useState(false);
    const [pwSaving, setPwSaving] = useState(false);
    const [pwMessage, setPwMessage] = useState({ text: "", ok: true });

    const summary = useMemo(() => {
        const income = transactions.filter((t) => t.type === "CREDIT").reduce((s, t) => s + Number(t.amount), 0);
        const expense = transactions.filter((t) => t.type === "DEBIT").reduce((s, t) => s + Number(t.amount), 0);
        return { income, expense, balance: income - expense };
    }, [transactions]);

    if (!customer) {
        return (
            <div className="empty-state">
                <i className="ti ti-user-off" aria-hidden="true"></i>
                <p>No profile data found. Please log in again.</p>
            </div>
        );
    }

    const isActive = customer.status !== "DEACTIVATE";

    function startEdit() {
        setForm({ firstName: customer.firstName, lastName: customer.lastName, email: customer.email });
        setMessage({ text: "", ok: true });
        setEditing(true);
    }

    async function handleSave() {
        if (!form.firstName.trim() || !form.lastName.trim()) {
            setMessage({ text: "First name and last name are required.", ok: false });
            return;
        }
        if (!/^\S+@\S+\.\S+$/.test(form.email)) {
            setMessage({ text: "Please enter a valid email address.", ok: false });
            return;
        }
        setSaving(true);
        try {
            await updateCustomerProfile({ firstName: form.firstName.trim(), lastName: form.lastName.trim(), email: form.email.trim() });
            setEditing(false);
            setMessage({ text: "Profile updated successfully.", ok: true });
        } catch (err) {
            setMessage({ text: "Could not save your profile. Please try again.", ok: false });
        } finally {
            setSaving(false);
        }
    }

    async function handlePhotoChange(e) {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file) return;
        if (!file.type.startsWith("image/")) {
            setMessage({ text: "Please choose an image file (JPG or PNG).", ok: false });
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            setMessage({ text: "The image is too large. Please choose one under 5 MB.", ok: false });
            return;
        }
        try {
            const dataUrl = await resizeImage(file);
            await updateCustomerProfile({ profilePhoto: dataUrl });
            setMessage({ text: "Profile photo updated.", ok: true });
        } catch (err) {
            setMessage({ text: "Could not update the photo. Please try again.", ok: false });
        }
    }

    async function handleRemovePhoto() {
        try {
            await updateCustomerProfile({ profilePhoto: null });
            setMessage({ text: "Profile photo removed.", ok: true });
        } catch (err) {
            setMessage({ text: "Could not remove the photo. Please try again.", ok: false });
        }
    }

    async function handlePasswordSubmit(e) {
        e.preventDefault();
        if (!pw.current) {
            setPwMessage({ text: "Please enter your current password.", ok: false });
            return;
        }
        if (pw.next.length < 6) {
            setPwMessage({ text: "New password must be at least 6 characters.", ok: false });
            return;
        }
        setPwSaving(true);
        try {
            await changePassword(customer.id, pw.current, pw.next);
            setPw({ current: "", next: "" });
            setPwMessage({ text: "Password updated successfully.", ok: true });
        } catch (err) {
            const data = err.response?.data;
            setPwMessage({ text: typeof data === "string" && data ? data : "Could not update the password. Please try again.", ok: false });
        } finally {
            setPwSaving(false);
        }
    }

    const banner = (m) =>
        m.text && (
            <div className="error-banner" style={{ background: m.ok ? "var(--green-50)" : "var(--coral-50)", color: m.ok ? "var(--green-700)" : "var(--coral-700)" }}>
                <i className={`ti ${m.ok ? "ti-circle-check" : "ti-alert-circle"}`} aria-hidden="true"></i>
                {m.text}
            </div>
        );

    return (
        <div>
            {/* NAYA: banner */}
            <div className="pf2-banner">
                <div>
                    <h1>My Profile</h1>
                    <p>Manage your account and financial preferences</p>
                </div>
                <i className="ti ti-chart-bar pf2-banner-deco" aria-hidden="true"></i>
            </div>

            {banner(message)}

            {/* NAYA: photo + naam + financial summary */}
            <div className="pf2-top-card">
                <div className="pf2-avatar-wrap">
                    <Avatar customer={customer} className="pf2-avatar" />
                    <button className="pf2-camera" onClick={() => fileRef.current?.click()} title="Change photo">
                        <i className="ti ti-camera" aria-hidden="true"></i>
                    </button>
                    <input ref={fileRef} type="file" accept="image/*" hidden onChange={handlePhotoChange} />
                </div>

                <div className="pf2-identity">
                    <h2>{getFullName(customer)}</h2>
                    <span className={`status-chip ${isActive ? "status-active" : "status-inactive"}`}>
                        <i className={`ti ${isActive ? "ti-circle-check" : "ti-circle-x"}`} aria-hidden="true"></i>
                        {isActive ? "Active" : "Deactivated"}
                    </span>
                    <div className="pf2-identity-line"><i className="ti ti-mail" aria-hidden="true"></i> {customer.email}</div>
                    {customer.profilePhoto && (
                        <button className="pf2-link-btn" onClick={handleRemovePhoto}>Remove photo</button>
                    )}
                </div>

                <div className="pf2-summary">
                    <div className="pf2-summary-head">
                        <h3><i className="ti ti-chart-bar" aria-hidden="true"></i> Financial Summary</h3>
                        <button className="btn btn-secondary" onClick={startEdit}>
                            <i className="ti ti-pencil" aria-hidden="true"></i> Edit Profile
                        </button>
                    </div>
                    <div className="pf2-summary-items">
                        <div className="pf2-sum-item">
                            <div className="pf2-sum-icon" style={{ background: "var(--blue-50)", color: "var(--blue-600)" }}><i className="ti ti-wallet" aria-hidden="true"></i></div>
                            <div className="pf2-sum-label">Total Balance</div>
                            <div className="pf2-sum-value">{inr(summary.balance)}</div>
                        </div>
                        <div className="pf2-sum-item">
                            <div className="pf2-sum-icon" style={{ background: "var(--green-50)", color: "var(--green-600)" }}><i className="ti ti-arrow-up" aria-hidden="true"></i></div>
                            <div className="pf2-sum-label">Total Income</div>
                            <div className="pf2-sum-value">{inr(summary.income)}</div>
                        </div>
                        <div className="pf2-sum-item">
                            <div className="pf2-sum-icon" style={{ background: "var(--coral-50)", color: "var(--coral-600)" }}><i className="ti ti-arrow-down" aria-hidden="true"></i></div>
                            <div className="pf2-sum-label">Total Expenses</div>
                            <div className="pf2-sum-value">{inr(summary.expense)}</div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="pf2-grid">
                <div className="pf2-col">
                    {/* NAYA: Personal Information (Edit Profile dabane par input ban jate hain) */}
                    <div className="pf2-card">
                        <h3 className="pf2-card-title"><i className="ti ti-user" aria-hidden="true"></i> Personal Information</h3>
                        {editing ? (
                            <>
                                <div className="form-grid">
                                    <div className="field"><label>First name</label><input type="text" value={form.firstName} onChange={(e) => setForm((p) => ({ ...p, firstName: e.target.value }))} /></div>
                                    <div className="field"><label>Last name</label><input type="text" value={form.lastName} onChange={(e) => setForm((p) => ({ ...p, lastName: e.target.value }))} /></div>
                                    <div className="field" style={{ gridColumn: "1 / -1" }}><label>Email</label><input type="email" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} /></div>
                                </div>
                                <div className="form-actions">
                                    <button className="btn btn-secondary" onClick={() => setEditing(false)}>Cancel</button>
                                    <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                                        {saving ? <><i className="ti ti-loader-2 spin" aria-hidden="true"></i> Saving...</> : <><i className="ti ti-device-floppy" aria-hidden="true"></i> Save changes</>}
                                    </button>
                                </div>
                            </>
                        ) : (
                            <div className="pf2-info">
                                <div className="pf2-info-row"><span>Full Name</span><strong>{getFullName(customer)}</strong></div>
                                <div className="pf2-info-row"><span>Email</span><strong>{customer.email}</strong></div>
                                <div className="pf2-info-row"><span>User Type</span><strong>Customer</strong></div>
                                <div className="pf2-info-row"><span>Status</span><strong>{isActive ? "Active" : "Deactivated"}</strong></div>
                            </div>
                        )}
                    </div>

                    {/* NAYA: Change Password */}
                    <div className="pf2-card">
                        <h3 className="pf2-card-title"><i className="ti ti-lock" aria-hidden="true"></i> Change Password</h3>
                        <p className="pf2-card-sub">Keep your account secure with a strong password.</p>
                        {banner(pwMessage)}
                        <form onSubmit={handlePasswordSubmit} className="pf2-pw-form">
                            <div className="field">
                                <label>Current password</label>
                                <input type={showPw ? "text" : "password"} value={pw.current} onChange={(e) => setPw((p) => ({ ...p, current: e.target.value }))} />
                            </div>
                            <div className="field">
                                <label>New password</label>
                                <div className="pf2-pw-row">
                                    <input type={showPw ? "text" : "password"} value={pw.next} onChange={(e) => setPw((p) => ({ ...p, next: e.target.value }))} />
                                    <button type="button" className="btn-icon-ghost" onClick={() => setShowPw((s) => !s)} title={showPw ? "Hide" : "Show"}>
                                        <i className={`ti ${showPw ? "ti-eye-off" : "ti-eye"}`} aria-hidden="true"></i>
                                    </button>
                                </div>
                            </div>
                            <button type="submit" className="btn btn-primary" disabled={pwSaving}>
                                {pwSaving ? <><i className="ti ti-loader-2 spin" aria-hidden="true"></i> Updating...</> : "Update Password"}
                            </button>
                        </form>
                    </div>
                </div>

                <div className="pf2-col">
                    {/* NAYA: Quick Actions */}
                    <div className="pf2-card">
                        <h3 className="pf2-card-title"><i className="ti ti-bolt" aria-hidden="true"></i> Quick Actions</h3>
                        <p className="pf2-card-sub">Get things done quickly</p>
                        <div className="pf2-quick">
                            <button onClick={() => onNavigate("reports")}><i className="ti ti-chart-bar" aria-hidden="true"></i> View Reports</button>
                            <button onClick={() => onNavigate("budget")}><i className="ti ti-target" aria-hidden="true"></i> Set Budget</button>
                            <button onClick={() => onNavigate("goals")}><i className="ti ti-trophy" aria-hidden="true"></i> Create Goal</button>
                        </div>
                    </div>
                    <div className="pf2-card">
                        <h3 className="pf2-card-title"><i className="ti ti-settings" aria-hidden="true"></i> Preferences</h3>
                        <p className="pf2-card-sub">Currency, theme and language options live in Settings.</p>
                        <button className="btn btn-secondary" onClick={() => onNavigate("settings")}>
                            Open Settings <i className="ti ti-arrow-right" aria-hidden="true"></i>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}