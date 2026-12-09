package co.books.api.payment.service;

import co.books.api.common.exception.NotFoundException;
import co.books.api.order.entity.OrderEntity;
import co.books.api.order.entity.OrderStatus;
import co.books.api.order.repo.OrderRepository;
import co.books.api.payment.client.PortOneApiClient;
import co.books.api.payment.dto.PaymentCompleteRequest;
import co.books.api.payment.dto.PaymentCompleteResponse;
import co.books.api.payment.dto.PortOnePaymentResponse;
import co.books.api.payment.entity.PaymentEntity;
import co.books.api.payment.repo.PaymentRepository;
import co.books.api.user.entity.UserEntity;
import co.books.api.user.repo.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final PortOneApiClient portOneApiClient;
    private final ObjectMapper objectMapper;

    @Transactional
    public PaymentCompleteResponse complete(PaymentCompleteRequest req, String userId) {
        // 1. paymentId == orderId 검증
        if (!req.getPaymentId().equals(req.getOrderId())) {
            throw new IllegalArgumentException("paymentId와 orderId 불일치");
        }

        // 2. 멱등성 — 이미 처리된 결제면 기존 결과 반환
        Optional<PaymentEntity> exists = paymentRepository.findById(req.getPaymentId());
        if (exists.isPresent()) {
            return PaymentCompleteResponse.from(exists.get());
        }

        // 3. 주문 조회 + 본인 확인
        OrderEntity order = orderRepository.findById(req.getOrderId())
                .orElseThrow(() -> new NotFoundException("주문을 찾을 수 없습니다."));
        if (!order.getUserId().equals(userId)) {
            throw new AccessDeniedException("본인의 주문이 아닙니다.");
        }

        // 4. 포트원 API 조회
        PortOnePaymentResponse pg = portOneApiClient.getPayment(req.getPaymentId());

        // 5. 금액 검증 (위변조 방지)
        if (pg.getAmount() == null || pg.getAmount().getTotal() != order.getTotalAmount()) {
            throw new IllegalStateException("결제 금액이 주문 금액과 일치하지 않습니다.");
        }

        // 6. payments INSERT
        PaymentEntity payment = PaymentEntity.from(req.getPaymentId(), order, pg, objectMapper);
        paymentRepository.save(payment);

        // 7. orders.status 갱신
        order.updateStatus(mapToOrderStatus(pg.getStatus()));

        // 8. FAILED 시 포인트 환불
        if ("FAILED".equals(pg.getStatus()) && order.getUsedPoints() > 0) {
            UserEntity user = userRepository.findById(userId)
                    .orElseThrow(() -> new NotFoundException("사용자를 찾을 수 없습니다."));
            user.setPoints(user.getPoints() + order.getUsedPoints());
            user.setUpdatedAt(OffsetDateTime.now());
            userRepository.save(user);
        }

        return PaymentCompleteResponse.from(payment);
    }

    private OrderStatus mapToOrderStatus(String status) {
        if (status == null) return OrderStatus.pending;
        return switch (status) {
            case "PAID"                   -> OrderStatus.paid;
            case "FAILED"                 -> OrderStatus.failed;
            case "VIRTUAL_ACCOUNT_ISSUED" -> OrderStatus.pending;
            default                       -> OrderStatus.pending;
        };
    }
}
