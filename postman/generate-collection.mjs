import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const gatewayUrl = "http://localhost:8080";
const outputPath = fileURLToPath(
  new URL("./Food-Delivery-Local.postman_collection.json", import.meta.url),
);

const services = [
  { slug: "auth", name: "01 - Authentication", base: "{{gatewayUrl}}" },
  { slug: "user", name: "02 - Users", base: "{{gatewayUrl}}" },
  { slug: "restaurant", name: "03 - Restaurants", base: "{{gatewayUrl}}" },
  { slug: "menu", name: "04 - Menus", base: "{{gatewayUrl}}" },
  { slug: "order", name: "05 - Orders", base: "{{gatewayUrl}}" },
  { slug: "delivery", name: "06 - Deliveries", base: "{{gatewayUrl}}" },
  {
    slug: "notification",
    name: "07 - Notifications",
    base: "{{gatewayUrl}}",
  },
  { slug: "sms", name: "08 - SMS", base: "{{gatewayUrl}}" },
  { slug: "config", name: "09 - Config Server", base: "{{configUrl}}" },
];

const variables = [
  ["gatewayUrl", gatewayUrl],
  ["configUrl", "http://localhost:8888"],
  ["discoveryUrl", "http://localhost:8761"],
  ["accessToken", ""],
  ["refreshToken", ""],
  ["loginEmail", "admin@example.com"],
  ["loginPassword", ""],
  ["registrationEmail", "postman.demo@example.com"],
  ["registrationPassword", ""],
  ["resetEmail", "postman.demo@example.com"],
  ["resetToken", ""],
  ["currentPassword", ""],
  ["newPassword", ""],
  ["userId", "1"],
  ["riderId", "2"],
  ["restaurantId", "1"],
  ["menuItemId", "1"],
  ["orderId", "1"],
  ["deliveryId", "1"],
  ["notificationId", "1"],
  ["configApplication", "order-service"],
  ["configProfile", "local"],
  ["configLabel", "main"],
  ["configPath", "application.yml"],
];

const names = {
  "POST /api/auth/register": "Register customer",
  "POST /api/auth/login": "Login and store JWT",
  "POST /api/auth/refresh": "Rotate refresh token and store new tokens",
  "POST /api/auth/refresh-cookie": "Refresh using HttpOnly OAuth cookie",
  "POST /api/auth/logout": "Revoke refresh token",
  "POST /api/auth/password/change": "Change current password",
  "POST /api/auth/password/reset/request": "Request password-reset email",
  "POST /api/auth/password/reset/confirm": "Confirm password reset",
  "GET /api/auth/me": "Get current authenticated user",
  "GET /api/auth/admin/example": "ADMIN authorization example",
  "GET /api/auth/rider/example": "RIDER authorization example",
  "GET /api/users": "List users",
  "POST /api/users": "Create user",
  "PUT /api/users/{id}": "Update user",
  "GET /api/restaurants": "List restaurants",
  "POST /api/restaurants": "Create restaurant",
  "GET /api/restaurants/{id}": "Get restaurant by ID",
  "POST /api/menus": "Create menu item",
  "GET /api/menus/restaurant/{restaurantId}": "List restaurant menu",
  "GET /api/orders": "List orders",
  "POST /api/orders": "Create order",
  "PATCH /api/orders/{id}/status": "Update order status",
  "POST /api/deliveries/assign": "Assign delivery",
  "PATCH /api/deliveries/{id}/status": "Update delivery status",
  "GET /api/deliveries": "List deliveries",
  "GET /api/notifications": "List notifications",
  "POST /api/notifications": "Send notification",
  "PATCH /api/notifications/{id}/read": "Mark notification as read",
  "POST /api/sms/send": "Send simulated SMS",
  "GET /api/sms": "List SMS history",
  "POST /encrypt": "Encrypt value",
  "POST /encrypt/{name}/{profiles}": "Encrypt value for application",
  "POST /decrypt": "Decrypt value",
  "POST /decrypt/{name}/{profiles}": "Decrypt value for application",
  "GET /{name}/{profile}/{path}": "Get configuration resource",
  "GET /{name}/{profile}/{label}/**": "Get labelled configuration resource",
  "GET /{name}/{profiles}/{label}": "Get labelled environment",
  "GET /{name}/{profiles}": "Get environment",
  "GET /{name}-{profiles}.yml": "Get environment as YAML",
  "GET /{name}-{profiles}.yaml": "Get environment as YAML (yaml)",
  "GET /{name}-{profiles}.properties": "Get environment as properties",
  "GET /{name}-{profiles}.json": "Get environment as JSON",
  "GET /{label}/{name}-{profiles}.yml": "Get labelled YAML",
  "GET /{label}/{name}-{profiles}.yaml": "Get labelled YAML (yaml)",
  "GET /{label}/{name}-{profiles}.properties": "Get labelled properties",
  "GET /{label}/{name}-{profiles}.json": "Get labelled JSON",
  "GET /key": "Get encryption public key",
  "GET /key/{name}/{profiles}": "Get application encryption public key",
  "GET /encrypt/status": "Get encryption status",
};

const bodies = {
  "POST /api/auth/register": {
    email: "{{registrationEmail}}",
    password: "{{registrationPassword}}",
  },
  "POST /api/auth/login": {
    email: "{{loginEmail}}",
    password: "{{loginPassword}}",
  },
  "POST /api/auth/refresh": { refreshToken: "{{refreshToken}}" },
  "POST /api/auth/logout": { refreshToken: "{{refreshToken}}" },
  "POST /api/auth/password/change": {
    currentPassword: "{{currentPassword}}",
    newPassword: "{{newPassword}}",
  },
  "POST /api/auth/password/reset/request": { email: "{{resetEmail}}" },
  "POST /api/auth/password/reset/confirm": {
    token: "{{resetToken}}",
    newPassword: "{{newPassword}}",
  },
  "POST /api/users": {
    name: "Postman Customer",
    email: "postman.user@example.com",
    role: "CUSTOMER",
    phone: "+919999999999",
  },
  "PUT /api/users/{id}": {
    name: "Updated Postman Customer",
    phone: "+919999999998",
  },
  "POST /api/restaurants": {
    name: "Postman Kitchen",
    address: "21 Park Street, Kolkata",
    cuisine: "Indian",
  },
  "POST /api/menus": {
    restaurantId: "{{restaurantId}}",
    name: "Postman Paneer Bowl",
    description: "Paneer, rice, vegetables and house sauce",
    price: 249,
  },
  "POST /api/orders": {
    userId: "{{userId}}",
    restaurantId: "{{restaurantId}}",
    items: [
      {
        menuItemId: "{{menuItemId}}",
        name: "Postman Paneer Bowl",
        quantity: 1,
        unitPrice: 249,
      },
    ],
  },
  "PATCH /api/orders/{id}/status": { status: "CONFIRMED" },
  "POST /api/deliveries/assign": {
    orderId: "{{orderId}}",
    riderId: "{{riderId}}",
  },
  "PATCH /api/deliveries/{id}/status": { status: "PICKED_UP" },
  "POST /api/notifications": {
    userId: "{{userId}}",
    message: "Your order was confirmed",
  },
  "POST /api/sms/send": {
    to: "+919999999999",
    message: "Your order was confirmed",
  },
  "POST /encrypt": "food-delivery-secret",
  "POST /encrypt/{name}/{profiles}": "food-delivery-secret",
  "POST /decrypt": "{cipher}replace-with-encrypted-value",
  "POST /decrypt/{name}/{profiles}": "{cipher}replace-with-encrypted-value",
};

const savedVariables = {
  "POST /api/auth/login": [["accessToken", "accessToken"], ["refreshToken", "refreshToken"]],
  "POST /api/auth/refresh": [["accessToken", "accessToken"], ["refreshToken", "refreshToken"]],
  "POST /api/users": [["userId", "id"]],
  "POST /api/restaurants": [["restaurantId", "id"]],
  "POST /api/menus": [["menuItemId", "id"]],
  "POST /api/orders": [["orderId", "id"]],
  "POST /api/deliveries/assign": [["deliveryId", "id"]],
  "POST /api/notifications": [["notificationId", "id"]],
};

function replacePathVariables(path) {
  return path
    .replaceAll("{restaurantId}", "{{restaurantId}}")
    .replaceAll("{id}", (match, offset, value) => {
      if (value.includes("/orders/")) return "{{orderId}}";
      if (value.includes("/deliveries/")) return "{{deliveryId}}";
      if (value.includes("/notifications/")) return "{{notificationId}}";
      if (value.includes("/restaurants/")) return "{{restaurantId}}";
      return "{{userId}}";
    })
    .replaceAll("{name}", "{{configApplication}}")
    .replaceAll("{profiles}", "{{configProfile}}")
    .replaceAll("{profile}", "{{configProfile}}")
    .replaceAll("{label}", "{{configLabel}}")
    .replaceAll("{path}", "{{configPath}}")
    .replace("/**", "/{{configPath}}");
}

function serializeBody(body) {
  if (typeof body === "string") return body;
  return JSON.stringify(body, null, 2).replace(
    /"{{(userId|riderId|restaurantId|menuItemId|orderId|deliveryId|notificationId)}}"/g,
    "{{$1}}",
  );
}

function curlFor({ method, url, authenticated, body, contentType }) {
  const lines = [`curl --request ${method} '${url}'`];
  if (authenticated) {
    lines.push("  --header 'Authorization: Bearer {{accessToken}}'");
  }
  if (body !== undefined) {
    lines.push(`  --header 'Content-Type: ${contentType}'`);
    lines.push(`  --data-raw '${serializeBody(body)}'`);
  }
  return lines.join(" \\\n");
}

function testEvent(saved) {
  if (!saved?.length) return undefined;
  return [
    {
      listen: "test",
      script: {
        type: "text/javascript",
        exec: ["const body = pm.response.json();", ...saved.flatMap(([variable, responseField]) => [
          `pm.collectionVariables.set("${variable}", body.${responseField});`,
          `pm.test("${variable} was saved", () => pm.expect(body.${responseField}).to.exist);`,
        ])],
      },
    },
  ];
}

function operationRequest(service, path, method, operation) {
  const key = `${method.toUpperCase()} ${path}`;
  const resolvedPath = replacePathVariables(path);
  const url = `${service.base}${resolvedPath}`;
  const body = bodies[key];
  const publicAuthOperations = new Set([
    "POST /api/auth/register", "POST /api/auth/login", "POST /api/auth/refresh",
    "POST /api/auth/refresh-cookie", "POST /api/auth/logout",
    "POST /api/auth/password/reset/request", "POST /api/auth/password/reset/confirm",
  ]);
  const authenticated = service.slug !== "config" && !(service.slug === "auth" && publicAuthOperations.has(key));
  const contentType =
    service.slug === "config" && body !== undefined
      ? "text/plain"
      : "application/json";
  const request = {
    method: method.toUpperCase(),
    header: [],
    url,
    description: [
      operation.summary || operation.description || `OpenAPI operation ${key}.`,
      "",
      "cURL",
      "```bash",
      curlFor({
        method: method.toUpperCase(),
        url,
        authenticated,
        body,
        contentType,
      }),
      "```",
    ].join("\n"),
  };

  if (!authenticated) request.auth = { type: "noauth" };
  if (body !== undefined) {
    request.header.push({ key: "Content-Type", value: contentType });
    request.body = {
      mode: "raw",
      raw: serializeBody(body),
      options: {
        raw: {
          language: contentType === "application/json" ? "json" : "text",
        },
      },
    };
  }

  const saved = savedVariables[key];
  return {
    name: names[key] || operation.operationId || key,
    event: saved ? testEvent(saved) : undefined,
    request,
  };
}

async function loadOpenApi(slug) {
  const response = await fetch(`${gatewayUrl}/api/openapi/${slug}`);
  if (!response.ok) {
    throw new Error(`Could not load ${slug} OpenAPI (${response.status})`);
  }
  return response.json();
}

async function serviceFolder(service) {
  const document = await loadOpenApi(service.slug);
  const items = [];
  for (const [path, pathItem] of Object.entries(document.paths ?? {})) {
    for (const method of ["get", "post", "put", "patch", "delete"]) {
      if (pathItem[method]) {
        items.push(operationRequest(service, path, method, pathItem[method]));
      }
    }
  }
  if (service.slug === "auth") {
    items.push(simpleRequest({
      name: "Start Google sign in",
      url: "{{gatewayUrl}}/oauth2/authorization/google",
      description: "Starts the browser-based Google OAuth2/OIDC authorization flow through the API Gateway. The Google client and redirect URI must be configured before use.",
    }));
  }
  return { name: service.name, item: items };
}

function simpleRequest({
  name,
  method = "GET",
  url,
  authenticated = false,
  description,
}) {
  return {
    name,
    request: {
      method,
      auth: authenticated ? undefined : { type: "noauth" },
      header: [],
      url,
      description: [
        description,
        "",
        "cURL",
        "```bash",
        curlFor({ method, url, authenticated }),
        "```",
      ].join("\n"),
    },
  };
}

const platformFolder = {
  name: "00 - Platform and Discovery",
  item: [
    simpleRequest({
      name: "Gateway health",
      url: "{{gatewayUrl}}/actuator/health",
      description: "Checks the API Gateway health endpoint.",
    }),
    simpleRequest({
      name: "Eureka registered applications",
      url: "{{gatewayUrl}}/eureka/apps",
      authenticated: true,
      description: "Lists the applications currently registered in Eureka.",
    }),
  ],
};

const openApiSlugs = [
  "api-gateway",
  "auth",
  "config",
  "user",
  "restaurant",
  "menu",
  "order",
  "delivery",
  "notification",
  "sms",
];

const openApiFolder = {
  name: "10 - OpenAPI Documents",
  item: openApiSlugs.map((slug) =>
    simpleRequest({
      name: `${slug} OpenAPI JSON`,
      url: `{{gatewayUrl}}/api/openapi/${slug}`,
      description: `Returns the live ${slug} OpenAPI document through the Gateway.`,
    }),
  ),
};

const generatedFolders = await Promise.all(services.map(serviceFolder));
const collection = {
  info: {
    _postman_id: "4cc1a6de-5d23-4ded-8d4c-5e2609fbd001",
    name: "Food Delivery Platform - Complete Local APIs",
    description:
      "Generated from the live Springdoc documents. Run Login and store JWT first. Every request description contains a copy-ready cURL example.",
    schema:
      "https://schema.getpostman.com/json/collection/v2.1.0/collection.json",
  },
  auth: {
    type: "bearer",
    bearer: [{ key: "token", value: "{{accessToken}}", type: "string" }],
  },
  variable: variables.map(([key, value]) => ({ key, value })),
  item: [platformFolder, ...generatedFolders, openApiFolder],
};

function removeUndefined(value) {
  if (Array.isArray(value)) return value.map(removeUndefined);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([, item]) => item !== undefined)
        .map(([key, item]) => [key, removeUndefined(item)]),
    );
  }
  return value;
}

await writeFile(
  outputPath,
  `${JSON.stringify(removeUndefined(collection), null, 2)}\n`,
  "utf8",
);
console.log(`Generated ${outputPath}`);
