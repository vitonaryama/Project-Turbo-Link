package com.turbolink.repository;
import com.turbolink.entity.Subscription;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface SubscriptionRepository extends JpaRepository<Subscription, Long> {
    List<Subscription> findByCustomerId(Long customerId);
    List<Subscription> findByStatus(Subscription.Status status);
    long countByStatus(Subscription.Status status);
}
