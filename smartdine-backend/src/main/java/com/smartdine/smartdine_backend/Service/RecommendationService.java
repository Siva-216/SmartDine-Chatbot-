package com.smartdine.smartdine_backend.Service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;

import com.smartdine.smartdine_backend.Model.UserIntent;
import com.smartdine.smartdine_backend.Model.RestaurantWithDistance;
import com.smartdine.smartdine_backend.Model.Food;

@Service
public class RecommendationService {

    @Autowired
    private LLMIntentService llmIntentService;

    @Autowired
    private RestaurantService restaurantService;

    @Autowired
    private FoodService foodService;

    @Autowired
    private GrokService grokService;

    // ================= MAIN RECOMMEND =================
    public String handlePrompt(String prompt, Double lat, Double lon) {
        try {
            UserIntent intent = llmIntentService.extractIntent(prompt);
        normalizeFoodName(intent);

        List<RestaurantWithDistance> nearbyRestaurants =
                restaurantService.getNearbyRestaurants(lat, lon);

        if (nearbyRestaurants == null || nearbyRestaurants.isEmpty()) {
            return "No nearby restaurants found.";
        }

        List<String> restaurantIds = nearbyRestaurants.stream()
                .map(r -> r.getRestaurant().getId())
                .toList();

        List<Food> allFoods = new ArrayList<>();
        for (String id : restaurantIds) {
            allFoods.addAll(foodService.getFoodsByRestaurant(id));
        }

        if (allFoods.isEmpty()) {
            return "No foods found in nearby restaurants.";
        }

        // ✅ HARD FILTER – BUDGET ONLY
        List<Food> budgetFoods = allFoods.stream()
                .filter(f -> intent.getBudget() == null || f.getPrice() <= intent.getBudget())
                .toList();

        // ✅ SOFT RANKING
        List<Food> rankedFoods = budgetFoods.stream()
                .sorted((a, b) -> Integer.compare(
                        scoreFood(b, intent),
                        scoreFood(a, intent)
                ))
                .limit(3)
                .toList();

        // ✅ FALLBACK
        if (rankedFoods.isEmpty()) {
            rankedFoods = allFoods.stream()
                    .sorted(Comparator.comparing(Food::getRating).reversed())
                    .limit(3)
                    .toList();
        }

        String context = buildFoodContext(rankedFoods, nearbyRestaurants);

            try {
                return grokService.getSingleResponse(context, prompt);
            } catch (Exception e) {
                e.printStackTrace();
                return "Popular picks near you: " + context;
            }
        } catch (Exception e) {
            e.printStackTrace();
            return "Sorry, unable to process your request right now.";
        }
    }

    // ================= FOOD SCORING =================
    private int scoreFood(Food food, UserIntent intent) {
        int score = 0;

        if (food == null) return score;

        // 🍛 Food name
        if (intent.getFoodName() != null && food.getName() != null &&
            food.getName().toLowerCase()
                .contains(intent.getFoodName().toLowerCase())) {
            score += 5;
        }

        // 🌶️ Spicy
        if (intent.isSpicy() && food.getTags() != null &&
            food.getTags().stream().anyMatch(t ->
                t.toLowerCase().contains("spicy"))) {
            score += 3;
        }

        // 🍽️ Cuisine
        if (intent.getCuisine() != null && food.getCuisine() != null &&
            food.getCuisine().toLowerCase()
                .contains(intent.getCuisine().toLowerCase())) {
            score += 3;
        }

        // 😊 Mood
        if (intent.getMood() != null && food.getMoodTags() != null &&
            food.getMoodTags().contains(intent.getMood())) {
            score += 2;
        }

        // ⭐ Rating
        if (food.getRating() > 0) {
            score += (int) Math.round(food.getRating());
        }

        return score;
    }

    // ================= NORMALIZE FOOD =================
    private void normalizeFoodName(UserIntent intent) {
        if (intent == null || intent.getFoodName() == null) return;

        String name = intent.getFoodName().toLowerCase();

        if (name.equals("food") || name.equals("foods")
                || name.equals("something") || name.equals("anything")) {
            intent.setFoodName(null);
            return;
        }

        if (name.contains("mandi")) intent.setFoodName("mandi");
        if (name.contains("fried rice")) intent.setFoodName("fried rice");
        if (name.contains("biryani")) intent.setFoodName("biryani");
    }

    // ================= CONTEXT BUILDER =================
    private String buildFoodContext(
            List<Food> foods,
            List<RestaurantWithDistance> restaurants) {

        StringBuilder sb = new StringBuilder();

        for (Food f : foods) {
            if (f == null || f.getRestaurantId() == null) continue;

            restaurants.stream()
                    .filter(r -> r.getRestaurant().getId()
                            .equals(f.getRestaurantId()))
                    .findFirst()
                    .ifPresent(r -> sb.append(f.getName())
                            .append(" - Rs ")
                            .append(f.getPrice())
                            .append(" (")
                            .append(r.getRestaurant().getName())
                            .append(", ")
                            .append(String.format("%.1f km", r.getDistanceKm()))
                            .append("). "));
        }
        return sb.toString();
    }

    // ================= SURPRISE ME =================
    public String getSurpriseRecommendation(Double lat, Double lon) {

        List<RestaurantWithDistance> nearbyRestaurants =
                restaurantService.getNearbyRestaurants(lat, lon);

        if (nearbyRestaurants == null || nearbyRestaurants.isEmpty()) {
            return "No nearby restaurants found.";
        }

        List<String> restaurantIds = nearbyRestaurants.stream()
                .map(r -> r.getRestaurant().getId())
                .toList();

        List<Food> allFoods = new ArrayList<>();
        for (String id : restaurantIds) {
            allFoods.addAll(foodService.getFoodsByRestaurant(id));
        }

        if (allFoods.isEmpty()) {
            return "No foods found nearby.";
        }

        // ⭐ QUALITY FILTER
        List<Food> qualityFoods = allFoods.stream()
                .filter(f -> f.getRating() >= 4.0)
                .toList();

        if (qualityFoods.isEmpty()) {
            qualityFoods = allFoods;
        }

        // 🎲 RANK + RANDOM
        List<Food> ranked = new ArrayList<>(qualityFoods.stream()
                .sorted((a, b) -> Integer.compare(
                        surpriseScore(b),
                        surpriseScore(a)))
                .limit(10)
                .toList());

        Collections.shuffle(ranked);

        List<Food> picks = ranked.stream().limit(3).toList();

        String context = buildFoodContext(picks, nearbyRestaurants);

        try {
            return grokService.getSingleResponse(
                    context,
                    "Surprise me with something amazing!"
            );
        } catch (Exception e) {
            e.printStackTrace();
            return "Surprise picks for you: " + context;
        }
    }

    // ================= SURPRISE SCORE =================
    private int surpriseScore(Food food) {
        int score = 0;

        if (food == null) return score;

        if (food.getRating() > 0) {
            score += (int) Math.round(food.getRating() * 2);
        }

        if (food.getTags() != null &&
            food.getTags().stream().anyMatch(t ->
                t.equalsIgnoreCase("signature") ||
                t.equalsIgnoreCase("special"))) {
            score += 3;
        }

        if (food.getTags() != null &&
            food.getTags().stream().anyMatch(t ->
                t.toLowerCase().contains("spicy") ||
                t.toLowerCase().contains("crispy"))) {
            score += 1;
        }

        return score;
    }
}
