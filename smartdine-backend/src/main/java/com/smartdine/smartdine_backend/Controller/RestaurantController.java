package com.smartdine.smartdine_backend.Controller;

import com.smartdine.smartdine_backend.Model.Restaurant;
import com.smartdine.smartdine_backend.Model.RestaurantWithDistance;
import com.smartdine.smartdine_backend.Service.RestaurantService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;


@RestController
@RequestMapping("/api/restaurants")
public class RestaurantController {
    
    @Autowired
    private RestaurantService restaurantService;
    
    @PostMapping
    public ResponseEntity<Restaurant> createRestaurant(@RequestBody Restaurant restaurant) {
        return ResponseEntity.ok(restaurantService.createRestaurant(restaurant));
    }
    
    @GetMapping
    public ResponseEntity<List<Restaurant>> getAllRestaurants() {
        return ResponseEntity.ok(restaurantService.getAllRestaurants());
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Restaurant> getRestaurantById(@PathVariable String id) {
        return restaurantService.getRestaurantById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @GetMapping("/open")
    public ResponseEntity<List<Restaurant>> getOpenRestaurants() {
        return ResponseEntity.ok(restaurantService.getOpenRestaurants());
    }
    
    @GetMapping("/cuisine")
    public ResponseEntity<List<Restaurant>> getRestaurantsByCuisine(@RequestParam List<String> cuisines) {
        return ResponseEntity.ok(restaurantService.getRestaurantsByCuisine(cuisines));
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<Restaurant> updateRestaurant(@PathVariable String id, @RequestBody Restaurant restaurant) {
        return ResponseEntity.ok(restaurantService.updateRestaurant(id, restaurant));
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteRestaurant(@PathVariable String id) {
        restaurantService.deleteRestaurant(id);
        return ResponseEntity.noContent().build();
    }


    @GetMapping("/nearby")
    public List<RestaurantWithDistance> getMethodfornearbyresturants(@RequestParam Double lat,@RequestParam Double lon) {
        return restaurantService.getNearbyRestaurants(lat, lon);
    }
    

    
}