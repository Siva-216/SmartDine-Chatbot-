package com.smartdine.smartdine_backend.Model;

import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class RestaurantWithDistance {
    private Restaurant restaurant;
    private double distanceKm;
    
    public RestaurantWithDistance(Restaurant restaurant, double distanceKm) {
        this.restaurant = restaurant;
        this.distanceKm = Math.round(distanceKm * 100.0) / 100.0; // Round to 2 decimal places
    }
}