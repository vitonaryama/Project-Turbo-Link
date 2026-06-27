package com.turbolink.repository;
import com.turbolink.entity.Installation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
public interface InstallationRepository extends JpaRepository<Installation, Long> {
    List<Installation> findByCustomerId(Long customerId);
    List<Installation> findByTechnicianId(Long technicianId);
    List<Installation> findByStatus(Installation.Status status);
    @Modifying
    @Query("DELETE FROM Installation i WHERE i.customer.id = :customerId")
    void deleteByCustomerId(@Param("customerId") Long customerId);
    @Modifying
    @Query(value = "DE LETE i FROM installations i INNER JOIN subscriptions s ON i.customer_id = s.customer_id WHERE s.id = :subscriptionId", nativeQuery = true)
    void deleteBySubscriptionId(@Param("subscriptionId") Long subscriptionId);
}

