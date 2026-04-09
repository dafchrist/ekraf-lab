#!/usr/bin/env bash
set -euo pipefail

APP_NAME="${APP_NAME:-ekraf-lab}"
APP_DIR="${APP_DIR:-/home/deployer/apps/ekraf-lab}"
APP_URL="${1:-${APP_URL:-}}"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

ok() { printf "${GREEN}✓${NC} %s\n" "$1"; }
warn() { printf "${YELLOW}!${NC} %s\n" "$1"; }
err() { printf "${RED}✗${NC} %s\n" "$1"; }

section() {
  printf "\n%s\n" "== $1 =="
}

check_file() {
  local path="$1"
  local label="$2"
  if [[ -f "$path" ]]; then
    ok "$label: $path"
  else
    err "$label tidak ditemukan: $path"
  fi
}

section "App Directory"
if [[ -d "$APP_DIR" ]]; then
  ok "App directory ada: $APP_DIR"
else
  err "App directory tidak ditemukan: $APP_DIR"
  exit 1
fi

cd "$APP_DIR"

section "Environment"
check_file ".env.local" ".env.local"

missing_env=0
for key in NEXT_PUBLIC_SUPABASE_URL NEXT_PUBLIC_SUPABASE_ANON_KEY SUPABASE_SERVICE_ROLE_KEY; do
  if grep -q "^${key}=" .env.local 2>/dev/null; then
    ok "Env tersedia: $key"
  else
    err "Env belum diisi: $key"
    missing_env=1
  fi
done

if [[ "$missing_env" -eq 1 ]]; then
  warn "Ada env yang belum lengkap. Login/auth dapat gagal."
fi

section "Build Artifacts"
if [[ -d ".next" ]]; then
  ok "Folder build .next tersedia"
else
  warn "Folder .next belum ada. Jalankan npm run build"
fi

check_file "package.json" "package.json"
check_file "deploy/PRODUCTION_CHECKLIST.md" "Production checklist"

section "PM2"
if command -v pm2 >/dev/null 2>&1; then
  if pm2 list >/tmp/ekraf-pm2-list.txt 2>/tmp/ekraf-pm2-list.err; then
    ok "PM2 dapat diakses"
    if grep -q "$APP_NAME" /tmp/ekraf-pm2-list.txt; then
      ok "Process PM2 ditemukan: $APP_NAME"
    else
      warn "Process PM2 tidak ditemukan dengan nama: $APP_NAME"
    fi
  else
    warn "Tidak bisa membaca PM2 (permission/user berbeda). Jalankan script ini dengan user yang menjalankan PM2."
    warn "Detail: $(tr '\n' ' ' < /tmp/ekraf-pm2-list.err | cut -c1-220)"
  fi
else
  warn "PM2 tidak terpasang di PATH"
fi

section "Supabase URL (from env)"
supabase_url="$(grep '^NEXT_PUBLIC_SUPABASE_URL=' .env.local 2>/dev/null | head -n1 | cut -d= -f2- || true)"
if [[ -n "$supabase_url" ]]; then
  ok "NEXT_PUBLIC_SUPABASE_URL: $supabase_url"
else
  warn "NEXT_PUBLIC_SUPABASE_URL belum terbaca"
fi

section "HTTP/CSP Check"
if [[ -n "$APP_URL" ]]; then
  if command -v curl >/dev/null 2>&1; then
    headers_file="/tmp/ekraf-health-headers.txt"
    if curl -sS -I "$APP_URL" >"$headers_file"; then
      ok "HTTP HEAD berhasil: $APP_URL"
      if grep -qi '^content-security-policy:' "$headers_file"; then
        ok "Header CSP terdeteksi"
      else
        warn "Header CSP tidak terdeteksi"
      fi
      if [[ -n "$supabase_url" ]]; then
        supabase_host="$(printf '%s' "$supabase_url" | sed -E 's#https?://##' | sed -E 's#/.*$##')"
        if grep -qi "$supabase_host" "$headers_file"; then
          ok "Host Supabase muncul di header (kemungkinan CSP/connect-src): $supabase_host"
        else
          warn "Host Supabase tidak terlihat di header HEAD. Cek connect-src CSP jika OTP login gagal."
        fi
      fi
    else
      warn "Gagal curl ke $APP_URL"
    fi
  else
    warn "curl tidak tersedia"
  fi
else
  warn "Lewati cek HTTP/CSP (beri URL sebagai argumen, contoh: ./deploy/health-check.sh https://lab.ekrafdibjn.id)"
fi

section "Reminder"
printf "%s\n" "- Untuk issue OTP rate limiting Supabase: cek user menekan 'Kirim OTP' berulang terlalu cepat, dan cek konfigurasi Auth di Supabase."
printf "%s\n" "- Aplikasi sudah punya cooldown resend OTP di UI, tetapi limit akhir tetap ditentukan oleh Supabase."

ok "Health check selesai"
