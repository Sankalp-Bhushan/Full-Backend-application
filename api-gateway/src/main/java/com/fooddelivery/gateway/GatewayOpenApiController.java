package com.fooddelivery.gateway;

import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.cloud.gateway.route.RouteDefinitionLocator;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.RestController;
import reactor.core.publisher.Mono;

@RestController
@CrossOrigin(origins = "http://localhost:5173", allowedHeaders = "*", methods = {org.springframework.web.bind.annotation.RequestMethod.GET, org.springframework.web.bind.annotation.RequestMethod.OPTIONS})
public class GatewayOpenApiController {
    private final RouteDefinitionLocator routes;

    public GatewayOpenApiController(RouteDefinitionLocator routes) {
        this.routes = routes;
    }

    @GetMapping("/api/openapi/api-gateway")
    public Mono<Map<String, Object>> openApi() {
        return routes.getRouteDefinitions().collectList().map(definitions -> {
            Map<String, Object> paths = new LinkedHashMap<>();
            definitions.forEach(definition -> definition.getPredicates().forEach(predicate ->
                    predicate.getArgs().values().stream().filter(value -> value.startsWith("/api/")).findFirst()
                            .ifPresent(path -> paths.put(path.replace("/**", ""), Map.of("get", Map.of("summary", definition.getId()))))));
            return Map.of("openapi", "3.0.1", "info", Map.of("title", "API Gateway", "version", "v1"), "paths", paths);
        });
    }
}
