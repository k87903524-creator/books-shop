package co.books.api.book.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.Setter;

import java.io.Serializable;

@Embeddable
@Getter
@Setter
@EqualsAndHashCode
public class BookCategoryId implements Serializable {

    @Column(name = "book_id")
    private String bookId;

    @Column(name = "category_id")
    private Integer categoryId;
}
