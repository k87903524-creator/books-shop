package co.books.api.order.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class CreateOrderResponse {
    private String orderId;
    private int totalAmount;
    private String orderName;
}
