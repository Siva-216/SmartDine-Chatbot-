package com.smartdine.smartdine_backend.Service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Service
public class GrokService {

    

    @Value("${grok.api.key}")
    private String apiKey;

    private static final String URL =
        "https://api.groq.com/openai/v1/chat/completions";

    // ✅ ADD THIS METHOD HERE
    private String cleanForJson(String text) {
        return text
            .replace("\\", "\\\\")
            .replace("\"", "\\\"")
            .replace("\n", "\\n")
            .replace("\r", "\\r")
            .replace("\t", "\\t")
            .trim();
    }

    public String getSingleResponse(String foodContext, String userPrompt)
            throws Exception {

        String prompt =
            "You are a food recommendation assistant.\n\n" +
            "IMPORTANT RULES:\n" +
            "- Use ONLY the food options provided below\n" +
            "- Do NOT invent restaurant or food names\n" +
            "- Recommend EXACTLY 3 foods\n\n" +
            "Output format (STRICT):\n" +
            "Why these picks? <one short sentence>\n\n" +
            "Top foods:\n" +
            "• Food Name – ₹price (Restaurant Name)\n\n" +
            "Food options:\n" + foodContext +
            "\nUser request: " + userPrompt;

        // ✅ THIS IS THE FIX
        String safePrompt = cleanForJson(prompt);

        String body = String.format(
            "{\"model\":\"llama-3.1-8b-instant\",\"messages\":[{\"role\":\"user\",\"content\":\"%s\"}],\"temperature\":0.2}",
            safePrompt
        );

        RestTemplate restTemplate = new RestTemplate();

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("Authorization", "Bearer " + apiKey);

        HttpEntity<String> entity = new HttpEntity<>(body, headers);

        ResponseEntity<String> response =
            restTemplate.postForEntity(URL, entity, String.class);

        ObjectMapper mapper = new ObjectMapper();
        JsonNode root = mapper.readTree(response.getBody());

        return root.get("choices").get(0)
            .get("message").get("content").asText();
    }
}