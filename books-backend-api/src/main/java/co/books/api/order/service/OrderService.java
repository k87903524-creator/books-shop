package co.books.api.order.service;

import co.books.api.book.entity.BookEntity;
import co.books.api.book.repo.BookRepository;
import co.books.api.common.exception.NotFoundException;
import co.books.api.order.dto.CreateOrderItemRequest;
import co.books.api.order.dto.CreateOrderRequest;
import co.books.api.order.dto.CreateOrderResponse;
import co.books.api.order.entity.OrderEntity;
import co.books.api.order.entity.OrderItemEntity;
import co.books.api.order.entity.OrderStatus;
import co.books.api.order.repo.OrderItemRepository;
import co.books.api.order.repo.OrderRepository;
import co.books.api.user.entity.UserEntity;
import co.books.api.user.repo.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final BookRepository bookRepository;
    private final UserRepository userRepository;

    @Transactional
    public CreateOrderResponse createOrder(String userId, CreateOrderRequest req) {
        // 1. 사용자 조회 및 포인트 검증
        UserEntity user = userRepository.findById(userId)
                .orElseThrow(() -> new NotFoundException("사용자를 찾을 수 없습니다."));

        if (user.getPoints() < req.getUsedPoints()) {
            throw new IllegalArgumentException("포인트가 부족합니다.");
        }

        // 2. 도서 조회 — 없는 bookId 가 있으면 400
        List<String> bookIds = req.getItems().stream()
                .map(CreateOrderItemRequest::getBookId)
                .toList();

        Map<String, BookEntity> bookMap = bookRepository.findAllById(bookIds).stream()
                .collect(Collectors.toMap(BookEntity::getBookId, Function.identity()));

        bookIds.forEach(id -> {
            if (!bookMap.containsKey(id)) {
                throw new IllegalArgumentException("존재하지 않는 도서입니다: " + id);
            }
        });

        // 3. 금액 서버 재계산 (클라이언트 값 무시)
        int productTotal = req.getItems().stream()
                .mapToInt(item -> item.getQuantity() * bookMap.get(item.getBookId()).getSalePrice())
                .sum();
        int totalAmount = productTotal - req.getUsedPoints();

        // 4. orderId 생성
        String datePart = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String uuidPart = UUID.randomUUID().toString().replace("-", "").substring(0, 8);
        String orderId = "ord_" + datePart + "_" + uuidPart;

        // 5. orderName 생성
        BookEntity firstBook = bookMap.get(req.getItems().get(0).getBookId());
        String orderName = req.getItems().size() == 1
                ? firstBook.getTitle()
                : firstBook.getTitle() + " 외 " + (req.getItems().size() - 1) + "건";

        // 6. orders INSERT
        OffsetDateTime now = OffsetDateTime.now();
        OrderEntity order = new OrderEntity();
        order.setOrderId(orderId);
        order.setUserId(userId);
        order.setReceiver(req.getReceiver());
        order.setPhone(req.getPhone());
        order.setOrderName(orderName);
        order.setTotalAmount(totalAmount);
        order.setUsedPoints(req.getUsedPoints());
        order.setStatus(OrderStatus.pending);
        order.setShippingAddress(req.getShippingAddress());
        order.setShippingDetailAddress(req.getShippingDetailAddress());
        order.setOrderedAt(now);
        order.setUpdatedAt(now);

        orderRepository.save(order);

        // 7. order_items INSERT
        List<OrderItemEntity> orderItems = req.getItems().stream().map(item -> {
            BookEntity book = bookMap.get(item.getBookId());
            OrderItemEntity orderItem = new OrderItemEntity();
            orderItem.setOrderId(orderId);
            orderItem.setBookId(book.getBookId());
            orderItem.setQuantity(item.getQuantity());
            orderItem.setPriceAtPurchase(book.getSalePrice());
            return orderItem;
        }).toList();
        orderItemRepository.saveAll(orderItems);

        // 8. 포인트 차감
        if (req.getUsedPoints() > 0) {
            user.setPoints(user.getPoints() - req.getUsedPoints());
            user.setUpdatedAt(now);
            userRepository.save(user);
        }

        return new CreateOrderResponse(orderId, totalAmount, orderName);
    }
}
