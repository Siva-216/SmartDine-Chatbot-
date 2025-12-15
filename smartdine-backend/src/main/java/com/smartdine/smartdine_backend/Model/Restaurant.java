package com.smartdine.smartdine_backend.Model;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.GeoSpatialIndexType;
import org.springframework.data.mongodb.core.index.GeoSpatialIndexed;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@Document(collection = "restaurants")
@CompoundIndex(def = "{'location':'2dsphere'}")
public class Restaurant {
    
    @Id
    private String id;
    
    private String name;
    private List<String> cuisine;
    
    @GeoSpatialIndexed(type = GeoSpatialIndexType.GEO_2DSPHERE)
    private Location location;
    
    private boolean isOpen;
    private double rating;
    private int avgCostForTwo;
    private OpeningHours openingHours;
    private List<String> tags;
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
    @AllArgsConstructor
    public static class OpeningHours {
        private String open;
        private String close;
    }
}