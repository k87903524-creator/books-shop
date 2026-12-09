package co.books.api.book.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class BooksTopNItemDto {
    private String bookId;
    private String title;
    private String author;
    private int price;
    private String imageUrl;
    private String contents;
}
