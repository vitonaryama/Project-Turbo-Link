package com.turbolink.service;

import com.turbolink.entity.Customer;
import com.turbolink.entity.Installation;
import com.turbolink.entity.Technician;
import com.turbolink.repository.CustomerRepository;
import com.turbolink.repository.InstallationRepository;
import com.turbolink.repository.TechnicianRepository;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.List;

@Service
public class InstallationService {

    private final InstallationRepository installationRepository;
    private final CustomerRepository customerRepository;
    private final TechnicianRepository technicianRepository;
    private final NotificationService notificationService;

    public InstallationService(InstallationRepository installationRepository,
                               CustomerRepository customerRepository,
                               TechnicianRepository technicianRepository,
                               NotificationService notificationService) {
        this.installationRepository = installationRepository;
        this.customerRepository = customerRepository;
        this.technicianRepository = technicianRepository;
        this.notificationService = notificationService;
    }

    public List<Installation> getAll() { return installationRepository.findAll(); }

    public List<Installation> getByCustomer(Long customerId) {
        return installationRepository.findByCustomerId(customerId);
    }

    public List<Installation> getByTechnician(Long techId) {
        return installationRepository.findByTechnicianId(techId);
    }

    public Installation create(Long customerId, Long technicianId, LocalDate scheduledDate, String notes) {
        Customer customer = customerRepository.findById(customerId).orElseThrow();
        Technician tech = technicianRepository.findById(technicianId).orElseThrow();

        Installation installation = new Installation();
        installation.setCustomer(customer);
        installation.setTechnician(tech);
        installation.setScheduledDate(scheduledDate);
        installation.setNotes(notes);
        Installation saved = installationRepository.save(installation);
        notificationService.createNotificationForUser(customer.getUser(), "Jadwal Instalasi", "Instalasi telah dijadwalkan");
        notificationService.createNotificationForUser(tech.getUser(), "Jadwal Instalasi Baru", "Anda mendapat jadwal instalasi baru");
        return saved;
    }

    public Installation updateStatus(Long id, String status) {
        Installation inst = installationRepository.findById(id).orElseThrow();
        inst.setStatus(Installation.Status.valueOf(status));
        Installation saved = installationRepository.save(inst);
        if ("completed".equalsIgnoreCase(status)) {
            notificationService.createNotificationForAdmins("Instalasi Selesai", "Teknisi menyelesaikan instalasi");
        }
        return saved;
    }

    public void delete(Long id) { installationRepository.deleteById(id); }
}