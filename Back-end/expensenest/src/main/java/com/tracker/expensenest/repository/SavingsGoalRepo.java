package com.tracker.expensenest.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.tracker.expensenest.model.SavingsGoal;

public interface SavingsGoalRepo extends JpaRepository<SavingsGoal, UUID> {

    @Query("SELECT g FROM #{#entityName} g WHERE g.customer_id = :customerId")
    List<SavingsGoal> findByCustomer_id(@Param("customerId") UUID customerId);

}
