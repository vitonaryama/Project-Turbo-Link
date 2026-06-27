package com.turbolink.service;

import com.turbolink.entity.Bill;
import com.turbolink.entity.Payment;
import com.turbolink.entity.Subscription;
import com.turbolink.repository.BillRepository;
import com.turbolink.repository.PaymentRepository;
import com.turbolink.repository.SubscriptionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final BillRepository billRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final NotificationService notificationService;

    public PaymentService(PaymentRepository paymentRepository,
                          BillRepository billRepository,
                          SubscriptionRepository subscriptionRepository,
                          NotificationService notificationService) {
        this.paymentRepository = paymentRepository;
        this.billRepository = billRepository;
        this.subscriptionRepository = subscriptionRepository;
        this.notificationService = notificationService;
    }

    public List<Payment> getAll() { return paymentRepository.findAll(); }

    @Transactional
    public Payment pay(Long billId, String paymentMethod) {
        Bill bill = billRepository.findById(billId)
                .orElseThrow(() -> new RuntimeException("Tagihan tidak ditemukan"));

        Payment payment = new Payment();
        payment.setBill(bill);
        payment.setAmount(bill.getAmount());
        payment.setPaymentMethod(paymentMethod);
        payment.setPaymentDate(LocalDateTime.now());
        payment.setStatus(Payment.Status.success);
        Payment saved = paymentRepository.save(payment);

        bill.setStatus(Bill.Status.paid);
        billRepository.save(bill);

        // Aktifkan subscription setelah tagihan pertama lunas
        Subscription sub = bill.getSubscription();
        if (sub != null && sub.getStatus() == Subscription.Status.pending) {
            sub.setStatus(Subscription.Status.active);
            subscriptionRepository.save(sub);
        }

        notificationService.createNotificationForAdmins("Pembayaran Masuk", "Pembayaran tagihan #" + bill.getId() + " berhasil");
        notificationService.createNotificationForUser(bill.getSubscription().getCustomer().getUser(), "Pembayaran Berhasil", "Pembayaran berhasil dikonfirmasi");
        return saved;
    }
}