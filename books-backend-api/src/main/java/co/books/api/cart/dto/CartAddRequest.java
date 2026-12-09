package co.books.api.cart.dto;

import lombok.Getter;

@Getter
public class CartAddRequest {
    private String bookId;
    private int quantity;
}
