package com.tracker.expensenest.service;

import java.util.UUID;

import org.springframework.stereotype.Service;

import com.tracker.expensenest.model.ProfilePhoto;
import com.tracker.expensenest.repository.CustomerRepo;
import com.tracker.expensenest.repository.ProfilePhotoRepo;

@Service
public class ProfilePhotoService {

    private static final int MAX_PHOTO_LENGTH = 1_500_000;

    private final ProfilePhotoRepo profilePhotoRepo;
    private final CustomerRepo customerRepo;

    public ProfilePhotoService(ProfilePhotoRepo profilePhotoRepo, CustomerRepo customerRepo) {
        this.profilePhotoRepo = profilePhotoRepo;
        this.customerRepo = customerRepo;
    }

    public String getPhoto(UUID customerId) {
        return profilePhotoRepo.findById(customerId)
        .map(ProfilePhoto::getPhoto)
        .orElse("");
    }

    public String savePhoto(UUID customerId, String photo) {

        if (!customerRepo.existsById(customerId)) {
            throw new IllegalArgumentException("Customer not found");
        }

        if (photo == null || !photo.startsWith("data:image/")) {
            throw new IllegalArgumentException("Photo must be an image");
        }

        if (photo.length() > MAX_PHOTO_LENGTH) {
            throw new IllegalArgumentException("Photo is too large");
        }

        profilePhotoRepo.save(new ProfilePhoto(customerId, photo));
        return photo;
    }

    public void deletePhoto(UUID customerId) {
        if (profilePhotoRepo.existsById(customerId)) {
            profilePhotoRepo.deleteById(customerId);
        }
    }

    
}
