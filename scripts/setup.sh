#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

corepack enable
corepack prepare --activate

pnpm install --frozen-lockfile

pnpm --filter @repo/db exec prisma generate

# Applies already-committed migrations to the target database. This is a
# deliberate, reviewed action for cloud/CI environments — never run
# automatically. Uncomment when you intend to deploy migrations, with
# DATABASE_URL pointed at the target (direct/unpooled) database.
# pnpm --filter @repo/db exec prisma migrate deploy
