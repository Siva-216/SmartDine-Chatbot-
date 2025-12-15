package com.smartdine.smartdine_backend.Service;

import com.smartdine.smartdine_backend.Model.Restaurant;
import com.smartdine.smartdine_backend.Model.RestaurantWithDistance;
import com.smartdine.smartdine_backend.Repo.RestaurantRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class RestaurantService {
    
    @Autowired
    private RestaurantRepository restaurantRepository;
    
    public Restaurant createRestaurant(Restaurant restaurant) {
        return restaurantRepository.save(restaurant);
    }
    
    public List<Restaurant> getAllRestaurants() {
        return restaurantRepository.findAll();
    }
    
    public Optional<Restaurant> getRestaurantById(String id) {
        return restaurantRepository.findById(id);
    }
    
    public List<Restaurant> getOpenRestaurants() {
        return restaurantRepository.findByIsOpen(true);
    }
    
    public List<Restaurant> getRestaurantsByCuisine(List<String> cuisines) {
        return restaurantRepository.findByCuisineIn(cuisines);
    }
    
    public Restaurant updateRestaurant(String id, Restaurant restaurant) {
        restaurant.setId(id);
        return restaurantRepository.save(restaurant);
    }
    
    public void deleteRestaurant(String id) {
        restaurantRepository.deleteById(id);
    }

    public List<RestaurantWithDistance> getNearbyRestaurants(Double lat, Double lng) {
        List<Restaurant> restaurants = restaurantRepository.findNearbyRestaurants(lng, lat, 30000);
        return restaurants.stream()
                .map(restaurant -> {
                    double distance = calculateDistance(lat, lng, 
                        restaurant.getLocation().getCoordinates()[1], 
                        restaurant.getLocation().getCoordinates()[0]);
                    return new RestaurantWithDistance(restaurant, distance);
                })
                .collect(Collectors.toList());
    }
    
    private double calculateDistance(double lat1, double lon1, double lat2, double lon2) {
        final int R = 6371;
        double latDistance = Math.toRadians(lat2 - lat1);
        double lonDistance = Math.toRadians(lon2 - lon1);
        double a = Math.sin(latDistance / 2) * Math.sin(latDistance / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(lonDistance / 2) * Math.sin(lonDistance / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    public String GetResturantNamebyId(String id)
    {
        return restaurantRepository.findById(id).get().getName();
    }


    
    private boolean isRestaurantOpen(Restaurant restaurant) {
        return restaurant.isOpen();
    }


}
