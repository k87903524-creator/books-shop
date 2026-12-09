package co.books.api.payment.client;

import co.books.api.common.exception.PortOneApiException;
import co.books.api.payment.dto.PortOnePaymentResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatusCode;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;

@Component
public class PortOneApiClient {

    private final WebClient portOneWebClient;

    @Value("${portone.api-secret}")
    private String apiSecret;

    public PortOneApiClient(WebClient portOneWebClient) {
        this.portOneWebClient = portOneWebClient;
    }

    public PortOnePaymentResponse getPayment(String paymentId) {
        return portOneWebClient.get()
                .uri("/payments/{paymentId}", paymentId)
                .header(HttpHeaders.AUTHORIZATION, "PortOne " + apiSecret)
                .retrieve()
                .onStatus(HttpStatusCode::isError, res ->
                        res.bodyToMono(String.class)
                           .map(body -> new PortOneApiException("PortOne 오류: " + body)))
                .bodyToMono(PortOnePaymentResponse.class)
                .block();
    }
}
