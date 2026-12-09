package co.books.api.book.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.OffsetDateTime;

@Getter
@AllArgsConstructor
public class BooksReviewItemDto {
    private Long reviewId;
    private String userId;
    private short rating;
    private String content;
    private OffsetDateTime createdAt;
}
