package com.smartdine.smartdine_backend.Model;

import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@Document(collection = "foods")
@CompoundIndex(def = "{'price':1,'tags':1,'moodTags':1}")
public class Food {
    
    @Id
    private String id;
    
    private String name;
    private String restaurantId;
    private String cuisine;
    private int price;
    private double rating;
    private List<String> tags;
    private List<String> moodTags;
    private boolean veg;
    private String description;
    private LocalDateTime updatedAt = LocalDateTime.now();
    private LocalDateTime createdAt = LocalDateTime.now();
}