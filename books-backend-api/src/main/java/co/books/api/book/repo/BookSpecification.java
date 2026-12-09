package co.books.api.book.repo;

import co.books.api.book.entity.BookCategoryEntity;
import co.books.api.book.entity.BookEntity;
import co.books.api.book.entity.CategoryEntity;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import org.springframework.data.jpa.domain.Specification;

public class BookSpecification {

    public static Specification<BookEntity> byCategory(String category) {
        return switch (category.toLowerCase()) {
            case "new" -> (root, query, cb) -> cb.equal(root.get("isNew"), Boolean.TRUE);
            case "bestseller" -> (root, query, cb) -> cb.equal(root.get("isBestseller"), Boolean.TRUE);
            default -> (root, query, cb) -> {
                query.distinct(true);
                Join<BookEntity, BookCategoryEntity> bcJoin = root.join("bookCategories", JoinType.INNER);
                Join<BookCategoryEntity, CategoryEntity> catJoin = bcJoin.join("category", JoinType.INNER);
                return cb.equal(catJoin.get("slug"), category.toLowerCase());
            };
        };
    }

    public static Specification<BookEntity> containsKeyword(String keyword) {
        return (root, query, cb) -> {
            String pattern = "%" + keyword.toLowerCase() + "%";
            return cb.or(
                    cb.like(cb.lower(root.get("title")), pattern),
                    cb.like(cb.lower(root.get("author")), pattern)
            );
        };
    }
}
