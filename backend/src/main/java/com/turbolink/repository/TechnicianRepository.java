package com.turbolink.repository;
import com.turbolink.entity.Technician;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
public interface TechnicianRepository extends JpaRepository<Technician, Long> {
    Optional<Technician> findByUserId(Long userId);
}
