package com.smartdine.smartdine_backend.Repo;

import com.smartdine.smartdine_backend.Model.Restaurant;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface RestaurantRepository extends MongoRepository<Restaurant, String> {
    List<Restaurant> findByIsOpen(boolean isOpen);
    List<Restaurant> findByCuisineIn(List<String> cuisines);
    List<Restaurant> findByRatingGreaterThanEqual(double rating);
    List<Restaurant> findByAvgCostForTwoBetween(int minCost, int maxCost);

    @Query(value = "{ 'location': { $nearSphere: { $geometry: { type: 'Point', coordinates: [?0, ?1] }, $maxDistance: ?2 } } }")
    List<Restaurant> findNearbyRestaurants(double longitude, double latitude, double maxDistanceMeters);
}