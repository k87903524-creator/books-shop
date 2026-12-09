package co.books.api.book.service;

import co.books.api.book.dto.BookListItemDto;
import co.books.api.book.dto.BookListPageResponse;
import co.books.api.book.dto.BooksDetailDto;
import co.books.api.book.dto.BooksReviewItemDto;
import co.books.api.book.dto.BooksTopNDataDto;
import co.books.api.book.dto.BooksTopNItemDto;
import co.books.api.book.dto.PageInfo;
import co.books.api.book.dto.SelectedBookItemDto;
import co.books.api.book.entity.BookEntity;
import co.books.api.book.entity.ReviewEntity;
import co.books.api.book.repo.BookRepository;
import co.books.api.book.repo.BookSpecification;
import co.books.api.book.repo.ReviewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class BooksService {

    private final BookRepository bookRepository;
    private final ReviewRepository reviewRepository;
    private static final int TOP_N = 5;

    @Transactional(readOnly = true)
    public BooksTopNDataDto getTopN() {
        PageRequest pageable = PageRequest.of(0, TOP_N);

        List<BooksTopNItemDto> best = bookRepository.findBestTopN(pageable)
                .stream().map(this::toItemDto).toList();

        List<BooksTopNItemDto> newBooks = bookRepository.findNewTopN(pageable)
                .stream().map(this::toItemDto).toList();

        List<BooksTopNItemDto> basic = bookRepository.findBasicTopN(pageable)
                .stream().map(this::toItemDto).toList();

        return new BooksTopNDataDto(best, newBooks, basic);
    }

    @Transactional(readOnly = true)
    public BooksDetailDto getDetail(String bookId) {
        BookEntity book = bookRepository.findById(bookId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "도서를 찾을 수 없습니다."));

        List<BooksReviewItemDto> reviews = reviewRepository.findByBookId(bookId)
                .stream().map(this::toReviewItemDto).toList();

        return new BooksDetailDto(
                book.getBookId(),
                book.getTitle(),
                book.getSubtitle(),
                book.getAuthor(),
                book.getPublisher(),
                book.getPublishDate(),
                book.getOriginalPrice(),
                book.getSalePrice(),
                book.getImageUrl(),
                book.getContents(),
                book.getDescription(),
                book.getStock(),
                reviews
        );
    }

    @Transactional(readOnly = true)
    public BookListPageResponse getBookList(String category, String keyword, int page) {
        Sort sort = Sort.by(
                new Sort.Order(Sort.Direction.DESC, "publishDate", Sort.NullHandling.NULLS_LAST),
                Sort.Order.asc("title")
        );
        PageRequest pageRequest = PageRequest.of(Math.max(0, page - 1), 10, sort);

        Specification<BookEntity> spec = BookSpecification.byCategory(category);
        if (StringUtils.hasText(keyword)) {
            spec = spec.and(BookSpecification.containsKeyword(keyword));
        }

        Page<BookEntity> result = bookRepository.findAll(spec, pageRequest);

        List<BookListItemDto> items = result.getContent()
                .stream()
                .map(this::toListItemDto)
                .toList();

        return BookListPageResponse.ok(items, new PageInfo(page, result.getTotalElements()));
    }

    @Transactional(readOnly = true)
    public List<SelectedBookItemDto> getSelectedBooks(List<String> bookIds) {
        return bookRepository.findAllById(bookIds)
                .stream()
                .map(b -> new SelectedBookItemDto(b.getBookId(), b.getTitle(), b.getOriginalPrice(), b.getSalePrice(), b.getImageUrl()))
                .toList();
    }

    private BookListItemDto toListItemDto(BookEntity book) {
        return new BookListItemDto(
                book.getBookId(),
                book.getTitle(),
                book.getSubtitle(),
                book.getAuthor(),
                book.getSalePrice(),
                book.getPublishDate(),
                book.getImageUrl()
        );
    }

    private BooksTopNItemDto toItemDto(BookEntity book) {
        return new BooksTopNItemDto(book.getBookId(), book.getTitle(), book.getAuthor(), book.getSalePrice(), book.getImageUrl(), book.getContents());
    }

    private BooksReviewItemDto toReviewItemDto(ReviewEntity review) {
        return new BooksReviewItemDto(
                review.getReviewId(),
                review.getUser().getUserId(),
                review.getRating(),
                review.getContent(),
                review.getCreatedAt()
        );
    }
}
