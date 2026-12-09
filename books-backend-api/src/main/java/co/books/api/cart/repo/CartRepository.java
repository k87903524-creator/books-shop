package co.books.api.cart.repo;

import co.books.api.cart.entity.CartItemEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CartRepository extends JpaRepository<CartItemEntity, Long> {

    Optional<CartItemEntity> findByUserUserIdAndBookBookId(String userId, String bookId);

    List<CartItemEntity> findByUserUserId(String userId);

    void deleteByUserUserIdAndBookBookId(String userId, String bookId);
}
