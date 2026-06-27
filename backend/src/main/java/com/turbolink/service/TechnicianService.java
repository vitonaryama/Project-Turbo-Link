package com.turbolink.service;

import com.turbolink.entity.Technician;
import com.turbolink.repository.TechnicianRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class TechnicianService {

    private final TechnicianRepository technicianRepository;

    public TechnicianService(TechnicianRepository technicianRepository) {
        this.technicianRepository = technicianRepository;
    }

    public List<Technician> getAll() { return technicianRepository.findAll(); }

    public Technician getById(Long id) {
        return technicianRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Teknisi tidak ditemukan"));
    }

    public Technician getByUserId(Long userId) {
        return technicianRepository.findByUserId(userId).orElseThrow();
    }

    public Technician update(Long id, Technician req) {
        Technician tech = getById(id);
        if (req.getPhone() != null) tech.setPhone(req.getPhone());
        if (req.getSpecialization() != null) tech.setSpecialization(req.getSpecialization());
        return technicianRepository.save(tech);
    }

    public void delete(Long id) { technicianRepository.deleteById(id); }
}