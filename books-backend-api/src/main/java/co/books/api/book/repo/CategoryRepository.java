package co.books.api.book.repo;

import co.books.api.book.entity.CategoryEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CategoryRepository extends JpaRepository<CategoryEntity, Integer> {

    Optional<CategoryEntity> findBySlug(String slug);

    List<CategoryEntity> findAllByOrderByDisplayOrderAsc();
}
