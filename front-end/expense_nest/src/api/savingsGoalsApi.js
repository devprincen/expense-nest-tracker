// src/api/savingsGoalsApi.js
import api from "./axiosConfig";
import { mapSavingsGoal } from "./mappers";

const toBackend = (p) => ({
    customer_id: p.customerId,
    goal_name: p.goalName,
    target_amount: p.targetAmount,
    saved_amount: p.savedAmount,
    monthly_target: p.monthlyTarget,
});

// GET /api/savings-goal?customerId=<uuid>
export async function fetchSavingsGoals(customerId) {
    const response = await api.get("/api/savings-goal", { params: customerId ? { customerId } : {} });
    return response.data.map(mapSavingsGoal);
}

// POST /api/savings-goal
export async function createSavingsGoal(payload) {
    const response = await api.post("/api/savings-goal", toBackend(payload));
    return mapSavingsGoal(response.data);
}

// PUT /api/savings-goal/{id}
export async function updateSavingsGoal(id, payload) {
    const response = await api.put(`/api/savings-goal/${id}`, toBackend(payload));
    return mapSavingsGoal(response.data);
}

// DELETE /api/savings-goal/{id}
export async function deleteSavingsGoal(id) {
    await api.delete(`/api/savings-goal/${id}`);
}