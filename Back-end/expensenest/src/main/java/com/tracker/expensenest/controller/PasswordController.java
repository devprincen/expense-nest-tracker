package com.tracker.expensenest.controller;

import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.tracker.expensenest.Request.ChangePasswordRequest;
import com.tracker.expensenest.service.PasswordService;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PathVariable;


@CrossOrigin
@RestController
@RequestMapping("/api/customer")
public class PasswordController {

    private final PasswordService passwordService;

    public  PasswordController(PasswordService passwordService) {
        this.passwordService = passwordService;
    }

    @PutMapping("changePassword/{id}")
    public ResponseEntity<String> changePassword(@PathVariable UUID id, @RequestBody ChangePasswordRequest request) {

        try {
            return ResponseEntity.ok(passwordService.changePassword(id, request));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
