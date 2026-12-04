FROM maven:3.9-eclipse-temurin-21 AS build

WORKDIR /app

COPY 06_backend/reasoning-api/pom.xml ./
RUN mvn -B -q dependency:go-offline

COPY 06_backend/reasoning-api/src ./src
RUN mvn -B -q -DskipTests package

FROM eclipse-temurin:21-jre AS runtime

WORKDIR /app

ENV SERVER_ADDRESS=0.0.0.0
ENV SERVER_PORT=8082
ENV ONTOLOGY_FILE_PATH=/app/data/ontology_md_inferred.ttl
ENV ONTOLOGY_FAIL_FAST=true

COPY --from=build /app/target/*.jar ./app.jar
COPY 04_ontology/ontology_md_inferred.ttl ./data/ontology_md_inferred.ttl

EXPOSE 8082

ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "/app/app.jar"]
