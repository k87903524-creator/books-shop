package co.books.api.book.dto;

public record SelectedBookItemDto(
        String bookId,
        String title,
        int originalPrice,
        int salePrice,
        String imageUrl
) {}
