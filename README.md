# It runs on jdk-21.0.11 and apache-maven-3.9.16

# 🍽️ Full-Backend-application

A **production-ready Food Delivery Platform Backend** built using **Spring Boot Microservices** following cloud-native
and enterprise architecture principles. The project demonstrates secure authentication, service discovery, centralized
configuration, event-driven communication, caching, containerization, and scalable deployment.

---

## 🚀 Features

- 🔐 JWT Authentication & Role-Based Authorization (ADMIN, CUSTOMER, RIDER)
- 🌐 Spring Cloud API Gateway
- 🔍 Netflix Eureka Service Discovery
- ⚙️ Spring Cloud Config Server
- 🗄️ PostgreSQL Database
- ⚡ Redis Caching
- 📨 Apache Kafka Event Streaming
- 📄 Swagger / OpenAPI Documentation
- 🐳 Docker & Docker Compose Support
- 🧪 Unit & Integration Testing
- ☁️ Cloud Deployment Ready

---

## 🛠️ Tech Stack

| Category          | Technologies                     |
|-------------------|----------------------------------|
| Language          | Java 21                          |
| Framework         | Spring Boot 3.x, Spring Cloud    |
| Security          | Spring Security, JWT             |
| Database          | PostgreSQL                       |
| Cache             | Redis                            |
| Messaging         | Apache Kafka                     |
| Service Discovery | Netflix Eureka                   |
| API Gateway       | Spring Cloud Gateway             |
| Configuration     | Spring Cloud Config              |
| Documentation     | Swagger (OpenAPI)                |
| Testing           | JUnit 5, Mockito                 |
| Containerization  | Docker, Docker Compose           |
| CI/CD             | GitHub Actions                   |
| Monitoring        | Prometheus, Grafana *(Optional)* |
| Logging           | Loki / ELK *(Optional)*          |

---

## 📦 Microservices

- 🔐 Authentication Service
- 👤 User Service
- 🍴 Restaurant Service
- 🛒 Order Service
- 🚚 Delivery Service
- 🔔 Notification Service
- 🌐 API Gateway
- 🔍 Eureka Server
- ⚙️ Config Server

---

## 👥 User Roles

### 👨‍💼 Admin

- Manage Users
- Manage Riders
- Monitor Services
- API Testing Console
- System Administration

### 👤 Customer

- Register & Login
- Browse Restaurants
- Place Orders
- Track Orders
- Order History

### 🛵 Rider

- View Assigned Orders
- Update Delivery Status
- Delivery History

---

## 📁 Project Structure

```text
Full-Backend-application/
├── api-gateway/
├── config-server/
├── discovery-server/
├── auth-service/
├── user-service/
├── restaurant-service/
├── order-service/
├── delivery-service/
├── notification-service/
├── docker-compose.yml
└── README.md
```

---

## ▶️ Getting Started

### Clone Repository

```bash
git clone https://github.com/<username>/Full-Backend-application.git
cd Full-Backend-application
```

### Start Infrastructure

```bash
docker-compose up -d
```

### Run Services

Start services in the following order:

1. Config Server
2. Eureka Server
3. API Gateway
4. Remaining Microservices

---

## 📖 API Documentation

After starting the services:

```
http://localhost:<port>/swagger-ui/index.html
```

---

## 🧪 Testing

Run tests using:

```bash
mvn test
```

---

## ☁️ Deployment

The project is ready to deploy on:

- Oracle Cloud
- AWS
- Azure
- Google Cloud Platform
- Render

---

## 📌 Future Enhancements

- Payment Integration
- Live Order Tracking
- Notification Service Enhancements
- Kubernetes Deployment
- Distributed Tracing
- Admin Dashboard
- Analytics & Reporting

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome.

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Open a Pull Request

---

## 📄 License

This project is licensed under the **MIT License**.

---

### ⭐ If you found this project helpful, consider giving it a Star!