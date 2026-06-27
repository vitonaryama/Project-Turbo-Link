package com.turbolink.controller;

import com.turbolink.dto.response.ApiResponse;
import com.turbolink.service.PaymentService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {
    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @GetMapping
    public ResponseEntity<?> getAll() {
        return ResponseEntity.ok(ApiResponse.ok("OK", paymentService.getAll()));
    }

    @PostMapping
    public ResponseEntity<?> pay(@RequestBody Map<String, Object> body) {
        Long billId = Long.parseLong(body.get("billId").toString());
        String method = body.get("paymentMethod").toString();
        return ResponseEntity.ok(ApiResponse.ok("Pembayaran berhasil", paymentService.pay(billId, method)));
    }
}
