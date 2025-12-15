package com.smartdine.smartdine_backend.Model;

import lombok.Data;

@Data
public class UserIntent {

    private boolean spicy;
    private Integer budget;
    private String cuisine;
    private String mood;
    private String foodName;
    
}
