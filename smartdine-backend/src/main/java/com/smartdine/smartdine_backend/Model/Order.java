package com.smartdine.smartdine_backend.Model;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@Document(collection = "orders")
public class Order {
    
    @Id
    private String id;
    
    private String userId;
    private String restaurantId;
    private String restaurantName;
    private List<OrderItem> items;
    private double totalAmount;
    private OrderStatus status;
    private String deliveryAddress;
    private LocalDateTime orderTime = LocalDateTime.now();
    private LocalDateTime estimatedDeliveryTime;
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OrderItem {
        private String foodId;
        private String foodName;
        private int quantity;
        private double price;
        private double totalPrice;
    }
    
    public enum OrderStatus {
        PLACED, CONFIRMED, PREPARING, OUT_FOR_DELIVERY, DELIVERED, CANCELLED
    }
}