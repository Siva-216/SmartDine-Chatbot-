package com.smartdine.smartdine_backend.Service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.smartdine.smartdine_backend.Model.UserIntent;

@Service
public class LLMIntentService {

    @Value("${grok.api.key}")
    private String apiKey;

    @Value("${grok.model}")
    private String model;

    private static final String GROK_URL = "https://api.groq.com/openai/v1/chat/completions";

    public UserIntent extractIntent(String userPrompt) throws Exception {

    String systemPrompt =
        "You are an expert food intent extraction system. Extract user preferences from food requests and return ONLY valid JSON.\n\n" +
        "MOOD MAPPING RULES:\n" +
        "- happy/excited/celebrating → 'happy'\n" +
        "- sad/depressed/down → 'sad'\n" +
        "- bored/tired/lazy → 'bored'\n" +
        "- stressed/anxious → 'comfort'\n" +
        "- healthy/diet/fitness → 'healthy'\n\n" +
        "TASTE/TAG EXTRACTION:\n" +
        "- Extract: spicy, sweet, sour, crispy, creamy, tangy, mild, hot\n" +
        "- Map to spicy field: true if 'spicy', 'hot', 'chili' mentioned\n\n" +
        "BUDGET EXTRACTION:\n" +
        "- Extract numbers with ₹, rupees, rs, under, below, within\n" +
        "- Examples: 'under ₹200' → 200, 'within 500 rupees' → 500\n\n" +
        "FOOD NAME EXTRACTION:\n" +
        "- Specific dishes: biryani, pizza, burger, noodles, etc.\n" +
        "- Categories: snacks, desserts, main course, appetizers\n" +
        "- Ignore generic words: food, something, anything\n\n" +
        "CUISINE EXTRACTION:\n" +
        "- Indian, Chinese, Italian, Mexican, Thai, Continental\n\n" +
        "JSON FORMAT (exact fields):\n" +
        "{\"spicy\": boolean, \"budget\": number|null, \"cuisine\": string|null, \"mood\": string|null, \"foodName\": string|null}\n\n" +
        "EXAMPLES:\n" +
        "'I'm feeling bored and want crispy spicy snacks under ₹200'\n" +
        "{\"spicy\": true, \"budget\": 200, \"cuisine\": null, \"mood\": \"bored\", \"foodName\": \"snacks\"}\n\n" +
        "'Happy mood, want some biryani'\n" +
        "{\"spicy\": false, \"budget\": null, \"cuisine\": \"Indian\", \"mood\": \"happy\", \"foodName\": \"biryani\"}\n\n" +
        "'Sad, need comfort food under 300'\n" +
        "{\"spicy\": false, \"budget\": 300, \"cuisine\": null, \"mood\": \"sad\", \"foodName\": null}\n\n" +
        "Return ONLY the JSON object, no explanations.";

    ObjectMapper mapper = new ObjectMapper();
    
    var systemMessage = mapper.createObjectNode();
    systemMessage.put("role", "system");
    systemMessage.put("content", systemPrompt);
    
    var userMessage = mapper.createObjectNode();
    userMessage.put("role", "user");
    userMessage.put("content", userPrompt);
    
    var requestJson = mapper.createObjectNode();
    requestJson.put("model", model);
    var messagesArray = mapper.createArrayNode();
    messagesArray.add(systemMessage);
    messagesArray.add(userMessage);
    requestJson.set("messages", messagesArray);
    
    String requestBody = mapper.writeValueAsString(requestJson);

    RestTemplate restTemplate = new RestTemplate();

    HttpHeaders headers = new HttpHeaders();
    headers.setContentType(MediaType.APPLICATION_JSON);
    headers.set("Authorization", "Bearer " + apiKey);

    HttpEntity<String> entity = new HttpEntity<>(requestBody, headers);

    ResponseEntity<String> response =
        restTemplate.postForEntity(GROK_URL, entity, String.class);

    JsonNode root = mapper.readTree(response.getBody());

    String content = root.get("choices").get(0)
        .get("message").get("content").asText();

    // Log the raw response for debugging
    System.out.println("LLM Response: " + content);
    
    // Clean the response - remove any markdown formatting or extra text
    String cleanedContent = content.trim();
    if (cleanedContent.startsWith("```json")) {
        cleanedContent = cleanedContent.substring(7);
    }
    if (cleanedContent.endsWith("```")) {
        cleanedContent = cleanedContent.substring(0, cleanedContent.length() - 3);
    }
    cleanedContent = cleanedContent.trim();
    
    // Validate JSON format
    if (!cleanedContent.startsWith("{") || !cleanedContent.endsWith("}")) {
        throw new Exception("Invalid JSON format from LLM: " + cleanedContent);
    }
    
    System.out.println("Cleaned JSON: " + cleanedContent);
    
    return mapper.readValue(cleanedContent, UserIntent.class);
    }
}
