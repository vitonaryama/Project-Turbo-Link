package com.turbolink.controller;

import com.turbolink.dto.response.ApiResponse;
import com.turbolink.service.TicketService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/tickets")
public class TicketController {
    private final TicketService ticketService;

    public TicketController(TicketService ticketService) {
        this.ticketService = ticketService;
    }

    @GetMapping
    public ResponseEntity<?> getAll() {
        return ResponseEntity.ok(ApiResponse.ok("OK", ticketService.getAll()));
    }

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<?> getByCustomer(@PathVariable Long customerId) {
        return ResponseEntity.ok(ApiResponse.ok("OK", ticketService.getByCustomer(customerId)));
    }

    @GetMapping("/technician/{techId}")
    public ResponseEntity<?> getByTechnician(@PathVariable Long techId) {
        return ResponseEntity.ok(ApiResponse.ok("OK", ticketService.getByTechnician(techId)));
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody Map<String, Object> body) {
        Long customerId = Long.parseLong(body.get("customerId").toString());
        String title = body.get("title").toString();
        String description = body.get("description").toString();
        String priority = body.getOrDefault("priority", "LOW").toString();
        return ResponseEntity
                .ok(ApiResponse.ok("Tiket dibuat", ticketService.create(customerId, title, description, priority)));
    }

    @PatchMapping("/{id}/assign")
    public ResponseEntity<?> assign(@PathVariable Long id, @RequestBody Map<String, Long> body) {
        return ResponseEntity
                .ok(ApiResponse.ok("Teknisi ditugaskan", ticketService.assign(id, body.get("technicianId"))));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(ApiResponse.ok("Status diupdate", ticketService.updateStatus(id, body.get("status"))));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        ticketService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok("Tiket dihapus", null));
    }
}
