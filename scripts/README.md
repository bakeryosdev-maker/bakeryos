# Scripts

Automation scripts for BakeryOS development, deployment, and maintenance.

## Available Scripts

| Script                     | Description                               |
| -------------------------- | ----------------------------------------- |
| `bootstrap.sh`             | Initialize a fresh development environment |
| `setup-hooks.sh`           | Install git hooks                         |
| `db-seed.sh`               | Seed database with sample data            |
| `docker-dev.sh`            | Start development infrastructure (DB, etc.) |
| `release.sh`               | Create a new release                      |
| `clean.sh`                 | Clean all build artifacts                 |
| `generate-types.sh`        | Generate TypeScript types from Supabase   |

## Usage

```bash
# From the project root
./scripts/bootstrap.sh
./scripts/db-seed.sh
./scripts/docker-dev.sh
```

## Conventions

- Scripts should be idempotent where possible
- Use `set -euo pipefail` in shell scripts
- Log output with timestamps
- Support `--help` flag
