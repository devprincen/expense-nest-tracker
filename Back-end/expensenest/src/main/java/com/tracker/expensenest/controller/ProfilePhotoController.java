package com.tracker.expensenest.controller;

import java.util.Map;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.tracker.expensenest.Request.ProfilePhotoRequest;
import com.tracker.expensenest.service.ProfilePhotoService;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;



@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
@RestController
@RequestMapping("/api/profile-photo")
public class ProfilePhotoController {


    private final ProfilePhotoService profilePhotoService;

    public ProfilePhotoController(ProfilePhotoService profilePhotoService) {
        this.profilePhotoService = profilePhotoService;
    }

    @GetMapping("/{customerId}")
    public Map<String, String> getPhoto(@PathVariable UUID customerId) {
        return Map.of("photo", profilePhotoService.getPhoto(customerId));
    }
    
    @PutMapping("/{customerId}")
    public ResponseEntity<Map<String, String>> savePhoto(@PathVariable UUID customerId, @RequestBody ProfilePhotoRequest request) {

        try {
            String saved = profilePhotoService.savePhoto(customerId, request.getPhoto());
            return ResponseEntity.ok(Map.of("photo", saved));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));

        }
    }

    @DeleteMapping("/{cutomerId}")
    public ResponseEntity<String> deletePhoto(@PathVariable UUID customerId) {
            profilePhotoService.deletePhoto(customerId);
        return ResponseEntity.ok("Profile photo removed");
    }
    
}
