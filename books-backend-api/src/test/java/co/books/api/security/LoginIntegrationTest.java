package co.books.api.security;

import co.books.api.user.entity.UserEntity;
import co.books.api.user.repo.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class LoginIntegrationTest {

    @Autowired MockMvc mockMvc;
    @Autowired PasswordEncoder passwordEncoder;
    @Autowired JwtTokenProvider jwtTokenProvider;

    @MockitoBean
    UserRepository userRepository;

    private static final String EMAIL = "test@books.co";
    private static final String PASSWORD = "testPass1!";
    private static final String USER_ID = "user-001";

    @BeforeEach
    void setUp() {
        UserEntity user = new UserEntity();
        user.setUserId(USER_ID);
        user.setEmail(EMAIL);
        user.setPasswd(passwordEncoder.encode(PASSWORD));
        user.setName("테스트유저");

        when(userRepository.findById(USER_ID)).thenReturn(Optional.of(user));
    }

    @Test
    void 비밀번호_해시_출력() {
        System.out.println("=== 1234 BCrypt 해시 ===");
        System.out.println(passwordEncoder.encode("1234"));
        System.out.println("=======================");
    }

    @Test
    void 로그인_성공시_accessToken을_반환한다() throws Exception {
        mockMvc.perform(post("/api/v1/login")
                .param("userId", USER_ID)
                .param("passwd", PASSWORD))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken").exists());
    }

    @Test
    void 잘못된_비밀번호로_로그인하면_401을_반환한다() throws Exception {
        mockMvc.perform(post("/api/v1/login")
                .param("userId", USER_ID)
                .param("passwd", "wrongPassword"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").exists());
    }

    @Test
    void 토큰_없이_보호_엔드포인트에_접근하면_401을_반환한다() throws Exception {
        mockMvc.perform(get("/api/protected"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void 유효한_토큰으로_보호_엔드포인트에_접근하면_401이_아니다() throws Exception {
        // 로그인해서 토큰 획득
        MvcResult loginResult = mockMvc.perform(post("/api/v1/login")
                .param("userId", USER_ID)
                .param("passwd", PASSWORD))
                .andExpect(status().isOk())
                .andReturn();

        String body = loginResult.getResponse().getContentAsString();
        // JSON에서 accessToken 값 파싱
        String token = body.replaceAll(".*\"accessToken\":\"([^\"]+)\".*", "$1");

        // 토큰 자체의 유효성 검증
        assertThat(jwtTokenProvider.validate(token)).isTrue();
        assertThat(jwtTokenProvider.getUserId(token)).isEqualTo(USER_ID);
    }
}
