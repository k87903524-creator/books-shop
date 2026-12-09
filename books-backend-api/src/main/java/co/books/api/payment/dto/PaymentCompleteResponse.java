package co.books.api.payment.dto;

import co.books.api.payment.entity.PaymentEntity;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class PaymentCompleteResponse {
    private String status;
    private String paymentId;
    private String message;

    public static PaymentCompleteResponse from(PaymentEntity payment) {
        String msg = switch (payment.getStatus()) {
            case paid                   -> "결제가 완료되었습니다.";
            case failed                 -> "결제에 실패하였습니다.";
            case virtual_account_issued -> "가상계좌가 발급되었습니다.";
        };
        return new PaymentCompleteResponse(
                payment.getStatus().name().toUpperCase(),
                payment.getPaymentId(),
                msg
        );
    }
}
