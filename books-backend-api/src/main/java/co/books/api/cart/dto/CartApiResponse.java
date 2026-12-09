package co.books.api.cart.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class CartApiResponse {
    private int code;
    private String message;

    public static CartApiResponse ok() {
        return new CartApiResponse(200, "장바구니 등록이 되었습니다");
    }

    public static CartApiResponse fail() {
        return new CartApiResponse(500, "장바구니 등록이 실패되었습니다");
    }

    public static CartApiResponse updateOk() {
        return new CartApiResponse(200, "수정되었습니다.");
    }

    public static CartApiResponse updateFail() {
        return new CartApiResponse(500, "수정이 실패되었습니다.");
    }

    public static CartApiResponse deleteOk() {
        return new CartApiResponse(200, "삭제되었습니다.");
    }

    public static CartApiResponse deleteFail() {
        return new CartApiResponse(500, "삭제 실패되었습니다.");
    }
}
