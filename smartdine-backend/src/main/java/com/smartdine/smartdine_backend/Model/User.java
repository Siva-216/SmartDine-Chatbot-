package com.smartdine.smartdine_backend.Model;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.index.GeoSpatialIndexType;
import org.springframework.data.mongodb.core.index.GeoSpatialIndexed;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@Document(collection = "users")
public class User {
    
    @Id
    private String id;
    
    private String name;
    private String email;
    private String phone;
    
    @GeoSpatialIndexed(type = GeoSpatialIndexType.GEO_2DSPHERE)
    private Location location;
    
    private Preferences preferences;
    private List<ChatHistory> chatHistories;
    private LocalDateTime createdAt = LocalDateTime.now();
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Location {
        private String type = "Point";
        private double[] coordinates; // [longitude, latitude]
        
        public Location(double longitude, double latitude) {
            this.coordinates = new double[]{longitude, latitude};
        }
    }
    
    @Data
    @NoArgsConstructor
    public static class Preferences {
        private String diet;
        private String spicyLevel;
        private List<String> favoriteCuisines;
        private PriceRange priceRange;
    }
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PriceRange {
        private int min;
        private int max;
    }
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ChatHistory {
        private String id;
        private String name;
        private List<Message> messages;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
    }
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Message {
        private String type; // "user" or "ai"
        private String content;
        private LocalDateTime timestamp;
    }
}