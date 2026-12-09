package co.books.api.common.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.OffsetDateTime;

@Getter
@AllArgsConstructor
public class ErrorResponse {
    private int code;
    private String message;
    private OffsetDateTime timestamp;

    public static ErrorResponse of(int code, String message) {
        return new ErrorResponse(code, message, OffsetDateTime.now());
    }
}
