package co.books.api.book.contrl;

import co.books.api.book.dto.BookListPageResponse;
import co.books.api.book.dto.BooksApiResponse;
import co.books.api.book.dto.BooksDetailDto;
import co.books.api.book.dto.BooksTopNDataDto;
import co.books.api.book.dto.SelectedBookItemDto;
import co.books.api.book.service.BooksService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Arrays;
import java.util.List;

@RestController
@RequestMapping("/api/v1/books")
@RequiredArgsConstructor
public class BooksController {

    private final BooksService booksService;

    @GetMapping(params = "order-books")
    public ResponseEntity<BooksApiResponse<List<SelectedBookItemDto>>> getSelectedBooks(
            @RequestParam("order-books") String orderBooks
    ) {
        List<String> bookIds = Arrays.asList(orderBooks.split(","));
        return ResponseEntity.ok(BooksApiResponse.ok(booksService.getSelectedBooks(bookIds)));
    }

    @GetMapping
    public ResponseEntity<BookListPageResponse> getBookList(
            @RequestParam String category,
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "1") int page
    ) {
        return ResponseEntity.ok(booksService.getBookList(category, keyword, page));
    }

    @GetMapping("/topn")
    public ResponseEntity<BooksApiResponse<BooksTopNDataDto>> getTopN() {
        return ResponseEntity.ok(BooksApiResponse.ok(booksService.getTopN()));
    }

    @GetMapping("/{bookId}")
    public ResponseEntity<BooksApiResponse<BooksDetailDto>> getDetail(@PathVariable String bookId) {
        return ResponseEntity.ok(BooksApiResponse.ok(booksService.getDetail(bookId)));
    }
}
