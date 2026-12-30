package com.somonnoy.controller;

import com.somonnoy.config.ApiException;
import com.somonnoy.config.JwtService;
import com.somonnoy.config.UserPrincipal;
import com.somonnoy.dto.Dtos;
import com.somonnoy.model.Tenant;
import com.somonnoy.model.User;
import com.somonnoy.repository.Repositories;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {
    private final Repositories.UserRepository userRepo;
    private final Repositories.TenantRepository tenantRepo;
    private final PasswordEncoder encoder;
    private final JwtService jwtService;

    public AuthController(Repositories.UserRepository userRepo,
                          Repositories.TenantRepository tenantRepo,
                          PasswordEncoder encoder,
                          JwtService jwtService) {
        this.userRepo = userRepo;
        this.tenantRepo = tenantRepo;
        this.encoder = encoder;
        this.jwtService = jwtService;
    }

    @PostMapping("/login")
    public Dtos.LoginResponse login(@Valid @RequestBody Dtos.LoginRequest req) {
        User user = userRepo.findByEmailIgnoreCase(req.email())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS", "Invalid email or password"));
        if (!encoder.matches(req.password(), user.getPasswordHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS", "Invalid email or password");
        }
        Tenant tenant = tenantRepo.findById(user.getTenantId())
                .orElseThrow(() -> new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "TENANT_MISSING", "Tenant not found"));

        UserPrincipal principal = new UserPrincipal(
                user.getId(), user.getEmail(), user.getTenantId(), tenant.getType(), user.getRole());
        String token = jwtService.generateToken(principal);
        return new Dtos.LoginResponse(
                token, user.getId(), user.getFullName(), user.getEmail(),
                tenant.getId(), tenant.getName(), tenant.getType(), user.getRole()
        );
    }

    @GetMapping("/me")
    public UserPrincipal me(@AuthenticationPrincipal UserPrincipal principal) {
        return principal;
    }
}
