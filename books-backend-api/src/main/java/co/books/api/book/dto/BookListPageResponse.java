package co.books.api.book.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.List;

@Getter
@AllArgsConstructor
public class BookListPageResponse {
    private int code;
    private List<BookListItemDto> data;
    private PageInfo pageInfo;

    public static BookListPageResponse ok(List<BookListItemDto> data, PageInfo pageInfo) {
        return new BookListPageResponse(200, data, pageInfo);
    }
}
