package com.fooddelivery.auth.web;

import com.fooddelivery.auth.api.ApiError;
import com.fooddelivery.auth.security.ApiException;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.*;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;

@RestControllerAdvice(assignableTypes = AuthController.class)
public class AuthExceptionHandler {
    @ExceptionHandler(ApiException.class)
    ResponseEntity<ApiError> api(ApiException e, HttpServletRequest r) {
        return response(e.status(), e.code(), e.getMessage(), r);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    ResponseEntity<ApiError> validation(MethodArgumentNotValidException e, HttpServletRequest r) {
        return response(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", e.getBindingResult().getFieldError() == null ? "Validation failed" : e.getBindingResult().getFieldError().getField() + " is invalid", r);
    }

    @ExceptionHandler(Exception.class)
    ResponseEntity<ApiError> unexpected(Exception e, HttpServletRequest r) {
        return response(HttpStatus.INTERNAL_SERVER_ERROR, "INTERNAL_ERROR", "Request could not be completed", r);
    }

    private ResponseEntity<ApiError> response(HttpStatus s, String code, String msg, HttpServletRequest r) {
        return ResponseEntity.status(s).body(new ApiError(java.time.Instant.now(), s.value(), code, msg, r.getRequestURI()));
    }
}
