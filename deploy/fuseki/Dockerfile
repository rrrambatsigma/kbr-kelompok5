FROM eclipse-temurin:21-jre

WORKDIR /app

ADD https://archive.apache.org/dist/jena/binaries/apache-jena-fuseki-6.2.0.tar.gz /tmp/fuseki.tar.gz
RUN mkdir -p /opt/fuseki \
    && tar -xzf /tmp/fuseki.tar.gz --strip-components=1 -C /opt/fuseki \
    && rm -f /tmp/fuseki.tar.gz

COPY 04_ontology/ontology_md_inferred.ttl /app/ontology/ontology_md_inferred.ttl
COPY deploy/fuseki/config.ttl /app/config.ttl
COPY deploy/fuseki/load-and-run.sh /app/load-and-run.sh
RUN sed -i 's/\r$//' /app/load-and-run.sh && chmod +x /app/load-and-run.sh

VOLUME ["/data"]
EXPOSE 3030

ENTRYPOINT ["/app/load-and-run.sh"]
