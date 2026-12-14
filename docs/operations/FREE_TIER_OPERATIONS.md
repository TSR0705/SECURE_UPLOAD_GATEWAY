# Running SUG at no cost

How to run SUG without paying anything: what each provider gives for free, what uses up the
Azure student credit, and what to check each month. No setting here guarantees zero charges.
Alerts and budgets warn you; they do not stop charges.

Current resources and usage are in [CLOUD_INVENTORY.md](CLOUD_INVENTORY.md). Risks and fixes are
in [SECURITY_AVAILABILITY_AUDIT.md](SECURITY_AVAILABILITY_AUDIT.md).

## Where the money could come from

| Provider     | Plan                                | What happens at the limit                                                                             | Your action                                                        |
| ------------ | ----------------------------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Vercel       | Hobby                               | The feature is unavailable until 30 days have passed. Hobby has no billing cycle.                     | Watch the usage page. Do not upgrade to Pro.                       |
| Azure        | Azure for Students, $100 credit     | Azure disables the subscription. To continue you must upgrade to pay-as-you-go through Azure support. | Watch the credit balance. Do not upgrade. Keep backups off the VM. |
| AWS          | Borrowed account                    | Charged to the account owner                                                                          | Not used by SUG. See [AWS](#aws).                                  |
| Google Cloud | Billing disabled on the SUG project | Paid services cannot start                                                                            | Do not link a billing account.                                     |
| GitHub       | Public repository                   | Actions on public repositories are free                                                               | None                                                               |

Sources: [Vercel Hobby plan](https://vercel.com/docs/plans/hobby),
[Azure for Students: subscription disabled](https://learn.microsoft.com/en-us/azure/cost-management-billing/manage/azurestudents-subscription-disabled).
Microsoft's page does not say what happens to the VM, disk and data once the subscription is
disabled.

## Azure

### What uses the credit

| Resource              | Charged when                 | Note                                |
| --------------------- | ---------------------------- | ----------------------------------- |
| VM compute (B2als_v2) | Only while the VM is running | Deallocated = no compute charge     |
| 64 GB Standard SSD    | All the time                 | Charged even when the VM is stopped |
| Static public IP      | All the time                 | Charged even when the VM is stopped |
| Outbound data         | When it is used              | Small at current traffic            |

Earlier estimate: about $31 per month with the VM always on, plus about $9 per month for disk
and IP. With the VM mostly off, roughly $9 to $15 per month. This is an estimate; the real
figures are in the portal under Cost Management → `sug-rg`. If the estimate holds, $100 lasts
well past a year of light use, but the credit expires on 30 November 2027 anyway.

### Starting and stopping the backend

- **Start:** automatically when someone uses the console or signs in, once wake on request is
  set up (below). By hand: Azure portal → Virtual machines → `sug-vm` → Start. All containers
  start by themselves. Allow a few minutes: ClamAV loads its signatures before the API reports
  healthy.
- **Stop:** the VM deallocates itself after 120 minutes with no `/api/v1/` requests (checked
  every 15 minutes). Change the window with `sudo SUG_IDLE_MINUTES=30 bash install-idle-stop.sh`
  on the VM (minimum 15). You can also press Stop in the portal. Use Stop (deallocate), not a
  shutdown from inside the VM, which keeps charging for compute.
- **While it is off:** the website still works. Console pages and sign-in answer at once with
  "service unavailable" instead of waiting about 11 seconds. The first request after the VM
  goes down still waits for that timeout once per Vercel instance; later requests are retried
  every 15 seconds.

### Wake on request

Like a free Render service, the backend sleeps when nobody uses it and starts when someone does.
When the Vercel dashboard cannot reach the VM, it asks Azure to start it and shows "The service
was asleep and is starting now … try again in about 3 minutes". Code:
`apps/dashboard/src/lib/api/gateway-wake.ts`.

- **No stored credential.** Vercel gives each function request a short-lived OIDC token. Azure
  trusts that token only for this Vercel team and project, production deployments only, through
  a federated credential on the app registration `sug-vercel-wake`. That app's only role, "SUG VM
  wake", can read and start `sug-vm`; it cannot stop, change or delete anything.
- **Setup (once, needs your approval and an Azure sign-in):** run
  `bash infrastructure/deploy/azure-wake-setup.sh` in Azure Cloud Shell, add the three values it
  prints (`AZURE_TENANT_ID`, `AZURE_CLIENT_ID`, `SUG_VM_RESOURCE_ID`, none of them secret) to the
  Vercel project for Production, check that Vercel's OIDC federation is on (project Settings →
  Security, Team issuer), and redeploy. Without these values the dashboard behaves as before.
- **What wakes it:** console requests and sign-in or token refresh through the dashboard. The
  public landing page does not. Any request to `/api/v1/` through the dashboard does, including
  one from a bot, and every request that reaches `/api/v1/` keeps the VM awake.
- **Cost:** each wake keeps the VM on for at least the idle window (120 minutes now, or what you
  set). In the worst case, constant traffic keeps it on all month: about $40, the always-on cost.
  Azure budgets only send alerts; they do not stop the VM.
- **Cold start:** about 2 to 4 minutes (VM boot, then containers, then ClamAV signatures). A file
  is never promoted while a scanner is down: a ClamAV or YARA-X error is recorded as a failed
  check, which fails closed.

### Monthly check (about 5 minutes)

1. Microsoft Azure Sponsorships portal: remaining credit.
2. Cost Management → Cost analysis, scope `sug-rg`: this month's cost and forecast.
3. Virtual machines → `sug-vm`: status should be "Stopped (deallocated)" when no one is using it.
4. Resource group `sug-rg`: no resources you did not create. Any new disk snapshot, IP or VM is
   charged.

### Backups

`backup.sh` writes a database dump, an archive of all stored objects and the secrets to
`/var/backups/sug/<time>/`. Restore steps are in
[docs/deployment/BACKUP_AND_RESTORE.md](../deployment/BACKUP_AND_RESTORE.md). A restore has not
been rehearsed on the live VM.

Once approved, install the daily timer on the VM (it keeps the newest 7 scheduled backups and
never deletes backups made by hand):

```bash
cd /opt/sug/infrastructure/deploy && sudo bash install-backup.sh
```

The VM has no SSH, so `az vm run-command invoke` is the way to run this. The backups stay on the
VM's disk. They do not protect against losing the VM, the disk, or the subscription if the credit
runs out. To keep a copy elsewhere at no cost, the options are:

- Open SSH in the network security group for your own IP address only, copy the newest folder
  with `scp`, then remove the rule. This changes a security setting, so do it deliberately and
  close it straight after.
- Not free: disk snapshots and Azure Storage are charged from the credit.

Each backup contains the encryption key. Store copies somewhere private.

### Updates

`sudo bash update.sh` (in `/opt/sug/infrastructure/deploy` on the VM) pulls the branch,
rebuilds, migrates and restarts. It now also removes unused images and build cache older than 7
days, so repeated updates do not fill the 64 GB disk.

## Vercel

- Usage is far below every Hobby limit (see [CLOUD_INVENTORY.md](CLOUD_INVENTORY.md#vercel)).
  Build CPU is the largest meter.
- `apps/dashboard/vercel.json` has an `ignoreCommand`: Vercel skips a build when the last commit
  changed nothing in `apps/dashboard`, `packages`, or the root package, lock, workspace and
  TypeScript files. Commits that only change docs, `infrastructure/` or `services/` do not
  rebuild the site. If Vercel cannot compare (for example the first commit of a branch), it
  builds as usual.
- To force a build anyway, use Redeploy in the Vercel dashboard.
- Do not add a paid add-on or upgrade the team to Pro.

## GitHub Actions

CI cancels a running job when a newer commit arrives on the same branch, and stops any job after
30 minutes. Actions minutes are free for public repositories; if the repository becomes private,
the free monthly allowance applies.

## AWS

The live system does not use AWS. The account belongs to someone else's organization. Two
budgets (`sug-zero-spend`, `sug-monthly-5usd`) and cost anomaly detection send alerts; they do
not stop charges. S3 storage in the three buckets is charged to the account owner if it is
outside their free usage.

Recommended, with your approval: delete the bootstrap IAM users' access keys and, if the AWS
work is finished, empty and remove the buckets. Until then, keep `secrets/aws/` out of Git (it is
in `.gitignore`).

## Google Cloud

Nothing for SUG is deployed. Billing is disabled on `secure-upload-gateway`. Leave it disabled.
If you ever need GCP for SUG, check the budget in `infrastructure/gcp/budget.tf` before linking a
billing account.

## Waiting on approval

These were prepared but not done, because each one changes production or a cloud account:

| Action                                                                           | Why it needs approval                                    |
| -------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Start the VM and read memory and disk use (`docker stats`, `df`)                 | Uses credit; needed before setting memory limits         |
| Install the backup timer (`install-backup.sh`)                                   | Production change                                        |
| Deploy the Caddy timeouts and `update.sh` change (`update.sh` on the VM)         | Production deployment, restarts containers               |
| Remove the `dashboard` container from the VM                                     | Disables a production service                            |
| Set memory limits per container                                                  | Could stop containers if set too low                     |
| Delete or deactivate the AWS bootstrap access keys, or remove the AWS resources  | Changes another person's cloud account; cannot be undone |
| Temporarily open SSH to copy a backup off the VM                                 | Security setting change                                  |
| Set up wake on request (`azure-wake-setup.sh`, three Vercel variables, redeploy) | New Azure app registration and role (access change)      |
| Shorten the idle window (`install-idle-stop.sh` with `SUG_IDLE_MINUTES`)         | Production change                                        |
