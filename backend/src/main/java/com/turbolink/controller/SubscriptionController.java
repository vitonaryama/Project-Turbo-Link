package com.turbolink.controller;

import com.turbolink.dto.response.ApiResponse;
import com.turbolink.service.SubscriptionService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/subscriptions")
public class SubscriptionController {
    private final SubscriptionService subscriptionService;

    public SubscriptionController(SubscriptionService subscriptionService) {
        this.subscriptionService = subscriptionService;
    }

    @GetMapping
    public ResponseEntity<?> getAll() {
        return ResponseEntity.ok(ApiResponse.ok("OK", subscriptionService.getAll()));
    }

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<?> getByCustomer(@PathVariable Long customerId) {
        return ResponseEntity.ok(ApiResponse.ok("OK", subscriptionService.getByCustomer(customerId)));
    }

    @PostMapping
    public ResponseEntity<?> subscribe(@RequestBody Map<String, Long> body) {
        return ResponseEntity.ok(ApiResponse.ok("Berlangganan berhasil",
                subscriptionService.subscribe(body.get("customerId"), body.get("packageId"))));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(ApiResponse.ok("Status diupdate",
                subscriptionService.updateStatus(id, body.get("status"))));
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<?> cancel(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Langganan dibatalkan",
                subscriptionService.cancelSubscription(id)));
    }

    @DeleteMapping("/{id}/terminate")
    public ResponseEntity<?> terminate(@PathVariable Long id) {
        subscriptionService.terminateSubscription(id);
        return ResponseEntity.ok(ApiResponse.ok(
                "Langganan berhasil diputus dan semua data terkait telah dihapus", null));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        subscriptionService.deleteSubscription(id);
        return ResponseEntity.ok(ApiResponse.ok("Subscription berhasil dihapus permanen", null));
    }
}
