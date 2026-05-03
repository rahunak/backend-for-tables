#!/bin/sh
set -e

echo "Running migrations..."
node migrate.js

echo "Starting application..."
exec node server.js
