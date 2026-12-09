package co.books.api.book.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDate;
import java.util.List;

@Getter
@AllArgsConstructor
public class BooksDetailDto {
    private String bookId;
    private String title;
    private String subtitle;
    private String author;
    private String publisher;
    private LocalDate publishDate;
    private int originalPrice;
    private int salePrice;
    private String imageUrl;
    private String contents;
    private String description;
    private int stock;
    private List<BooksReviewItemDto> reviewList;
}
