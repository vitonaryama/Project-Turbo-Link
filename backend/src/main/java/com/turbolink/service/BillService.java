package com.turbolink.service;

import com.turbolink.entity.Bill;
import com.turbolink.repository.BillRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class BillService {

    private final BillRepository billRepository;

    public BillService(BillRepository billRepository) {
        this.billRepository = billRepository;
    }

    public List<Bill> getAll() { return billRepository.findAll(); }

    public List<Bill> getBySubscription(Long subId) {
        return billRepository.findBySubscriptionId(subId);
    }

    public Bill getById(Long id) {
        return billRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Tagihan tidak ditemukan"));
    }

    public Bill updateStatus(Long id, String status) {
        Bill bill = getById(id);
        bill.setStatus(Bill.Status.valueOf(status));
        return billRepository.save(bill);
    }
}