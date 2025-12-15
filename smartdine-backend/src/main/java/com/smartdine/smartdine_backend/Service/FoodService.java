package com.smartdine.smartdine_backend.Service;

import com.smartdine.smartdine_backend.Model.Food;
import com.smartdine.smartdine_backend.Repo.FoodRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class FoodService {
    
    @Autowired
    private FoodRepository foodRepository;
    
    public Food createFood(Food food) {
        return foodRepository.save(food);
    }
    
    public List<Food> getAllFoods() {
        return foodRepository.findAll();
    }
    
    public Optional<Food> getFoodById(String id) {
        return foodRepository.findById(id);
    }
    
    public List<Food> getFoodsByRestaurant(String restaurantId) {
        return foodRepository.findByRestaurantId(restaurantId);
    }
    
    public List<Food> getFoodsByCuisine(String cuisine) {
        return foodRepository.findByCuisine(cuisine);
    }
    
    public List<Food> getVegFoods() {
        return foodRepository.findByVeg(true);
    }
    
    public List<Food> getFoodsByTags(List<String> tags) {
        return foodRepository.findByTagsIn(tags);
    }
    
    public Food updateFood(String id, Food food) {
        food.setId(id);
        food.setUpdatedAt(LocalDateTime.now());
        return foodRepository.save(food);
    }
    
    public void deleteFood(String id) {
        foodRepository.deleteById(id);
    }
}