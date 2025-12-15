package com.smartdine.smartdine_backend.Service;

import com.smartdine.smartdine_backend.Model.User;
import com.smartdine.smartdine_backend.Repo.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class UserService {
    
    @Autowired
    private UserRepository userRepository;
    
    public User createUser(User user) {
        return userRepository.save(user);
    }
    
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }
    
    public Optional<User> getUserById(String id) {
        return userRepository.findById(id);
    }
    
    public Optional<User> getUserByEmail(String email) {
        return userRepository.findByEmail(email);
    }
    
    public User updateUser(String id, User user) {
        user.setId(id);
        return userRepository.save(user);
    }
    
    public void deleteUser(String id) {
        userRepository.deleteById(id);
    }
    
    public User updateUserLocation(String id, User.Location location) {
        User user = userRepository.findById(id).orElseThrow();
        user.setLocation(location);
        return userRepository.save(user);
    }
}