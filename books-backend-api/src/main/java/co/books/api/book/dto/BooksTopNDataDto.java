package co.books.api.book.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.List;

@Getter
@AllArgsConstructor
public class BooksTopNDataDto {
    private List<BooksTopNItemDto> bestTopN;
    private List<BooksTopNItemDto> newTopN;
    private List<BooksTopNItemDto> basicTopN;
}
