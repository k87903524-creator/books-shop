package co.books.api.book.repo;

import co.books.api.book.entity.BookEntity;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BookRepository extends JpaRepository<BookEntity, String>, JpaSpecificationExecutor<BookEntity> {

    @Query(value = "SELECT * FROM books WHERE is_bestseller = 'Y' ORDER BY publish_date DESC NULLS LAST, title ASC",
            nativeQuery = true)
    List<BookEntity> findBestTopN(Pageable pageable);

    @Query(value = "SELECT * FROM books WHERE is_new = 'Y' ORDER BY publish_date DESC NULLS LAST, title ASC",
            nativeQuery = true)
    List<BookEntity> findNewTopN(Pageable pageable);

    @Query(value = "SELECT * FROM books WHERE is_bestseller = 'N' AND is_new = 'N' ORDER BY publish_date DESC NULLS LAST, title ASC",
            nativeQuery = true)
    List<BookEntity> findBasicTopN(Pageable pageable);
}
