package com.smartdine.smartdine_backend.Service;

import com.smartdine.smartdine_backend.Model.Order;
import com.smartdine.smartdine_backend.Repo.OrderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class OrderService {
    
    @Autowired
    private OrderRepository orderRepository;
    
    @Autowired
    private RestaurantService restaurantService;
    
    public Order createOrder(Order order) {
        order.setOrderTime(LocalDateTime.now());
        order.setEstimatedDeliveryTime(LocalDateTime.now().plusMinutes(30));
        order.setStatus(Order.OrderStatus.PLACED);
        
        // Set restaurant name
        if (order.getRestaurantId() != null) {
            try {
                String restaurantName = restaurantService.GetResturantNamebyId(order.getRestaurantId());
                order.setRestaurantName(restaurantName);
            } catch (Exception e) {
                order.setRestaurantName("Unknown Restaurant");
            }
        }
        
        return orderRepository.save(order);
    }
    
    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }
    
    public Optional<Order> getOrderById(String id) {
        return orderRepository.findById(id);
    }
    
    public List<Order> getOrdersByUserId(String userId) {
        List<Order> orders = orderRepository.findByUserId(userId);
        
        // Populate restaurant names for existing orders that might not have them
        for (Order order : orders) {
            if (order.getRestaurantName() == null && order.getRestaurantId() != null) {
                try {
                    String restaurantName = restaurantService.GetResturantNamebyId(order.getRestaurantId());
                    order.setRestaurantName(restaurantName);
                } catch (Exception e) {
                    order.setRestaurantName("Unknown Restaurant");
                }
            }
        }
        
        return orders;
    }
    
    public List<Order> getOrdersByRestaurantId(String restaurantId) {
        return orderRepository.findByRestaurantId(restaurantId);
    }
    
    public Order updateOrderStatus(String id, Order.OrderStatus status) {
        Optional<Order> orderOpt = orderRepository.findById(id);
        if (orderOpt.isPresent()) {
            Order order = orderOpt.get();
            order.setStatus(status);
            return orderRepository.save(order);
        }
        throw new RuntimeException("Order not found");
    }
    
    public void deleteOrder(String id) {
        orderRepository.deleteById(id);
    }
}