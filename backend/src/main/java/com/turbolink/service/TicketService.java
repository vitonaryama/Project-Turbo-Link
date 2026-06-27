package com.turbolink.service;

import com.turbolink.entity.Customer;
import com.turbolink.entity.Technician;
import com.turbolink.entity.Ticket;
import com.turbolink.repository.CustomerRepository;
import com.turbolink.repository.TechnicianRepository;
import com.turbolink.repository.TicketRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class TicketService {

    private final TicketRepository ticketRepository;
    private final CustomerRepository customerRepository;
    private final TechnicianRepository technicianRepository;
    private final NotificationService notificationService;

    public TicketService(TicketRepository ticketRepository,
                         CustomerRepository customerRepository,
                         TechnicianRepository technicianRepository,
                         NotificationService notificationService) {
        this.ticketRepository = ticketRepository;
        this.customerRepository = customerRepository;
        this.technicianRepository = technicianRepository;
        this.notificationService = notificationService;
    }

    public List<Ticket> getAll() { return ticketRepository.findAll(); }
    public List<Ticket> getByCustomer(Long customerId) { return ticketRepository.findByCustomerId(customerId); }
    public List<Ticket> getByTechnician(Long techId) { return ticketRepository.findByTechnicianId(techId); }

    public Ticket getById(Long id) {
        return ticketRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Tiket tidak ditemukan"));
    }

    public Ticket create(Long customerId, String title, String description, String priority) {
        Customer customer = customerRepository.findById(customerId).orElseThrow();
        Ticket ticket = new Ticket();
        ticket.setCustomer(customer);
        ticket.setTitle(title);
        ticket.setDescription(description);
        ticket.setPriority(Ticket.Priority.valueOf(priority));
        Ticket saved = ticketRepository.save(ticket);
        notificationService.createNotificationForAdmins("Tiket Baru", "Pelanggan membuat tiket baru: " + ticket.getTitle());
        return saved;
    }

    public Ticket assign(Long ticketId, Long technicianId) {
        Ticket ticket = getById(ticketId);
        Technician tech = technicianRepository.findById(technicianId).orElseThrow();
        boolean isReassigned = ticket.getTechnician() != null && !ticket.getTechnician().getId().equals(technicianId);
        
        ticket.setTechnician(tech);
        ticket.setStatus(Ticket.Status.ASSIGNED);
        Ticket saved = ticketRepository.save(ticket);
        
        notificationService.createNotificationForUser(ticket.getCustomer().getUser(), "Teknisi Ditugaskan", "Teknisi telah ditugaskan untuk tiket Anda");
        
        if (isReassigned) {
            notificationService.createNotificationForUser(tech.getUser(), "Tiket Dipindahkan", "Anda mendapat pengalihan tiket baru");
        } else {
            notificationService.createNotificationForUser(tech.getUser(), "Tiket Baru Ditugaskan", "Anda mendapat tugas baru: " + ticket.getTitle());
        }
        
        if (ticket.getPriority() == Ticket.Priority.HIGH) {
            notificationService.createNotificationForUser(tech.getUser(), "Tiket Prioritas Tinggi", "Segera tangani tiket prioritas tinggi");
        }
        
        return saved;
    }

    public Ticket updateStatus(Long id, String status) {
        Ticket ticket = getById(id);
        ticket.setStatus(Ticket.Status.valueOf(status));
        Ticket saved = ticketRepository.save(ticket);
        if ("RESOLVED".equalsIgnoreCase(status)) {
            notificationService.createNotificationForUser(ticket.getCustomer().getUser(), "Tiket Selesai", "Tiket Anda telah diselesaikan");
        }
        return saved;
    }

    public void delete(Long id) { ticketRepository.deleteById(id); }
}