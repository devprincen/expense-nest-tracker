package com.tracker.expensenest.Request;

import lombok.Data;

@Data
public class ChangePasswordRequest {

    private String current_password;
    private  String new_password;
    
}
