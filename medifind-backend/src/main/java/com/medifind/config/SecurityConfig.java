package com.medifind.config;

import com.medifind.security.JwtAuthenticationFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import java.util.Arrays;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .cors(Customizer.withDefaults())
            .csrf(csrf -> csrf.disable())
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                // Allow all OPTIONS preflight requests
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                // Public auth, websocket and error endpoints
                .requestMatchers("/api/auth/register", "/api/auth/login", "/api/auth/me", "/ws-inventory/**", "/error").permitAll()
                // Public GET endpoints for search and browse
                .requestMatchers(HttpMethod.GET, "/api/medicines/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/variants/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/pharmacies/**", "/api/pharmacy/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/inventory/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/search/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/emergency/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/doctors/**", "/api/doctor/**").permitAll()
                // Inventory writes — authenticated only (PHARMACY_OWNER or ADMIN)
                .requestMatchers(HttpMethod.POST, "/api/inventory/**").authenticated()
                .requestMatchers(HttpMethod.PUT, "/api/inventory/**").authenticated()
                .requestMatchers(HttpMethod.DELETE, "/api/inventory/**").authenticated()
                // Doctor writes — ADMIN only
                .requestMatchers(HttpMethod.POST, "/api/doctors/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PUT, "/api/doctors/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/api/doctors/**").hasRole("ADMIN")
                // Pharmacy reviews — authenticated users can write reviews
                .requestMatchers(HttpMethod.POST, "/api/pharmacies/*/reviews", "/api/pharmacy/*/reviews").authenticated()
                // Pharmacy writes — ADMIN or PHARMACY_OWNER only
                .requestMatchers(HttpMethod.POST, "/api/pharmacies/**", "/api/pharmacy/**").hasAnyRole("ADMIN", "PHARMACY_OWNER")
                .requestMatchers(HttpMethod.PUT, "/api/pharmacies/**", "/api/pharmacy/**").hasAnyRole("ADMIN", "PHARMACY_OWNER")
                .requestMatchers(HttpMethod.DELETE, "/api/pharmacies/**", "/api/pharmacy/**").hasRole("ADMIN")
                // Admin-only user management
                .requestMatchers("/api/users/**").hasRole("ADMIN")
                // All other requests need authentication
                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(Arrays.asList("http://localhost:5173", "http://localhost:5174", "http://localhost:5175"));
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"));
        configuration.setAllowedHeaders(Arrays.asList("*"));
        configuration.setExposedHeaders(Arrays.asList("Authorization"));
        configuration.setAllowCredentials(true);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    @Bean
    public BCryptPasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration configuration) throws Exception {
        return configuration.getAuthenticationManager();
    }
}
