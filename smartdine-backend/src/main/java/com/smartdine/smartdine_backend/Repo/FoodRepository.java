package com.smartdine.smartdine_backend.Repo;

import com.smartdine.smartdine_backend.Model.Food;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface FoodRepository extends MongoRepository<Food, String> {
    List<Food> findByRestaurantId(String restaurantId);
    List<Food> findByCuisine(String cuisine);
    List<Food> findByVeg(boolean veg);
    List<Food> findByTagsIn(List<String> tags);
    List<Food> findByMoodTagsIn(List<String> moodTags);
    List<Food> findByPriceBetween(int minPrice, int maxPrice);
    List<Food> findByRatingGreaterThanEqual(double rating);
}