package com.turbolink.repository;
import com.turbolink.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
public interface PaymentRepository extends JpaRepository<Payment, Long> {
    List<Payment> findByBillId(Long billId);
    List<Payment> findByStatus(Payment.Status status);
    @Modifying
    @Query("DELETE FROM Payment p WHERE p.bill.id = :billId")
    void deleteByBillId(@Param("billId") Long billId);
}
