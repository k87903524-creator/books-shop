package co.books.api.payment.entity;

import co.books.api.order.entity.OrderEntity;
import co.books.api.payment.dto.PortOnePaymentResponse;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.OffsetDateTime;

@Entity
@Table(name = "payments")
@Getter
@Setter
public class PaymentEntity {

    @Id
    @Column(name = "payment_id", length = 100)
    private String paymentId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id", nullable = false)
    private OrderEntity order;

    @Column(name = "user_id", nullable = false, length = 100)
    private String userId;

    @Column(name = "tx_id", length = 100)
    private String txId;

    @Column(name = "channel_key", nullable = false, length = 100)
    private String channelKey;

    @Column(name = "pg_provider", length = 50)
    private String pgProvider;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", columnDefinition = "payment_status", nullable = false)
    private PaymentStatus status;

    @Enumerated(EnumType.STRING)
    @Column(name = "pay_method", columnDefinition = "pay_method")
    private PayMethod payMethod;

    @Column(name = "total_amount", nullable = false)
    private int totalAmount;

    @Column(name = "currency", nullable = false, length = 10)
    private String currency;

    @Column(name = "order_name", nullable = false, length = 200)
    private String orderName;

    @Column(name = "fail_reason", columnDefinition = "TEXT")
    private String failReason;

    @Column(name = "fail_code", length = 50)
    private String failCode;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "raw_response", columnDefinition = "jsonb")
    private String rawResponse;

    @Column(name = "paid_at")
    private OffsetDateTime paidAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt;

    public static PaymentEntity from(String paymentId, OrderEntity order, PortOnePaymentResponse pg, ObjectMapper objectMapper) {
        PaymentEntity p = new PaymentEntity();
        p.setPaymentId(paymentId);
        p.setOrder(order);
        p.setUserId(order.getUserId());
        p.setTxId(pg.getTransactionId());

        PortOnePaymentResponse.Channel ch = pg.getChannel();
        p.setChannelKey(ch != null && ch.getKey() != null ? ch.getKey() : "");
        p.setPgProvider(ch != null ? ch.getPgProvider() : null);

        p.setStatus(mapPaymentStatus(pg.getStatus()));
        p.setPayMethod(mapPayMethod(pg.getMethod()));

        PortOnePaymentResponse.Amount amt = pg.getAmount();
        p.setTotalAmount(amt != null ? amt.getTotal() : 0);
        p.setCurrency(amt != null && amt.getCurrency() != null ? amt.getCurrency() : "KRW");

        p.setOrderName(pg.getOrderName() != null ? pg.getOrderName() : order.getOrderName());

        PortOnePaymentResponse.Failure failure = pg.getFailure();
        if (failure != null) {
            p.setFailReason(failure.getReason());
            p.setFailCode(failure.getPgCode());
        }

        try {
            p.setRawResponse(objectMapper.writeValueAsString(pg));
        } catch (Exception ignored) {
            p.setRawResponse(null);
        }

        p.setPaidAt(pg.getPaidAt());
        OffsetDateTime now = OffsetDateTime.now();
        p.setCreatedAt(now);
        p.setUpdatedAt(now);
        return p;
    }

    private static PaymentStatus mapPaymentStatus(String status) {
        if (status == null) return PaymentStatus.failed;
        return switch (status) {
            case "PAID"                    -> PaymentStatus.paid;
            case "FAILED"                  -> PaymentStatus.failed;
            case "VIRTUAL_ACCOUNT_ISSUED"  -> PaymentStatus.virtual_account_issued;
            default                        -> PaymentStatus.failed;
        };
    }

    private static PayMethod mapPayMethod(PortOnePaymentResponse.Method method) {
        if (method == null || method.getType() == null) return null;
        return switch (method.getType()) {
            case "PaymentMethodCard"           -> PayMethod.card;
            case "PaymentMethodVirtualAccount" -> PayMethod.virtual_account;
            case "PaymentMethodTransfer"       -> PayMethod.transfer;
            case "PaymentMethodMobile"         -> PayMethod.mobile;
            case "PaymentMethodEasyPay"        -> PayMethod.easy_pay;
            default                            -> null;
        };
    }
}
