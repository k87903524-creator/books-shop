package co.books.api.cart.contrl;

import co.books.api.book.dto.BooksApiResponse;
import co.books.api.cart.dto.CartAddRequest;
import co.books.api.cart.dto.CartApiResponse;
import co.books.api.cart.dto.CartListItemDto;
import co.books.api.cart.service.CartService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/carts")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;

    @GetMapping
    public ResponseEntity<BooksApiResponse<List<CartListItemDto>>> getCartList(Authentication authentication) {
        String userId = authentication.getName();
        return ResponseEntity.ok(BooksApiResponse.ok(cartService.getCartList(userId)));
    }

    @PatchMapping
    public ResponseEntity<CartApiResponse> updateCart(
            @RequestBody CartAddRequest request,
            Authentication authentication
    ) {
        String userId = authentication.getName();
        return ResponseEntity.ok(cartService.updateCart(userId, request));
    }

    @DeleteMapping("/{bookId}")
    public ResponseEntity<CartApiResponse> deleteCart(
            @PathVariable String bookId,
            Authentication authentication
    ) {
        String userId = authentication.getName();
        return ResponseEntity.ok(cartService.deleteCart(userId, bookId));
    }

    @PostMapping
    public ResponseEntity<CartApiResponse> addCart(
            @RequestBody CartAddRequest request,
            Authentication authentication
    ) {
        String userId = authentication.getName();
        CartApiResponse response = cartService.addCart(userId, request);
        return ResponseEntity.ok(response);
    }
}
