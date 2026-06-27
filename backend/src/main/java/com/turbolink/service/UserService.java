package com.turbolink.service;

import com.turbolink.dto.request.UpdateProfileRequest;
import com.turbolink.entity.Customer;
import com.turbolink.entity.Technician;
import com.turbolink.entity.User;
import com.turbolink.repository.CustomerRepository;
import com.turbolink.repository.TechnicianRepository;
import com.turbolink.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final CustomerRepository customerRepository;
    private final TechnicianRepository technicianRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository,
                       CustomerRepository customerRepository,
                       TechnicianRepository technicianRepository,
                       PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.customerRepository = customerRepository;
        this.technicianRepository = technicianRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public Map<String, Object> getProfile(Long id) {
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User tidak ditemukan"));
        Map<String, Object> profile = new HashMap<>();
        profile.put("id", user.getId());
        profile.put("name", user.getName());
        profile.put("email", user.getEmail());
        profile.put("role", user.getRole().name());

        if (user.getRole() == User.Role.customer) {
            Customer customer = customerRepository.findByUserId(id).orElse(null);
            if (customer != null) {
                profile.put("phone", customer.getPhone());
                profile.put("address", customer.getAddress());
            }
        } else if (user.getRole() == User.Role.technician) {
            Technician technician = technicianRepository.findByUserId(id).orElse(null);
            if (technician != null) {
                profile.put("phone", technician.getPhone());
                profile.put("specialization", technician.getSpecialization());
            }
        }
        return profile;
    }

    public Map<String, Object> updateProfile(Long id, UpdateProfileRequest request) {
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User tidak ditemukan"));

        if (request.getName() != null && !request.getName().trim().isEmpty()) {
            user.setName(request.getName());
        }
        if (request.getEmail() != null && !request.getEmail().trim().isEmpty()) {
            user.setEmail(request.getEmail());
        }
        if (request.getPassword() != null && !request.getPassword().trim().isEmpty()) {
            user.setPassword(passwordEncoder.encode(request.getPassword()));
        }
        userRepository.save(user);

        if (user.getRole() == User.Role.customer) {
            Customer customer = customerRepository.findByUserId(id).orElse(null);
            if (customer != null) {
                if (request.getPhone() != null) customer.setPhone(request.getPhone());
                if (request.getAddress() != null) customer.setAddress(request.getAddress());
                customerRepository.save(customer);
            }
        } else if (user.getRole() == User.Role.technician) {
            Technician technician = technicianRepository.findByUserId(id).orElse(null);
            if (technician != null) {
                if (request.getPhone() != null) technician.setPhone(request.getPhone());
                if (request.getSpecialization() != null) technician.setSpecialization(request.getSpecialization());
                technicianRepository.save(technician);
            }
        }

        return getProfile(id);
    }
}
