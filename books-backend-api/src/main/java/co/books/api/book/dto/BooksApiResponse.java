package co.books.api.book.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class BooksApiResponse<T> {
    private int code;
    private T data;

    public static <T> BooksApiResponse<T> ok(T data) {
        return new BooksApiResponse<>(200, data);
    }
}
