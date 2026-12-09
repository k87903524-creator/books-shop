package co.books.api.cart.service;

import co.books.api.book.repo.BookRepository;
import co.books.api.cart.dto.CartAddRequest;
import co.books.api.cart.dto.CartApiResponse;
import co.books.api.cart.dto.CartListItemDto;
import co.books.api.cart.entity.CartItemEntity;
import co.books.api.cart.repo.CartRepository;
import co.books.api.user.repo.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class CartService {

    private final CartRepository cartRepository;
    private final UserRepository userRepository;
    private final BookRepository bookRepository;

    @Transactional
    public CartApiResponse addCart(String userId, CartAddRequest request) {
        try {
            CartItemEntity item = cartRepository
                    .findByUserUserIdAndBookBookId(userId, request.getBookId())
                    .map(existing -> {
                        existing.setQuantity(existing.getQuantity() + request.getQuantity());
                        return existing;
                    })
                    .orElseGet(() -> {
                        CartItemEntity newItem = new CartItemEntity();
                        newItem.setUser(userRepository.getReferenceById(userId));
                        newItem.setBook(bookRepository.getReferenceById(request.getBookId()));
                        newItem.setQuantity(request.getQuantity());
                        newItem.setAddedAt(OffsetDateTime.now());
                        return newItem;
                    });

            cartRepository.saveAndFlush(item);
            return CartApiResponse.ok();
        } catch (Exception e) {
            log.error("[addCart] 장바구니 등록 실패 - userId: {}, bookId: {}", userId, request.getBookId(), e);
            return CartApiResponse.fail();
        }
    }

    @Transactional
    public CartApiResponse updateCart(String userId, CartAddRequest request) {
        try {
            CartItemEntity item = cartRepository
                    .findByUserUserIdAndBookBookId(userId, request.getBookId())
                    .orElseThrow(() -> new IllegalArgumentException("장바구니에 해당 도서가 없습니다."));
            item.setQuantity(request.getQuantity());
            return CartApiResponse.updateOk();
        } catch (Exception e) {
            log.error("[updateCart] 수량 변경 실패 - userId: {}, bookId: {}", userId, request.getBookId(), e);
            return CartApiResponse.updateFail();
        }
    }

    @Transactional
    public CartApiResponse deleteCart(String userId, String bookId) {
        try {
            cartRepository.findByUserUserIdAndBookBookId(userId, bookId)
                    .orElseThrow(() -> new IllegalArgumentException("장바구니에 해당 도서가 없습니다."));
            cartRepository.deleteByUserUserIdAndBookBookId(userId, bookId);
            return CartApiResponse.deleteOk();
        } catch (Exception e) {
            log.error("[deleteCart] 삭제 실패 - userId: {}, bookId: {}", userId, bookId, e);
            return CartApiResponse.deleteFail();
        }
    }

    @Transactional(readOnly = true)
    public List<CartListItemDto> getCartList(String userId) {
        return cartRepository.findByUserUserId(userId).stream()
                .map(item -> new CartListItemDto(
                        item.getBook().getBookId(),
                        item.getBook().getTitle(),
                        item.getBook().getAuthor(),
                        item.getQuantity(),
                        item.getBook().getOriginalPrice(),
                        item.getBook().getSalePrice()
                ))
                .toList();
    }
}
