package com.turbolink.controller;

import com.turbolink.dto.response.ApiResponse;
import com.turbolink.entity.Technician;
import com.turbolink.service.TechnicianService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/technicians")
public class TechnicianController {
    private final TechnicianService technicianService;

    public TechnicianController(TechnicianService technicianService) {
        this.technicianService = technicianService;
    }

    @GetMapping
    public ResponseEntity<?> getAll() {
        return ResponseEntity.ok(ApiResponse.ok("OK", technicianService.getAll()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("OK", technicianService.getById(id)));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(ApiResponse.ok("OK", technicianService.getByUserId(userId)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody Technician req) {
        return ResponseEntity.ok(ApiResponse.ok("Data diupdate", technicianService.update(id, req)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        technicianService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok("Teknisi dihapus", null));
    }
}
