package com.smartdine.smartdine_backend.Controller;

import com.smartdine.smartdine_backend.Model.Food;
import com.smartdine.smartdine_backend.Service.FoodService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/foods")
public class FoodController {
    
    @Autowired
    private FoodService foodService;
    
    @PostMapping
    public ResponseEntity<Food> createFood(@RequestBody Food food) {
        return ResponseEntity.ok(foodService.createFood(food));
    }
    
    @GetMapping
    public ResponseEntity<List<Food>> getAllFoods() {
        return ResponseEntity.ok(foodService.getAllFoods());
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Food> getFoodById(@PathVariable String id) {
        return foodService.getFoodById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @GetMapping("/restaurant/{restaurantId}")
    public ResponseEntity<List<Food>> getFoodsByRestaurant(@PathVariable String restaurantId) {
        return ResponseEntity.ok(foodService.getFoodsByRestaurant(restaurantId));
    }
    
    @GetMapping("/cuisine/{cuisine}")
    public ResponseEntity<List<Food>> getFoodsByCuisine(@PathVariable String cuisine) {
        return ResponseEntity.ok(foodService.getFoodsByCuisine(cuisine));
    }
    
    @GetMapping("/veg")
    public ResponseEntity<List<Food>> getVegFoods() {
        return ResponseEntity.ok(foodService.getVegFoods());
    }
    
    @GetMapping("/tags")
    public ResponseEntity<List<Food>> getFoodsByTags(@RequestParam List<String> tags) {
        return ResponseEntity.ok(foodService.getFoodsByTags(tags));
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<Food> updateFood(@PathVariable String id, @RequestBody Food food) {
        return ResponseEntity.ok(foodService.updateFood(id, food));
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteFood(@PathVariable String id) {
        foodService.deleteFood(id);
        return ResponseEntity.noContent().build();
    }
}