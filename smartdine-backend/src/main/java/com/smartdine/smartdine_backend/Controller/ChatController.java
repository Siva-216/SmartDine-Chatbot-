package com.smartdine.smartdine_backend.Controller;

import com.smartdine.smartdine_backend.Model.User;
import com.smartdine.smartdine_backend.Service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/chat")
@CrossOrigin(origins = "*")
public class ChatController {

    @Autowired
    private UserService userService;

    @PostMapping("/history/{userId}")
    public ResponseEntity<User.ChatHistory> createChatHistory(@PathVariable String userId, @RequestBody String chatName) {
        User user = userService.getUserById(userId).orElse(null);
        if (user == null) return ResponseEntity.notFound().build();

        User.ChatHistory newChat = new User.ChatHistory();
        newChat.setId(UUID.randomUUID().toString());
        newChat.setName(chatName);
        newChat.setMessages(new ArrayList<>());
        newChat.setCreatedAt(LocalDateTime.now());
        newChat.setUpdatedAt(LocalDateTime.now());

        if (user.getChatHistories() == null) {
            user.setChatHistories(new ArrayList<>());
        }
        user.getChatHistories().add(newChat);
        userService.updateUser(userId, user);

        return ResponseEntity.ok(newChat);
    }

    @GetMapping("/history/{userId}")
    public ResponseEntity<List<User.ChatHistory>> getChatHistories(@PathVariable String userId) {
        User user = userService.getUserById(userId).orElse(null);
        if (user == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(user.getChatHistories() != null ? user.getChatHistories() : new ArrayList<>());
    }

    @PutMapping("/history/{userId}/{chatId}")
    public ResponseEntity<Void> updateChatName(@PathVariable String userId, @PathVariable String chatId, @RequestBody String newName) {
        User user = userService.getUserById(userId).orElse(null);
        if (user == null || user.getChatHistories() == null) return ResponseEntity.notFound().build();

        user.getChatHistories().stream()
                .filter(chat -> chat.getId().equals(chatId))
                .findFirst()
                .ifPresent(chat -> chat.setName(newName));

        userService.updateUser(userId, user);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/history/{userId}/{chatId}")
    public ResponseEntity<Void> deleteChatHistory(@PathVariable String userId, @PathVariable String chatId) {
        User user = userService.getUserById(userId).orElse(null);
        if (user == null || user.getChatHistories() == null) return ResponseEntity.notFound().build();

        user.getChatHistories().removeIf(chat -> chat.getId().equals(chatId));
        userService.updateUser(userId, user);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/message/{userId}/{chatId}")
    public ResponseEntity<Void> addMessage(@PathVariable String userId, @PathVariable String chatId, @RequestBody User.Message message) {
        User user = userService.getUserById(userId).orElse(null);
        if (user == null || user.getChatHistories() == null) return ResponseEntity.notFound().build();

        user.getChatHistories().stream()
                .filter(chat -> chat.getId().equals(chatId))
                .findFirst()
                .ifPresent(chat -> {
                    if (chat.getMessages() == null) chat.setMessages(new ArrayList<>());
                    message.setTimestamp(LocalDateTime.now());
                    chat.getMessages().add(message);
                    chat.setUpdatedAt(LocalDateTime.now());
                });

        userService.updateUser(userId, user);
        return ResponseEntity.ok().build();
    }
}