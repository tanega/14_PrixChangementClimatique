#!/bin/bash
#
geojson_filepath="public/geojson/communes.geojson"
pmtiles_filepath="public/pmtiles/communes.pmtiles"

# Ensure output directories exist
mkdir -p "${PWD}/public/geojson" "${PWD}/public/pmtiles"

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

echo "All data files ready!"
