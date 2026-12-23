package com.tracker.expensenest.model;

import java.util.UUID;
import org.hibernate.annotations.UuidGenerator;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "saving_goals")

public class SavingsGoal {

    @Id
    @UuidGenerator
    @GeneratedValue(strategy = GenerationType.UUID)
    private  UUID id;

    private UUID customer_id;
    private String goal_name;
    private double target_amount;
    private double saved_amount;
    private double monthly_target;
    
    
}
