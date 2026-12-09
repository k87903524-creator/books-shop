package co.books.api.book.entity;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "books")
@Getter
@Setter
public class BookEntity {

    @Id
    @Column(name = "book_id", length = 100)
    private String bookId;

    @Column(name = "title", nullable = false, length = 200)
    private String title;

    @Column(name = "subtitle", length = 200)
    private String subtitle;

    @Column(name = "author", nullable = false, length = 100)
    private String author;

    @Column(name = "publisher", length = 100)
    private String publisher;

    @Column(name = "isbn", unique = true, length = 20)
    private String isbn;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "image_url", length = 500)
    private String imageUrl;

    @Column(name = "contents", length = 100)
    private String contents;

    @Column(name = "original_price", nullable = false)
    private int originalPrice;

    @Column(name = "sale_price", nullable = false)
    private int salePrice;

    @Column(name = "stock", nullable = false)
    private int stock;

    @Column(name = "page_count")
    private Integer pageCount;

    @Column(name = "publish_date")
    private LocalDate publishDate;

    @Convert(converter = BooleanYnConverter.class)
    @Column(name = "is_bestseller", nullable = false, columnDefinition = "varchar(1)")
    private boolean isBestseller;

    @Convert(converter = BooleanYnConverter.class)
    @Column(name = "is_new", nullable = false, columnDefinition = "varchar(1)")
    private boolean isNew;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @OneToMany(mappedBy = "book", cascade = CascadeType.ALL, orphanRemoval = true)
    private Set<BookCategoryEntity> bookCategories = new HashSet<>();
}
