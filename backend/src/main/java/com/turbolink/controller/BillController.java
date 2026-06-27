package com.turbolink.controller;

import com.turbolink.dto.response.ApiResponse;
import com.turbolink.service.BillService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/bills")
public class BillController {
    private final BillService billService;

    public BillController(BillService billService) {
        this.billService = billService;
    }

    @GetMapping
    public ResponseEntity<?> getAll() {
        return ResponseEntity.ok(ApiResponse.ok("OK", billService.getAll()));
    }

    @GetMapping("/subscription/{subId}")
    public ResponseEntity<?> getBySubscription(@PathVariable Long subId) {
        return ResponseEntity.ok(ApiResponse.ok("OK", billService.getBySubscription(subId)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("OK", billService.getById(id)));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(ApiResponse.ok("Status diupdate",
                billService.updateStatus(id, body.get("status"))));
    }
}
