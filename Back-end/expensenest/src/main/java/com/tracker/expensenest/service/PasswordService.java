package com.tracker.expensenest.service;

import java.util.UUID;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.tracker.expensenest.Request.ChangePasswordRequest;
import com.tracker.expensenest.model.Customer;
import com.tracker.expensenest.repository.CustomerRepo;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class PasswordService {

    private final CustomerRepo customerRepo;
    private final PasswordEncoder passwordEncoder;

    public String changePassword(UUID id, ChangePasswordRequest request) {
        
        Customer customer = customerRepo.findById(id)
            .orElseThrow(() -> new RuntimeException("Customer not found"));

        if (request.getCurrent_password() == null
            || !passwordEncoder.matches(request.getCurrent_password(), customer.getPassword())) {
                throw new RuntimeException("Current password is incorrect");
            }

        if (request.getNew_password() == null || request.getNew_password().length() < 6) {
            throw new RuntimeException("New password must be at least characters");
        }

        customer.setPassword(passwordEncoder.encode(request.getNew_password()));
        customerRepo.save(customer);

        return "Password updated successfully";

        
    }

    
}
