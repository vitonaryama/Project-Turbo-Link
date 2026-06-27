package com.turbolink.repository;
import com.turbolink.entity.Package;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface PackageRepository extends JpaRepository<Package, Long> {
    List<Package> findByStatus(Package.Status status);
}
