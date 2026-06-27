package com.turbolink.repository;
import com.turbolink.entity.Bill;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.util.List;
public interface BillRepository extends JpaRepository<Bill, Long> {
    List<Bill> findBySubscriptionId(Long subscriptionId);
    List<Bill> findByStatus(Bill.Status status);
    @Query("SELECT SUM(b.amount) FROM Bill b WHERE b.status = 'paid'")
    BigDecimal sumPaidAmount();
    @Modifying
    @Query("DELETE FROM Bill b WHERE b.subscription.id = :subscriptionId")
    void deleteBySubscriptionId(@Param("subscriptionId") Long subscriptionId);
}

