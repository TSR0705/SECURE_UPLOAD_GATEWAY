# Cloud inventory

Checked on 14 December 2026. Each row says how it was checked. "Not verified" means I could not
see it on that date. It does not mean the resource is gone or unused.

## Summary

| Provider                   | What SUG uses it for                             | Live system depends on it? | Spending risk                                                                         |
| -------------------------- | ------------------------------------------------ | -------------------------- | ------------------------------------------------------------------------------------- |
| Vercel (Hobby)             | Public website and operator console              | Yes                        | None found. Hobby has no billing; going over a limit pauses that feature for 30 days. |
| Azure (Azure for Students) | Backend: API, scanners, database, object storage | Yes                        | Uses the $100 student credit. See [Azure](#azure).                                    |
| AWS (borrowed account)     | Early S3 and IAM work from Track 4               | No                         | Low, but not verified on this date. Two budgets exist.                                |
| Google Cloud               | Early Cloud Storage and Workload Identity work   | No                         | None found for SUG. Billing is disabled on the SUG project.                           |
| GitHub                     | Code, CI (Actions), Dependabot                   | CI only                    | None. The repository is public; Actions minutes on public repositories are free.      |

## Vercel

Checked in the Vercel dashboard (usage page, last 30 days) and by requesting live pages.

| Item              | Value                                                     |
| ----------------- | --------------------------------------------------------- |
| Team / project    | `tanmaysingh8246-gmailcoms-projects` / `sug-dashboard`    |
| Plan              | Hobby                                                     |
| Root directory    | `apps/dashboard`                                          |
| Production branch | `main`. Preview deployments come from `frontend`.         |
| Domain            | `sug-dashboard.vercel.app` only. No custom domain.        |
| Backend address   | `SUG_API_URL` environment variable (value not shown here) |

Usage in the last 30 days, compared with the Hobby limits from
[Vercel's Hobby plan page](https://vercel.com/docs/plans/hobby):

| Meter                | Used        | Hobby limit                  | Share used |
| -------------------- | ----------- | ---------------------------- | ---------- |
| Fast data transfer   | 282.44 MB   | 100 GB                       | 0.3%       |
| Fast origin transfer | 39.79 MB    | 10 GB                        | 0.4%       |
| CDN requests         | 11.1K       | 1,000,000                    | 1.1%       |
| Function invocations | 1.7K        | 1,000,000                    | 0.2%       |
| Provisioned memory   | 0.67 GB-hrs | 360 GB-hrs                   | 0.2%       |
| Active CPU           | 3 min 23 s  | 4 CPU-hrs                    | 1.4%       |
| Build CPU            | 1 h 52 min  | No build-minute limit listed | n/a        |
| Deployment storage   | 410.53 MB   | Not listed on the plan page  | n/a        |

Build CPU is the largest meter. Every push to `main` or `frontend` rebuilds the site, including
pushes that change only documentation. `apps/dashboard/vercel.json` now skips those builds (see
[FREE_TIER_OPERATIONS.md](FREE_TIER_OPERATIONS.md#vercel)).

Vercel's Hobby page does not mention commercial use. I did not find a restriction there, but
that is not confirmation that commercial use is allowed. Check Vercel's terms before charging
customers.

## Azure

The portal was not available to me on 14 December 2026: the sign-in stopped at the account
picker. The facts below come from the deploy scripts in `infrastructure/deploy/`, earlier
project records, and live requests. **Power state, current cost and remaining credit are not
verified.**

| Item                   | Value                                                                                      | Source                                 |
| ---------------------- | ------------------------------------------------------------------------------------------ | -------------------------------------- |
| Subscription           | Azure for Students, $100 credit                                                            | Project records                        |
| Credit expiry          | 30 November 2027                                                                           | Project records                        |
| Resource group         | `sug-rg`, Malaysia West                                                                    | Project records                        |
| Virtual machine        | `sug-vm`, Standard_B2als_v2 (2 vCPU, 4 GB RAM) plus 4 GB swap                              | Project records                        |
| OS disk                | 64 GB Standard SSD                                                                         | Project records                        |
| Public IP              | Static. DNS name `sug-gateway-4321.malaysiawest.cloudapp.azure.com`                        | Project records, live request          |
| Network security group | Inbound 80 and 443 only. No SSH. Admin uses `az vm run-command`.                           | Project records                        |
| Managed identity       | System-assigned, custom role "SUG VM self-stop" (read and deallocate this VM only)         | `idle-stop.sh`                         |
| Idle auto-stop         | Deallocates the VM after 120 minutes with no `/api/v1/` requests, checked every 15 minutes | `idle-stop.sh`, `install-idle-stop.sh` |

### Containers on the VM

From `infrastructure/deploy/docker-compose.yml`. Every long-running container restarts with the
VM (`restart: unless-stopped`).

| Container | Purpose                                                     | Health check | Memory limit |
| --------- | ----------------------------------------------------------- | ------------ | ------------ |
| caddy     | HTTPS, reverse proxy, access log                            | n/a          | none         |
| dashboard | Copy of the website; Vercel serves the same app             | yes          | none         |
| api       | Upload API, auth, policies                                  | yes          | none         |
| scanner   | Format checks, YARA-X, archive checks                       | yes          | none         |
| promotion | Copies clean files to the clean bucket                      | **none**     | none         |
| clamav    | Antivirus engine and signatures                             | yes          | 3072M        |
| postgres  | PostgreSQL 18 database                                      | yes          | none         |
| minio     | S3-compatible object storage (quarantine and clean buckets) | yes          | none         |

### Live state on 14 December 2026

Requests were sent from the browser on the `sug-dashboard.vercel.app` page.

| Request                                                         | Result                                               |
| --------------------------------------------------------------- | ---------------------------------------------------- |
| `GET /api/health` (Vercel)                                      | 200                                                  |
| `GET /api/v1/console/policy-presets` (through Vercel to the VM) | 503 after 10,781 ms, cause `UND_ERR_CONNECT_TIMEOUT` |

The backend did not answer. That matches a deallocated VM (the idle auto-stop), but I could not
confirm the power state without the portal.

### What the credit covers

The cost estimate in earlier records was about $31 per month with the VM always on, plus about
$9 per month for the disk and static IP, which are charged even while the VM is deallocated.
With the VM mostly stopped, that suggests roughly $9 to $15 per month. **This is an estimate,
not portal data.** Check Cost Management for `sug-rg` and the credit balance on the Microsoft
Azure Sponsorships portal.

What happens when the credit runs out, from
[Microsoft's page on disabled student subscriptions](https://learn.microsoft.com/en-us/azure/cost-management-billing/manage/azurestudents-subscription-disabled):

- "Once your credit runs out, Azure disables your services and subscription." The same applies
  when the credit expires.
- To continue, you upgrade to pay-as-you-go by contacting Azure support. The page describes this
  as a manual step, not an automatic charge.
- The page does not say what happens to the VM, disk and data in a disabled subscription, or
  after how long. Treat the disk as at risk and keep a copy of the backups off the VM.

## AWS

AWS was not accessible on 14 December 2026: the console needs a sign-in, and the AWS CLI is
installed only on the laptop's Windows side. The facts below come from `infrastructure/aws/*.tf`
and earlier project records. **Not verified on this date.**

| Item                     | Value                                                                          |
| ------------------------ | ------------------------------------------------------------------------------ |
| Account                  | Borrowed account inside a friend's AWS Organization                            |
| Allowed region           | `ap-southeast-2` only (an organization policy)                                 |
| S3 buckets               | `sug-quarantine-4ad427c8`, `sug-clean-4ad427c8`, `sug-audit-4ad427c8`          |
| IAM                      | Roles under the `/sug/` path. Bootstrap IAM users with long-lived access keys. |
| Budgets                  | `sug-zero-spend` and `sug-monthly-5usd`, plus cost anomaly detection           |
| Used by the live system? | No. The live backend stores files in MinIO on the Azure VM.                    |

The access keys of the bootstrap users are stored in the laptop's git-ignored `secrets/aws/`
folder. They are not in the repository. See
[SECURITY_AVAILABILITY_AUDIT.md](SECURITY_AVAILABILITY_AUDIT.md#10-aws-bootstrap-keys).

AWS budgets send alerts. They do not stop charges.

## Google Cloud

Checked in the Cloud console (billing pages) on 14 December 2026.

| Project                       | Billing                                                                           | Relation to SUG                                                      |
| ----------------------------- | --------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `secure-upload-gateway`       | Disabled                                                                          | SUG Terraform target (`infrastructure/gcp/`). Nothing is deployed.   |
| `rolebasedauth0705`           | Linked to "My Billing Account", which is not in the account's active billing list | Used for an earlier inspection (`docs/track4/`). Not SUG production. |
| `nomadic-imagery-p1ttq`       | Linked to "Labs → Language Applications → AIDA"                                   | Not SUG                                                              |
| Other projects in the account | Disabled                                                                          | Not SUG                                                              |

## GitHub

| Item       | Value                                                                                |
| ---------- | ------------------------------------------------------------------------------------ |
| Repository | `TSR0705/SECURE_UPLOAD_GATEWAY`, public                                              |
| CI         | `.github/workflows/ci.yml`. Recent runs took 3 to 4.5 minutes (GitHub Actions page). |
| Dependabot | Open pull requests #15 and #16 have failing CI. Not changed in this pass.            |
