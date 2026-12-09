package co.books.api.book.repo;

import co.books.api.book.entity.ReviewEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReviewRepository extends JpaRepository<ReviewEntity, Long> {

    @Query("SELECT r FROM ReviewEntity r WHERE r.book.bookId = :bookId ORDER BY r.createdAt DESC")
    List<ReviewEntity> findByBookId(@Param("bookId") String bookId);
}
