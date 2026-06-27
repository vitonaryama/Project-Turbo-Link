package com.turbolink.repository;
import com.turbolink.entity.Ticket;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
public interface TicketRepository extends JpaRepository<Ticket, Long> {
    List<Ticket> findByCustomerId(Long customerId);
    List<Ticket> findByTechnicianId(Long technicianId);
    List<Ticket> findByStatus(Ticket.Status status);
    List<Ticket> findByPriority(Ticket.Priority priority);
    long countByStatus(Ticket.Status status);
    @Modifying
    @Query("DELETE FROM Ticket t WHERE t.customer.id = :customerId AND t.status IN ('OPEN', 'ASSIGNED')")
    void deleteOpenTicketsByCustomerId(@Param("customerId") Long customerId);
    @Modifying
    @Query(value = "DELETE t FROM tickets t INNER JOIN subscriptions s ON t.customer_id = s.customer_id WHERE s.id = :subscriptionId", nativeQuery = true)
    void deleteBySubscriptionId(@Param("subscriptionId") Long subscriptionId);
}

