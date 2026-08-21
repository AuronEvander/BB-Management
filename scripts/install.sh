#!/usr/bin/env bash
# Idempotent dependency setup for the BB-Management dev environment.
# Safe to run repeatedly: it refreshes the Python venv and Node modules.
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

# The default base image ships Python 3.12 but not the venv module.
# Install it once (idempotent) so `python3 -m venv` can bootstrap pip.
if ! dpkg -s python3.12-venv >/dev/null 2>&1; then
  echo "==> Installing python3.12-venv system package"
  sudo apt-get update -qq
  sudo apt-get install -y -qq python3.12-venv
fi

echo "==> Setting up Python backend"
if [ ! -d backend/.venv ]; then
  python3 -m venv backend/.venv
fi
# shellcheck disable=SC1091
source backend/.venv/bin/activate
python -m pip install --upgrade pip >/dev/null
pip install -r backend/requirements.txt
deactivate

echo "==> Setting up Node frontend"
cd frontend
if [ -f package-lock.json ]; then
  npm ci
else
  npm install
fi

echo "==> Install complete"
