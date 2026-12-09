package co.books.api.book.dto;

import java.time.LocalDate;

public record BookListItemDto(
        String id,
        String title,
        String subtitle,
        String author,
        int price,
        LocalDate publishDate,
        String imageUrl
) {}
