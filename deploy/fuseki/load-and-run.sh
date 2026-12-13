#!/bin/sh
set -eu

# Dataset TDB2 disimpan di volume persisten. Load ulang hanya saat ontology
# berubah, supaya ontology baru tidak diam-diam memakai dataset lama.
ONTOLOGY=/app/ontology/ontology_md_inferred.ttl
DATA_DIR=/data
STAMP="$DATA_DIR/ontology.sha256"

want=$(sha256sum "$ONTOLOGY" | awk '{print $1}')
have=""
if [ -f "$STAMP" ]; then
  have=$(cat "$STAMP")
fi

if [ ! -d "$DATA_DIR/Data-0001" ] || [ "$have" != "$want" ]; then
  echo "Memuat ontology ke TDB2 (checksum $want)..."
  rm -rf "$DATA_DIR/Data-0001" "$DATA_DIR/tdb.lock"
  java -cp /opt/fuseki/fuseki-server.jar tdb2.tdbloader --loc "$DATA_DIR" "$ONTOLOGY"
  echo "$want" > "$STAMP"
else
  echo "Dataset TDB2 sudah memakai ontology $want"
fi

exec java -Xmx2g -cp /opt/fuseki/fuseki-server.jar \
  org.apache.jena.fuseki.main.cmds.FusekiServerCmd \
  --config /app/config.ttl \
  --port=3030
