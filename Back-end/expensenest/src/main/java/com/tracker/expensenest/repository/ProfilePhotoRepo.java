package com.tracker.expensenest.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.tracker.expensenest.model.ProfilePhoto;

public interface ProfilePhotoRepo extends JpaRepository<ProfilePhoto, UUID> {

}
