package com.turbolink.service;

import com.turbolink.entity.Customer;
import com.turbolink.repository.CustomerRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class CustomerService {

    private final CustomerRepository customerRepository;

    public CustomerService(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
    }

    public List<Customer> getAll() { return customerRepository.findAll(); }

    public Customer getById(Long id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Pelanggan tidak ditemukan"));
    }

    public Customer getByUserId(Long userId) {
        return customerRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Pelanggan tidak ditemukan"));
    }

    public Customer update(Long id, Customer req) {
        Customer c = getById(id);
        if (req.getPhone() != null) c.setPhone(req.getPhone());
        if (req.getAddress() != null) c.setAddress(req.getAddress());
        if (req.getStatus() != null) c.setStatus(req.getStatus());
        return customerRepository.save(c);
    }

    public void delete(Long id) { customerRepository.deleteById(id); }
}