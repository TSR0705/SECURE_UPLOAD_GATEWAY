#!/usr/bin/env bash
# Installs a daily local backup (PostgreSQL dump + MinIO data + secrets) that keeps the newest 7
# scheduled backups in /var/backups/sug. Usage: sudo bash install-backup.sh
# The backups stay on the VM's disk: they protect against mistakes and bad updates, not against
# losing the VM. Copy one off the VM regularly (see docs/operations/FREE_TIER_OPERATIONS.md).
set -euo pipefail
cd "$(dirname "$0")"
[ "$(id -u)" -eq 0 ] || { echo "Run with sudo." >&2; exit 1; }
DIR="$(pwd)"
cat > /etc/systemd/system/sug-backup.service <<UNIT
[Unit]
Description=SUG: local backup (database, objects, secrets)
After=docker.service
Requires=docker.service
[Service]
Type=oneshot
Environment=SUG_BACKUP_KEEP=7
ExecStart=/bin/bash ${DIR}/backup.sh
Nice=10
IOSchedulingClass=idle
UNIT
cat > /etc/systemd/system/sug-backup.timer <<'UNIT'
[Unit]
Description=SUG: daily local backup
[Timer]
OnCalendar=*-*-* 03:30:00
# The VM stops itself when idle; a backup missed while it was stopped runs after the next start.
Persistent=true
RandomizedDelaySec=10min
[Install]
WantedBy=timers.target
UNIT
systemctl daemon-reload
systemctl enable --now sug-backup.timer
systemctl list-timers sug-backup.timer --no-pager | head -3
