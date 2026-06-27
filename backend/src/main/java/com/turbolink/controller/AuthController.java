package com.turbolink.controller;

import com.turbolink.dto.request.AuthRequest;
import com.turbolink.dto.response.ApiResponse;
import com.turbolink.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final PasswordEncoder passwordEncoder;

    public AuthController(AuthService authService, PasswordEncoder passwordEncoder) {
        this.authService = authService;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody AuthRequest.Login req) {
        var result = authService.login(req);
        return ResponseEntity.ok(ApiResponse.ok("Login berhasil", result));
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody AuthRequest.Register req) {
        var result = authService.register(req);
        return ResponseEntity.ok(ApiResponse.ok("Registrasi berhasil", result));
    }

    @GetMapping("/hash")
    public ResponseEntity<?> hash(@RequestParam String raw) {
        return ResponseEntity.ok(ApiResponse.ok("OK", passwordEncoder.encode(raw)));
    }
}