package com.betterchoice.module.auth.service;

import com.betterchoice.module.auth.dto.request.LoginRequest;
import com.betterchoice.module.auth.dto.request.RegisterRequest;
import com.betterchoice.module.auth.dto.response.AuthResponse;
import com.betterchoice.module.user.dto.response.UserResponse;

public interface AuthService {

    AuthResponse register(RegisterRequest request);

    AuthResponse login(LoginRequest request);

    AuthResponse refreshToken(String refreshToken);

    void logout(String refreshToken);

    UserResponse currentUser();
}
