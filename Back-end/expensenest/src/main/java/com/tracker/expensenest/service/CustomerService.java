package com.tracker.expensenest.service;

import java.util.List;
import java.util.UUID;

import org.springframework.lang.NonNull;
import org.springframework.stereotype.Service;

import com.tracker.expensenest.model.Customer;
import com.tracker.expensenest.repository.CustomerRepo;

@Service
public class CustomerService {

    private final CustomerRepo customerRepo;

    public CustomerService(CustomerRepo customerRepo) {
        this.customerRepo = customerRepo;
    }

    public List<Customer> getAllCustomer() {
        return customerRepo.findAll();
    }

    public Customer saveCustomer(@NonNull Customer customer) {
        return customerRepo.save(customer);
    }

    public Customer getCustomerById(String id) {
        if (id == null)
            return null;
        return customerRepo.findById(UUID.fromString(id)).orElse(null);
    }

    public Customer updateCustomer(UUID id, Customer updatedData) {

        Customer old = customerRepo.findById(id).orElseThrow();
        old.setBudget(updatedData.getBudget());
        old.setIncome(updatedData.getIncome());
        if (updatedData.getFirstName() != null)
            old.setFirstName(updatedData.getFirstName());
        if (updatedData.getLastName() != null)
            old.setLastName(updatedData.getLastName());
        if (updatedData.getEmail() != null && !updatedData.getEmail().equalsIgnoreCase(old.getEmail())) {
            if (customerRepo.existsByEmail(updatedData.getEmail())) {
                throw new RuntimeException("Email is already exists");
            }
            old.setEmail(updatedData.getEmail());
        }

        return customerRepo.save(old);

    }

    public void deleteCustomer(String id) {
        customerRepo.deleteById(UUID.fromString(id));
    }
}
