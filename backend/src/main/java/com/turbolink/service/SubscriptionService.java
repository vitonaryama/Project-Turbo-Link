package com.turbolink.service;

import com.turbolink.entity.Bill;
import com.turbolink.entity.Customer;
import com.turbolink.entity.Subscription;
import com.turbolink.repository.BillRepository;
import com.turbolink.repository.CustomerRepository;
import com.turbolink.repository.InstallationRepository;
import com.turbolink.repository.NotificationRepository;
import com.turbolink.repository.PackageRepository;
import com.turbolink.repository.PaymentRepository;
import com.turbolink.repository.SubscriptionRepository;
import com.turbolink.repository.TicketRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.List;

@Service
public class SubscriptionService {

    private final SubscriptionRepository subscriptionRepository;
    private final CustomerRepository customerRepository;
    private final PackageRepository packageRepository;
    private final BillRepository billRepository;
    private final NotificationService notificationService;
    private final TicketRepository ticketRepository;
    private final InstallationRepository installationRepository;
    private final NotificationRepository notificationRepository;
    private final PaymentRepository paymentRepository;

    public SubscriptionService(SubscriptionRepository subscriptionRepository,
                               CustomerRepository customerRepository,
                               PackageRepository packageRepository,
                               BillRepository billRepository,
                               NotificationService notificationService,
                               TicketRepository ticketRepository,
                               InstallationRepository installationRepository,
                               NotificationRepository notificationRepository,
                               PaymentRepository paymentRepository) {
        this.subscriptionRepository = subscriptionRepository;
        this.customerRepository = customerRepository;
        this.packageRepository = packageRepository;
        this.billRepository = billRepository;
        this.notificationService = notificationService;
        this.ticketRepository = ticketRepository;
        this.installationRepository = installationRepository;
        this.notificationRepository = notificationRepository;
        this.paymentRepository = paymentRepository;
    }

    public List<Subscription> getAll() { return subscriptionRepository.findAll(); }

    public List<Subscription> getByCustomer(Long customerId) {
        return subscriptionRepository.findByCustomerId(customerId);
    }

    @Transactional
    public Subscription subscribe(Long customerId, Long packageId) {
        Customer customer = customerRepository.findById(customerId).orElseThrow();
        com.turbolink.entity.Package pkg = packageRepository.findById(packageId).orElseThrow();

        Subscription sub = new Subscription();
        sub.setCustomer(customer);
        sub.setPackageEntity(pkg);
        sub.setStartDate(LocalDate.now());
        // Status awal 'pending' — akan aktif setelah tagihan lunas
        sub.setStatus(Subscription.Status.pending);
        Subscription saved = subscriptionRepository.save(sub);

        Bill bill = new Bill();
        bill.setSubscription(saved);
        bill.setAmount(pkg.getPrice());
        bill.setDueDate(LocalDate.now().plusDays(30));
        billRepository.save(bill);

        notificationService.createNotificationForAdmins("Langganan Baru", "Customer mendaftar paket baru");
        notificationService.createNotificationForUser(customer.getUser(), "Langganan Berhasil", "Paket berhasil didaftarkan");
        notificationService.createNotificationForUser(customer.getUser(), "Tagihan Baru", "Tagihan baru telah dibuat");
        return saved;
    }

    public Subscription updateStatus(Long id, String status) {
        Subscription sub = subscriptionRepository.findById(id).orElseThrow();
        sub.setStatus(Subscription.Status.valueOf(status));
        Subscription saved = subscriptionRepository.save(sub);
        notificationService.createNotificationForUser(sub.getCustomer().getUser(), "Status Langganan", "Status langganan ID " + id + " diperbarui menjadi " + status);
        return saved;
    }

    @Transactional
    public Subscription cancelSubscription(Long subscriptionId) {
        Subscription sub = subscriptionRepository.findById(subscriptionId)
                .orElseThrow(() -> new RuntimeException("Langganan tidak ditemukan"));

        // Cancel semua bill yang masih unpaid
        List<Bill> bills = billRepository.findBySubscriptionId(subscriptionId);
        for (Bill bill : bills) {
            if (bill.getStatus() == Bill.Status.unpaid) {
                bill.setStatus(Bill.Status.cancelled);
                billRepository.save(bill);
            }
        }

        // Cancel subscription
        sub.setStatus(Subscription.Status.cancelled);
        Subscription saved = subscriptionRepository.save(sub);
        notificationService.createNotificationForUser(sub.getCustomer().getUser(), "Langganan Dibatalkan", "Langganan berhasil dibatalkan");
        return saved;
    }

    @Transactional
    public void terminateSubscription(Long subscriptionId) {
        Subscription sub = subscriptionRepository.findById(subscriptionId)
                .orElseThrow(() -> new RuntimeException("Langganan tidak ditemukan"));

        if (sub.getStatus() == Subscription.Status.cancelled) {
            throw new RuntimeException("Langganan sudah dibatalkan. Gunakan hapus permanen.");
        }

        Customer customer = sub.getCustomer();
        String customerName = customer.getUser().getName();

        String adminName = "Admin";
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated()) {
            adminName = auth.getName();
        }

        removeSubscriptionAndRelatedData(sub);

        notificationService.createNotificationForAdmins(
                "Langganan Diputus",
                "ADMIN [" + adminName + "] memutus langganan customer [" + customerName + "] secara permanen"
        );
    }

    @Transactional
    public void deleteSubscription(Long subscriptionId) {
        Subscription sub = subscriptionRepository.findById(subscriptionId)
                .orElseThrow(() -> new RuntimeException("Langganan tidak ditemukan"));

        if (sub.getStatus() != Subscription.Status.cancelled) {
            throw new RuntimeException("Subscription harus dibatalkan terlebih dahulu");
        }

        removeSubscriptionAndRelatedData(sub);
    }

    private void removeSubscriptionAndRelatedData(Subscription sub) {
        Long subscriptionId = sub.getId();
        Long customerUserId = sub.getCustomer().getUser().getId();

        List<Bill> bills = billRepository.findBySubscriptionId(subscriptionId);
        for (Bill bill : bills) {
            paymentRepository.deleteByBillId(bill.getId());
        }
        billRepository.deleteBySubscriptionId(subscriptionId);
        ticketRepository.deleteBySubscriptionId(subscriptionId);
        installationRepository.deleteBySubscriptionId(subscriptionId);
        notificationRepository.deleteByUserId(customerUserId);
        subscriptionRepository.deleteById(subscriptionId);
    }
}