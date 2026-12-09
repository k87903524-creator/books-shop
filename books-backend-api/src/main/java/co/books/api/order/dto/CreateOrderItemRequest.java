package co.books.api.order.dto;

import lombok.Getter;

@Getter
public class CreateOrderItemRequest {
    private String bookId;
    private int quantity;
    private int priceAtPurchase;
}
