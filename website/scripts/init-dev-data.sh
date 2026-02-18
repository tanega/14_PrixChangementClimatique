#!/bin/bash
#
geojson_filepath="public/geojson/communes.geojson"
pmtiles_filepath="public/pmtiles/communes.pmtiles"
parquet_filepath="public/parquet/communes.parquet"

# Ensure output directories exist
mkdir -p "${PWD}/public/geojson" "${PWD}/public/pmtiles" "${PWD}/public/parquet"

# Download GeoJSON if not present
if [[ ! -f "${PWD}/${geojson_filepath}" ]]; then
    echo "Loading french local cities GeoJSON from opendatasoft public hub...."
    if ! curl -o "${PWD}/${geojson_filepath}" -L "https://public.opendatasoft.com/api/explore/v2.1/catalog/datasets/georef-france-commune/exports/geojson?lang=fr&timezone=Europe%2FBerlin"; then
        echo "Error downloading GeoJSON"
        exit 1
    fi
else
    echo "GeoJSON already present, skipping download."
fi

# Generate PMTiles if not present
if [[ ! -f "${PWD}/${pmtiles_filepath}" ]]; then
    echo "Generating french local cities PMTiles from GeoJSON file with tippecanoe ..."
    tippecanoe -zg -o "${PWD}/${pmtiles_filepath}" --coalesce-densest-as-needed --extend-zooms-if-still-dropping "${PWD}/${geojson_filepath}"
    echo "PMTiles generation successful!"
else
    echo "PMTiles already present, skipping generation."
fi

# Generate GeoParquet if not present
if [[ ! -f "${PWD}/${parquet_filepath}" ]]; then
    echo "Generating GeoParquet from GeoJSON with duckdb ..."
    duckdb -c "
        INSTALL spatial;
        LOAD spatial;
        COPY (
            SELECT * FROM ST_Read('${PWD}/${geojson_filepath}')
        ) TO '${PWD}/${parquet_filepath}' (FORMAT PARQUET);
    "
    echo "GeoParquet generation successful!"
else
    echo "GeoParquet already present, skipping generation."
fi

echo "All data files ready!"
