// src/context/FinanceContext.jsx

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "./AuthContext";
import { fetchTransactions } from "../api/transactionsApi";
import { fetchCategories } from "../api/categoriesApi";
import { fetchSavingsGoals } from "../api/savingsGoalsApi";
import { sameId } from "../utils/finance";

const FinanceContext = createContext(null);

export function FinanceProvider({ children }) {
    const { customer } = useAuth();
    const [transactions, setTransactions] = useState([]);
    const [categories, setCategories] = useState([]);
    const [goals, setGoals] = useState([]);
    const [goalsError, setGoalsError] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const refresh = useCallback(async () => {
        if (!customer?.id) return;
        try {
            setError("");
            const [allTxns, allCats] = await Promise.all([fetchTransactions(customer.id), fetchCategories(customer.id)]);
            const myCats = allCats.filter((c) => sameId(c.customerId, customer.id));
            const myCatIds = new Set(myCats.map((c) => String(c.id).toLowerCase()));
            const myTxns = allTxns.filter(
                (t) => sameId(t.customerId, customer.id) || myCatIds.has(String(t.categoryId).toLowerCase())
            );
            setCategories(myCats);
            setTransactions(myTxns);
        } catch (e) {
            setError("Could not load your data from the server.");
        }
        try {
            setGoalsError("");
            const allGoals = await fetchSavingsGoals(customer.id);
            setGoals(allGoals.filter((g) => sameId(g.customerId, customer.id)));
        } catch (e) {
            setGoals([]);
            setGoalsError("Savings goals are not available yet. Add the SavingsGoal backend files and restart the server.");
        }
        setLoading(false);
    }, [customer?.id]);

    useEffect(() => {
        refresh();
    }, [refresh]);

    const categoryById = useMemo(() => {
        const map = new Map();
        categories.forEach((c) => map.set(String(c.id).toLowerCase(), c));
        return map;
    }, [categories]);

    const getCategory = useCallback((id) => categoryById.get(String(id || "").toLowerCase()), [categoryById]);
    const getCategoryName = useCallback((id) => categoryById.get(String(id || "").toLowerCase())?.categoryName || "Unknown", [categoryById]);

    const value = { transactions, categories, goals, goalsError, loading, error, refresh, getCategory, getCategoryName };
    return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance() {
    const ctx = useContext(FinanceContext);
    if (!ctx) throw new Error("useFinance must be used within FinanceProvider");
    return ctx;
}