package com.turbolink.service;

import com.turbolink.dto.request.PackageRequest;
import com.turbolink.entity.Package;
import com.turbolink.repository.PackageRepository;
import com.turbolink.service.NotificationService;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class PackageService {

    private final PackageRepository packageRepository;
    private final NotificationService notificationService;

    public PackageService(PackageRepository packageRepository, NotificationService notificationService) {
        this.packageRepository = packageRepository;
        this.notificationService = notificationService;
    }

    public List<Package> getAll() { return packageRepository.findAll(); }

    public List<Package> getActive() { return packageRepository.findByStatus(Package.Status.active); }

    public Package getById(Long id) {
        return packageRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Paket tidak ditemukan"));
    }

    public Package create(PackageRequest req) {
        Package pkg = new Package();
        pkg.setName(req.getName());
        pkg.setSpeed(req.getSpeed());
        pkg.setPrice(req.getPrice());
        pkg.setDescription(req.getDescription());
        if (req.getStatus() != null) pkg.setStatus(Package.Status.valueOf(req.getStatus()));
        Package saved = packageRepository.save(pkg);
        notificationService.createNotification("Paket Baru", "Paket " + pkg.getName() + " berhasil dibuat.");
        return saved;
    }

    public Package update(Long id, PackageRequest req) {
        Package pkg = getById(id);
        pkg.setName(req.getName());
        pkg.setSpeed(req.getSpeed());
        pkg.setPrice(req.getPrice());
        pkg.setDescription(req.getDescription());
        if (req.getStatus() != null) pkg.setStatus(Package.Status.valueOf(req.getStatus()));
        Package saved = packageRepository.save(pkg);
        notificationService.createNotification("Update Paket", "Paket " + pkg.getName() + " berhasil diperbarui.");
        return saved;
    }

    public void delete(Long id) { packageRepository.deleteById(id); }
}