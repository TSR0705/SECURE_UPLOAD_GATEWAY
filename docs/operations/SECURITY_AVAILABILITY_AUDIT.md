# Security and availability audit

Done on 14 December 2026 from the repository, the live website, the Vercel dashboard, the Google
Cloud console and GitHub. The Azure portal and AWS were not accessible on that date (see
[CLOUD_INVENTORY.md](CLOUD_INVENTORY.md)), so nothing here was checked on the VM itself.

This audit covers operations: uptime, recovery, cost and exposed credentials. The upload
pipeline's own threat model is in [docs/threat-model.md](../threat-model.md). File validation
and malware scanning were not changed. SUG lowers the risk from uploaded files; it does not
detect every malware family or stop every attack.

## Findings

Status: **Fixed** = changed in the repository and tested. **Needs approval** = I can make the
change but it touches production or a cloud account. **Open** = recorded, no change made.

| #   | Finding                                                               | Severity | Status                                  |
| --- | --------------------------------------------------------------------- | -------- | --------------------------------------- |
| 1   | The whole backend runs on one VM                                      | High     | Open (accepted for a student project)   |
| 2   | The backend is off most of the time and starting it is manual         | High     | Code ready; needs approval              |
| 3   | When the backend is off, each website request waited about 11 seconds | Medium   | Fixed                                   |
| 4   | Backups are manual and stay on the VM's own disk                      | High     | Partly fixed; needs approval to install |
| 5   | Slow or idle connections could tie up Caddy                           | Medium   | Fixed; needs approval to deploy         |
| 6   | Old Docker images pile up on the 64 GB disk                           | Low      | Fixed; needs approval to deploy         |
| 7   | Only ClamAV has a memory limit                                        | Medium   | Open: needs measurements from the VM    |
| 8   | The promotion container has no health check                           | Low      | Open                                    |
| 9   | A production dependency had a known moderate vulnerability            | Medium   | Fixed                                   |
| 10  | Long-lived AWS access keys exist for an unused account                | Medium   | Needs approval                          |
| 11  | CI runs had no time limit and old runs were not cancelled             | Low      | Fixed                                   |
| 12  | The dashboard also runs on the VM, duplicating Vercel                 | Low      | Needs approval                          |
| 13  | The API's auth database pool and request timeouts use defaults        | Low      | Open (not changed on purpose)           |

### 1. One VM runs everything

Caddy, the API, scanners, PostgreSQL and MinIO share one 2 vCPU / 4 GB VM. If the VM or its disk
fails, the backend is down until it is rebuilt from a backup. A second VM or managed services
would cost money, so this stays as it is. Recovery depends on finding 4.

### 2. The backend is usually off

`idle-stop.sh` deallocates the VM after 120 minutes with no `/api/v1/` requests. This saves the
student credit, but nothing starts it again: someone has to press Start in the Azure portal, and
the containers then need a few minutes to become healthy (ClamAV loads its signatures first).
On 14 December 2026 the backend did not answer at all.

**Change (15 December 2026, not deployed):** wake on request. When the Vercel dashboard cannot
reach the VM, it starts it through Azure, signing in with Vercel's per-request OIDC token and a
federated credential (no stored secret). The Azure identity can only read and start this VM. The
proxy no longer forwards that OIDC token to the gateway. Setup and cost limits are in
[FREE_TIER_OPERATIONS.md](FREE_TIER_OPERATIONS.md#wake-on-request).

**Tested:** 6 new unit tests (token exchange, start call, cooldown, Azure refusal, missing token or
invalid VM id, no wake on other errors); dashboard tests 41 passed; production build passes. A
real start against Azure has not been run: it needs the Azure setup first.

### 3. Website requests hung while the backend was off

**Before:** every console request and every sign-in waited for the TCP connection to the VM to
time out. Measured on the live site: 503 after 10,781 ms (`UND_ERR_CONNECT_TIMEOUT`). Each wait
also kept a Vercel function running.

**Change:** `apps/dashboard/src/lib/api/upstream-breaker.ts`. When a request fails because the
backend could not be reached (connect timeout, connection refused, DNS failure, host or network
unreachable), the dashboard answers the next requests at once with 503 and `retry-after: 15` for
15 seconds, then tries the backend again. Other errors, such as a connection that drops in the
middle of a response, do not trigger it. It is used by the API proxy
(`src/app/api/v1/[...path]/route.ts`) and the sign-in and token-refresh routes
(`src/app/api/auth/login/route.ts`, `refresh/route.ts`). Sign-out is unchanged.

**Tested:** two new unit tests in `tests/unit/proxy-route.test.ts` (dashboard tests: 35 passed).
A production build pointed at an address that does not answer returned 503 in 0.004 to 0.006 s
for the second and third requests, with `retry-after: 15`. The first request in that test
failed fast too, because the test machine rejects that address immediately; on Vercel the first
request will still take about 11 seconds.

**Limits:** the 15-second memory is per server instance. Vercel may run several instances, and
each one learns separately. The state holds no user data, so it cannot leak between tenants.

### 4. Backups

**Before:** `backup.sh` makes a PostgreSQL dump, a MinIO archive and a copy of the secrets, but
only when someone runs it, and it writes to `/var/backups/sug` on the same disk.

**Change:**

- `infrastructure/deploy/install-backup.sh` (new) installs a systemd timer that runs `backup.sh`
  daily at 03:30 with low CPU and disk priority. `Persistent=true` runs a missed backup after
  the next start, because the VM is often off at 03:30.
- `backup.sh` keeps the newest 7 scheduled backups and deletes older scheduled ones. Backups made
  by hand are never deleted. If a backup fails, the script stops before deleting anything.

**Tested:** `bash -n` and ShellCheck pass. The retention step was run against dummy folders:
8 scheduled and 2 manual folders became 3 scheduled (with the limit set to 3) and 2 manual.

**Not done:** the timer is not installed on the VM (needs approval: it is a change to
production). The backups still stay on the VM's disk, so they do not survive the loss of the VM
or the subscription. A copy has to be taken off the VM by hand; see
[FREE_TIER_OPERATIONS.md](FREE_TIER_OPERATIONS.md#backups). A failed run can leave a partial
folder that the retention step does not remove; check `/var/backups/sug` now and then. Each
backup contains the encryption key, so anyone who has a backup can decrypt the stored files.

### 5. Caddy connection timeouts

**Before:** Caddy used its defaults, with no limit on how long a client may take to send request
headers.

**Change:** `infrastructure/deploy/Caddyfile` sets `read_header 15s` and `idle 2m`. Request
bodies are not time-limited, so slow uploads still work; their size is limited by the existing
`request_body` rule.

**Tested:** `caddy validate` with Caddy 2.10.2 says "Valid configuration". The adapted JSON shows
`read_header_timeout` 15 s and `idle_timeout` 120 s. `caddy fmt` makes no changes. Not deployed.

### 6. Disk space after updates

**Change:** `infrastructure/deploy/update.sh` now removes dangling images and build cache older
than 7 days after the new containers start. Images in use and named volumes (database, MinIO)
are not touched.

**Tested:** `bash -n` and ShellCheck pass. Not run on the VM.

### 7. Memory limits

Only ClamAV has a limit (3072M). On a 4 GB VM, a memory spike in one container can make the
kernel stop another one. Limits need real usage numbers (`docker stats`) from the running VM;
guessed limits could stop healthy containers. Not changed.

### 8. Promotion has no health check

`services/promotion` has no `HEALTHCHECK` and no compose health check. If it hangs, Docker does
not restart it. Its job leases are recovered by the reaper within about 5 minutes once it
restarts. Adding a check needs an endpoint or heartbeat in the service; not changed in this
pass.

### 9. Dependency vulnerability

**Before:** `pnpm audit --prod` reported 1 moderate issue, GHSA-7cfw-w2rf-f3jc (regular
expression denial of service in `fast-xml-parser`, pulled in by `@google-cloud/storage`).

**Change:** the override in `pnpm-workspace.yaml` now requires `fast-xml-parser` 5.12.1;
`pnpm-lock.yaml` updated.

**Tested:** `pnpm audit --prod` reports "No known vulnerabilities found". The full audit
(including development tools) still lists 6 moderate issues in development-only packages.

### 10. AWS bootstrap keys

The AWS account is borrowed and not used by the live system. Its bootstrap IAM users have
long-lived access keys, stored in the laptop's git-ignored `secrets/aws/` folder. A repository
scan for key patterns found only a code comment and the documented AWS example key
`AKIAIOSFODNN7EXAMPLE` in a test. If the laptop or that folder leaks, the keys work until
someone deletes them.

**Needs approval:** deactivate or delete those access keys, or remove the AWS resources
entirely. Both are changes to a cloud account and cannot be undone by me. Requires an AWS
sign-in by you.

### 11. CI limits

**Change:** `.github/workflows/ci.yml` cancels a running CI job when a newer commit arrives on
the same branch, and stops any job after 30 minutes. Recent runs took 3 to 4.5 minutes.

**Tested:** the file parses as YAML and passes Prettier. It takes effect on the next push.

### 12. Duplicate dashboard on the VM

The `dashboard` container serves the same app that Vercel serves, using memory on the 4 GB VM.
Removing it would change what the Azure address shows, so it is listed for your approval and
not changed.

### 13. Defaults left in place

- The API's authentication database pool uses `pg`'s default of 10 connections. PostgreSQL's
  default limit is 100, so this is not a problem at the current size.
- Fastify's request timeouts are not set. A timeout on whole requests would also cut off slow
  uploads. Caddy's header timeout (finding 5) covers the slow-header case instead.

## Checked and fine

- Inbound network: only 80 and 443 are open on the VM; no SSH.
- The VM can only read and deallocate itself (custom role); no keys are stored on it for that.
- The four SUG application containers (api, scanner, promotion, dashboard) run as a non-root
  user with read-only file systems, all Linux capabilities dropped and `no-new-privileges`.
  Caddy, PostgreSQL, MinIO and ClamAV use their images' own settings. The scanner's only
  network has no internet access.
- Secrets reach containers as Docker secrets, not environment variables.
- Container logs rotate at 10 MB, 5 files per container.
- API, scanner, promotion and replication stop cleanly on SIGTERM and SIGINT. Stuck jobs are
  reclaimed within about 5 minutes.
- Rate limits exist: 100 requests per minute per IP, 600 per user, 10 per minute on register,
  login and refresh.
- Private pages on the website (`/login`, `/overview`, `/console` and others) send
  `X-Robots-Tag: noindex, nofollow`.
- No secrets were found in the repository.
