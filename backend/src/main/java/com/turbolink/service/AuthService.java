package com.turbolink.service;

import com.turbolink.dto.request.AuthRequest;
import com.turbolink.dto.response.AuthResponse;
import com.turbolink.entity.Customer;
import com.turbolink.entity.Technician;
import com.turbolink.entity.User;
import com.turbolink.repository.CustomerRepository;
import com.turbolink.repository.TechnicianRepository;
import com.turbolink.repository.UserRepository;
import com.turbolink.security.JwtUtil;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final CustomerRepository customerRepository;
    private final TechnicianRepository technicianRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthService(UserRepository userRepository,
                       CustomerRepository customerRepository,
                       TechnicianRepository technicianRepository,
                       PasswordEncoder passwordEncoder,
                       JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.customerRepository = customerRepository;
        this.technicianRepository = technicianRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    public AuthResponse login(AuthRequest.Login req) {
        User user = userRepository.findByEmail(req.getEmail())
                .orElseThrow(() -> new RuntimeException("Email tidak ditemukan"));

        if (!passwordEncoder.matches(req.getPassword(), user.getPassword())) {
            throw new RuntimeException("Password salah");
        }

        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name());
        return new AuthResponse(token, user.getName(), user.getEmail(),
                user.getRole().name(), user.getId());
    }

    @Transactional
    public AuthResponse register(AuthRequest.Register req) {
        if (userRepository.existsByEmail(req.getEmail())) {
            throw new RuntimeException("Email sudah terdaftar");
        }

        User user = new User();
        user.setName(req.getName());
        user.setEmail(req.getEmail());
        user.setPassword(passwordEncoder.encode(req.getPassword()));
        user.setRole(User.Role.valueOf(req.getRole()));
        User saved = userRepository.save(user);

        if ("customer".equals(req.getRole())) {
            Customer customer = new Customer();
            customer.setUser(saved);
            customer.setPhone(req.getPhone());
            customer.setAddress(req.getAddress());
            customerRepository.save(customer);
        } else if ("technician".equals(req.getRole())) {
            Technician tech = new Technician();
            tech.setUser(saved);
            tech.setPhone(req.getPhone());
            tech.setSpecialization(req.getSpecialization());
            technicianRepository.save(tech);
        }

        String token = jwtUtil.generateToken(saved.getEmail(), saved.getRole().name());
        return new AuthResponse(token, saved.getName(), saved.getEmail(),
                saved.getRole().name(), saved.getId());
    }
}