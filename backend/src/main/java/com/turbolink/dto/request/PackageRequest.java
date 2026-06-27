package com.turbolink.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public class PackageRequest {
    @NotBlank private String name;
    @NotBlank private String speed;
    @NotNull  private BigDecimal price;
    private String description;
    private String status;

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getSpeed() { return speed; }
    public void setSpeed(String speed) { this.speed = speed; }
    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}