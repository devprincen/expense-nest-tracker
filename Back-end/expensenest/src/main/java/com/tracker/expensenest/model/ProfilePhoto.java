package com.tracker.expensenest.model;

import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Lob;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "profile_photos")
public class ProfilePhoto {
    
    @Id
    private  UUID custimerId;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String photo;
}
