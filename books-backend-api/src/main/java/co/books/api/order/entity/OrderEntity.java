package co.books.api.order.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.OffsetDateTime;

@Entity
@Table(name = "orders")
@Getter
@Setter
public class OrderEntity {

    @Id
    @Column(name = "order_id", length = 100)
    private String orderId;

    @Column(name = "user_id", nullable = false, length = 100)
    private String userId;

    @Column(name = "receiver", nullable = false, length = 100)
    private String receiver;

    @Column(name = "phone", nullable = false, length = 100)
    private String phone;

    @Column(name = "order_name", nullable = false, length = 200)
    private String orderName;

    @Column(name = "total_amount", nullable = false)
    private int totalAmount;

    @Column(name = "used_points", nullable = false)
    private int usedPoints;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", columnDefinition = "order_status", nullable = false)
    private OrderStatus status;

    @Column(name = "shipping_address", nullable = false, length = 255)
    private String shippingAddress;

    @Column(name = "shipping_detail_address", length = 255)
    private String shippingDetailAddress;

    @Column(name = "ordered_at", nullable = false, updatable = false)
    private OffsetDateTime orderedAt;

    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt;

    public void updateStatus(OrderStatus newStatus) {
        this.status = newStatus;
        this.updatedAt = OffsetDateTime.now();
    }
}
