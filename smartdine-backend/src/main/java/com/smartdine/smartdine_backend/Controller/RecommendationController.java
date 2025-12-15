package com.smartdine.smartdine_backend.Controller;

import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.CrossOrigin;

import com.smartdine.smartdine_backend.Model.PromptRequest;
import com.smartdine.smartdine_backend.Service.RecommendationService;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.GetMapping;



@RestController
@RequestMapping("/api/recommend")
@CrossOrigin(origins = "http://localhost:3000")
public class RecommendationController {

    @Autowired
    RecommendationService recommendationService;

    @PostMapping("")
    public ResponseEntity<?> recommend(@RequestBody PromptRequest request,@RequestParam Double lat,@RequestParam Double lon) {
        try {
            String prompt = request.getPrompt();
            String result = recommendationService.handlePrompt(prompt,lat,lon);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }

    @GetMapping("/surprise")
    public ResponseEntity<?> surpriseMe(@RequestParam Double lat, @RequestParam Double lon) {
        String result = recommendationService.getSurpriseRecommendation(lat, lon);
        return ResponseEntity.ok(result);
    }
    
    
}