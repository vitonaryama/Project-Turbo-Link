package com.turbolink.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.time.LocalDate;

@Data
public class TicketRequest {
    @NotBlank private String title;
    @NotBlank private String description;
    private String priority = "LOW";
}

class SubscriptionRequest {
    @NotNull public Long customerId;
    @NotNull public Long packageId;
    public LocalDate startDate;
}

class InstallationRequest {
    @NotNull public Long customerId;
    @NotNull public Long technicianId;
    public LocalDate scheduledDate;
    public String notes;
}

class PaymentRequest {
    @NotNull public Long billId;
    @NotBlank public String paymentMethod;
}

class AssignTechnicianRequest {
    @NotNull public Long technicianId;
}
