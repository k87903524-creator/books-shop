package co.books.api.payment.dto;

import lombok.Getter;

@Getter
public class PaymentCompleteRequest {
    private String paymentId;
    private String orderId;
}
