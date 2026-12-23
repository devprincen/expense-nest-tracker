package com.tracker.expensenest.controller;

import java.util.List;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.tracker.expensenest.model.SavingsGoal;
import com.tracker.expensenest.service.SavingsGoalService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.PathVariable;




@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
@RestController
@RequestMapping("/api/saving-goal")
public class SavingsGoalController {
    
    private final SavingsGoalService savingsGoalService;

    public SavingsGoalController(SavingsGoalService savingsGoalService) {
        this.savingsGoalService = savingsGoalService;
    }

    @GetMapping
    public List<SavingsGoal> getGoals(@RequestParam(required = false) UUID customerId) {
        if (customerId != null) {
            return savingsGoalService.getGoalsByCustomerId(customerId);
        }
        return savingsGoalService.getAllGoals();
    }

    @PostMapping
    public SavingsGoal saveGoal(@RequestBody SavingsGoal goal) {

        return savingsGoalService.saveGoal(goal);
    }

    @PutMapping("/{id}")
    public SavingsGoal updateGoal(@PathVariable UUID id, @RequestBody SavingsGoal goal) {
        
        return savingsGoalService.updateGoal(id, goal);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteGoal(@PathVariable UUID id) {
        savingsGoalService.deleteGoal(id);
        return ResponseEntity.ok("Saving goal deleted: " + id);
    }
}
