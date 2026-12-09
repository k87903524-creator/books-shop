package co.books.api.cart.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class CartListItemDto {
    private String bookId;
    private String title;
    private String author;
    private int quantity;
    private int originalPrice;
    private int salePrice;
}
