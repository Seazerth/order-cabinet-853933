#!/usr/bin/env bash
set -euo pipefail

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$APP_DIR"

echo "==> Проверяем наличие учебного PDF..."
test -f public/materials/invoice-demo.pdf

echo "==> Собираем и запускаем контейнер..."
docker compose up -d --build

echo "==> Ждём healthcheck..."
for i in $(seq 1 15); do
  if curl -fsS http://127.0.0.1:8088/healthz >/dev/null 2>&1; then
    echo "OK: сервис отвечает на http://127.0.0.1:8088"
    break
  fi
  sleep 1
done

echo "==> Проверяем отдачу PDF (Content-Type и HTTP-код)..."
curl -sSI http://127.0.0.1:8088/materials/invoice-demo.pdf | grep -iE "^(HTTP/|content-type:|content-length:)"
