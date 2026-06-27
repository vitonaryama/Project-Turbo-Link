package com.turbolink.controller;

import com.turbolink.dto.request.UpdateProfileRequest;
import com.turbolink.dto.response.ApiResponse;
import com.turbolink.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getProfile(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Profile ditemukan", userService.getProfile(id)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateProfile(@PathVariable Long id, @RequestBody UpdateProfileRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Profile berhasil diupdate", userService.updateProfile(id, request)));
    }
}
