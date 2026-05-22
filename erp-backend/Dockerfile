# ─────────────────────────────────────────────────────────────
# STAGE 1: BUILD  (usa Maven para compilar el .jar)
# ─────────────────────────────────────────────────────────────
FROM maven:3.9-eclipse-temurin-17 AS build

WORKDIR /app

# Copiamos el pom.xml primero para aprovechar cache de capas
COPY pom.xml .
RUN mvn dependency:go-offline -B

# Copiamos el código fuente y compilamos
COPY src ./src
RUN mvn clean package -DskipTests -B

# ─────────────────────────────────────────────────────────────
# STAGE 2: RUNTIME  (imagen final liviana solo con JRE)
# ─────────────────────────────────────────────────────────────
FROM eclipse-temurin:17-jre-alpine

WORKDIR /app

# Usuario no-root por seguridad
RUN addgroup -S erp && adduser -S erp -G erp
USER erp

# Copiamos solo el .jar generado en el stage anterior
COPY --from=build /app/target/erp-backend-1.0.0.jar app.jar

EXPOSE 8080

# JVM tuning para contenedores
ENTRYPOINT ["java", \
  "-Xms256m", \
  "-Xmx512m", \
  "-XX:+UseContainerSupport", \
  "-Djava.security.egd=file:/dev/./urandom", \
  "-jar", "app.jar"]
