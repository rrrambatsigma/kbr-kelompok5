#!/bin/sh
set -eu

if [ ! -d /data/Data-0001 ]; then
  echo "Memuat ontology ke TDB2..."
  java -cp /opt/fuseki/fuseki-server.jar tdb2.tdbloader \
    --loc /data \
    /app/ontology/ontology_md_inferred.ttl
fi

exec java -Xmx2g -cp /opt/fuseki/fuseki-server.jar \
  org.apache.jena.fuseki.main.cmds.FusekiServerCmd \
  --config /app/config.ttl \
  --port=3030
