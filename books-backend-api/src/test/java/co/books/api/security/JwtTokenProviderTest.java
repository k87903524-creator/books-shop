package co.books.api.security;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import static org.assertj.core.api.Assertions.assertThat;

class JwtTokenProviderTest {

    private JwtTokenProvider provider;

    @BeforeEach
    void setUp() {
        provider = new JwtTokenProvider();
        ReflectionTestUtils.setField(provider, "accessTokenValidity", 1800000L);
        ReflectionTestUtils.setField(provider, "issuer", "books-api");
        provider.init();
    }

    @Test
    void createToken_반환값이_null이_아니다() {
        String token = provider.createToken("user-001");
        assertThat(token).isNotBlank();
    }

    @Test
    void getUserId_생성한_토큰에서_userId를_추출한다() {
        String token = provider.createToken("user-001");
        assertThat(provider.getUserId(token)).isEqualTo("user-001");
    }

    @Test
    void validate_유효한_토큰은_true를_반환한다() {
        String token = provider.createToken("user-001");
        assertThat(provider.validate(token)).isTrue();
    }

    @Test
    void validate_변조된_토큰은_false를_반환한다() {
        String token = provider.createToken("user-001");
        assertThat(provider.validate(token + "tampered")).isFalse();
    }

    @Test
    void validate_빈_문자열은_false를_반환한다() {
        assertThat(provider.validate("")).isFalse();
    }
}
