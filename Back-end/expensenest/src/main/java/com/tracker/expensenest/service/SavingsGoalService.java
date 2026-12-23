package com.tracker.expensenest.service;

import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.tracker.expensenest.model.SavingsGoal;
import com.tracker.expensenest.repository.SavingsGoalRepo;

@Service
public class SavingsGoalService {

    private final SavingsGoalRepo savingsGoalRepo;

    public SavingsGoalService(SavingsGoalRepo savingsGoalRepo) {
        this.savingsGoalRepo = savingsGoalRepo;
    }

    public List<SavingsGoal> getAllGoals() {
        return savingsGoalRepo.findAll();
    }

    public List<SavingsGoal> getGoalsByCustomerId(UUID customerId) {
        return savingsGoalRepo.findByCustomer_id(customerId);
    }

    public SavingsGoal saveGoal(SavingsGoal goal) {
        return  savingsGoalRepo.save(goal);
    }

    public SavingsGoal updateGoal(UUID id, SavingsGoal goal) {
        SavingsGoal old = savingsGoalRepo.findById(id).orElseThrow();
        old.setGoal_name(goal.getGoal_name());
        old.setTarget_amount(goal.getTarget_amount());
        old.setSaved_amount((goal.getSaved_amount()));
        old.setMonthly_target(goal.getMonthly_target());
        return savingsGoalRepo.save(old);
    }

    public void deleteGoal(UUID id) {
        savingsGoalRepo.deleteById(id);
    }
    
}
