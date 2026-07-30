package com.fooddelivery.gateway;

import com.fooddelivery.common.JwtSupport;
import io.jsonwebtoken.Claims;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpMethod;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

@Component
public class JwtGatewayFilter implements GlobalFilter, Ordered {

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        String path = exchange.getRequest().getPath().value();
        if (exchange.getRequest().getMethod() == HttpMethod.OPTIONS) {
            exchange.getResponse().getHeaders().set("Access-Control-Allow-Origin", "http://localhost:5173");
            exchange.getResponse().getHeaders().set("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
            exchange.getResponse().getHeaders().set("Access-Control-Allow-Headers", "Authorization,Content-Type,Accept,X-Requested-With");
            exchange.getResponse().setStatusCode(HttpStatus.OK);
            return exchange.getResponse().setComplete();
        }
        if (isPublic(path)) {
            return chain.filter(exchange);
        }

        String authorization = exchange.getRequest().getHeaders().getFirst(HttpHeaders.AUTHORIZATION);
        if (authorization == null || !authorization.startsWith("Bearer ")) {
            return unauthorized(exchange);
        }
        try {
            Claims claims = JwtSupport.parse(authorization.substring(7));
            ServerWebExchange authenticated = exchange.mutate().request(request -> request.headers(headers -> {
                headers.set("X-Authenticated-User", claims.getSubject());
                headers.set("X-Authenticated-Role", claims.get("role", String.class));
            })).build();
            return chain.filter(authenticated);
        } catch (RuntimeException exception) {
            return unauthorized(exchange);
        }
    }

    private boolean isPublic(String path) {
        return path.startsWith("/api/auth/") || path.startsWith("/api/openapi/") || path.startsWith("/api/swagger/") || path.startsWith("/actuator/");
    }

    private Mono<Void> unauthorized(ServerWebExchange exchange) {
        exchange.getResponse().setStatusCode(HttpStatus.UNAUTHORIZED);
        return exchange.getResponse().setComplete();
    }

    @Override
    public int getOrder() {
        return Ordered.HIGHEST_PRECEDENCE;
    }
}
