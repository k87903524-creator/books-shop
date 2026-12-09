package co.books.api.user.service;

import co.books.api.user.entity.UserEntity;
import co.books.api.user.repo.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserDetailsServiceImpl implements UserDetailsService {

    private final UserRepository userRepository;

    @Override
    public UserDetails loadUserByUsername(String userId) throws UsernameNotFoundException {
        log.info("[loadUserByUsername] 호출됨 - userId: {}", userId);

        UserEntity user = userRepository.findById(userId)
                .orElseThrow(() -> {
                    log.warn("[loadUserByUsername] 사용자 없음 - userId: {}", userId);
                    return new UsernameNotFoundException("사용자를 찾을 수 없습니다: " + userId);
                });

        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        log.info("[loadUserByUsername] 사용자 조회 성공 - userId: {}", userId);
        log.info("[loadUserByUsername] DB 해시: {}", user.getPasswd());
        log.info("[loadUserByUsername] '1234' 매칭 결과: {}", encoder.matches("1234", user.getPasswd()));
        log.info("[loadUserByUsername] 새로 생성한 '1234' 해시: {}", encoder.encode("1234"));

        return User.withUsername(user.getUserId())
                .password(user.getPasswd())
                .roles("USER")
                .build();
    }
}