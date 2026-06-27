package com.turbolink.controller;

import com.turbolink.dto.response.ApiResponse;
import com.turbolink.service.InstallationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.Map;

@RestController
@RequestMapping("/api/installations")
public class InstallationController {
    private final InstallationService installationService;

    public InstallationController(InstallationService installationService) {
        this.installationService = installationService;
    }

    @GetMapping
    public ResponseEntity<?> getAll() {
        return ResponseEntity.ok(ApiResponse.ok("OK", installationService.getAll()));
    }

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<?> getByCustomer(@PathVariable Long customerId) {
        return ResponseEntity.ok(ApiResponse.ok("OK", installationService.getByCustomer(customerId)));
    }

    @GetMapping("/technician/{techId}")
    public ResponseEntity<?> getByTechnician(@PathVariable Long techId) {
        return ResponseEntity.ok(ApiResponse.ok("OK", installationService.getByTechnician(techId)));
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody Map<String, Object> body) {
        Long customerId = Long.parseLong(body.get("customerId").toString());
        Long technicianId = Long.parseLong(body.get("technicianId").toString());
        LocalDate scheduledDate = LocalDate.parse(body.get("scheduledDate").toString());
        String notes = body.getOrDefault("notes", "").toString();
        return ResponseEntity.ok(ApiResponse.ok("Instalasi dijadwalkan",
                installationService.create(customerId, technicianId, scheduledDate, notes)));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(ApiResponse.ok("Status diupdate",
                installationService.updateStatus(id, body.get("status"))));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        installationService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok("Instalasi dihapus", null));
    }
}
