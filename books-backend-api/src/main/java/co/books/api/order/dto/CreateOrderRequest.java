package co.books.api.order.dto;

import lombok.Getter;

import java.util.List;

@Getter
public class CreateOrderRequest {
    private String receiver;
    private String phone;
    private String shippingAddress;
    private String shippingDetailAddress;
    private int usedPoints;
    private List<CreateOrderItemRequest> items;
}
