

import React, { createContext, useContext, useState } from "react";
import api from "../api/axiosConfig";
import { mapCustomer } from "../api/mappers"

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [token, setToken] = useState(() => localStorage.getItem("expenseNest_token"));
    const [customer, setCustomer] = useState(() => {
        const stored = localStorage.getItem("expenseNest_customer");
        return stored ? JSON.parse(stored) : null;
    });

    function login(newToken, customerData) {
        setToken(newToken);
        setCustomer(customerData);
        localStorage.setItem("expenseNest_token", newToken);
        localStorage.setItem("expenseNest_customer", JSON.stringify(customerData));
    }

    function logout() {
        setToken(null);
        setCustomer(null);
        localStorage.removeItem("expenseNest_token");
        localStorage.removeItem("expenseNest_customer");
    }

    async function updateCustomerProfile(updates) {
        if (!customer) return;
        const merged = { ...customer, ...updates };
        const payload = {
            first_name: merged.firstName,
            last_name: merged.lastName,
            email: merged.email,
            budget: Number(merged.budget) || 0,
            income: Number(merged.income) || 0,
            profile_photo: merged.profilePhoto || "",
        };

        const response = await api.put(`/api/customer/updateCustomer/${customer.id}`, payload);
        const { profilePhoto, ...serverRest } = mapCustomer(response.data) || {};
        const updated = { ...customer, ...serverRest, ...(profilePhoto ? { profilePhoto} : {}), ...updates };
        setCustomer(updated);
        localStorage.setItem("expenseNest_customer", JSON.stringify(updated));
    }

    const isAuthenticated = Boolean(token);

    return (
        <AuthContext.Provider
            value={{ token, customer, isAuthenticated, login, logout, updateCustomerProfile }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used within AuthProvider");
    return ctx;
}