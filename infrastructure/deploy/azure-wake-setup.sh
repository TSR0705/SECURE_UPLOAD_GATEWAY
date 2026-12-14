#!/usr/bin/env bash
# =============================================================================
# Secure Upload Gateway - let the Vercel dashboard start the sleeping VM (wake on request).
#
# Run once in Azure Cloud Shell (Bash), signed in to the Azure for Students subscription:
#   bash azure-wake-setup.sh [vercel-team-slug] [vercel-project]
#
# Creates:
#   - custom role "SUG VM wake": read a VM and start it; it cannot stop, change or delete anything.
#     It can be assigned inside the resource group and is assigned on the VM only.
#   - app registration "sug-vercel-wake" with a service principal and NO secret
#   - a federated credential that trusts only OIDC tokens Vercel issues to the given project's
#     production deployments
#   - the role assignment
# Then prints the three values to add to the Vercel project (none of them is a secret).
# Running it again reuses what already exists. Nothing here costs money.
# =============================================================================
set -euo pipefail
TEAM="${1:-tanmaysingh8246-gmailcoms-projects}"
PROJECT="${2:-sug-dashboard}"
RG="${SUG_RESOURCE_GROUP:-sug-rg}"
VM="${SUG_VM_NAME:-sug-vm}"
APP_NAME="sug-vercel-wake"
ROLE_NAME="SUG VM wake"

VM_ID="$(az vm show -g "$RG" -n "$VM" --query id -o tsv)"
RG_ID="$(az group show -n "$RG" --query id -o tsv)"
TENANT_ID="$(az account show --query tenantId -o tsv)"
echo "VM: $VM_ID"

if [ -z "$(az role definition list --custom-role-only true --name "$ROLE_NAME" --query '[0].id' -o tsv)" ]; then
  az role definition create --role-definition "$(cat <<JSON
{
  "Name": "$ROLE_NAME",
  "Description": "Read and start the SUG gateway VM. Nothing else.",
  "Actions": [
    "Microsoft.Compute/virtualMachines/read",
    "Microsoft.Compute/virtualMachines/start/action"
  ],
  "NotActions": [],
  "AssignableScopes": ["$RG_ID"]
}
JSON
)" >/dev/null
  echo "Created role: $ROLE_NAME"
fi

APP_ID="$(az ad app list --display-name "$APP_NAME" --query '[0].appId' -o tsv)"
if [ -z "$APP_ID" ]; then
  APP_ID="$(az ad app create --display-name "$APP_NAME" --sign-in-audience AzureADMyOrg --query appId -o tsv)"
  echo "Created app registration: $APP_NAME"
fi
SP_ID="$(az ad sp list --filter "appId eq '$APP_ID'" --query '[0].id' -o tsv)"
if [ -z "$SP_ID" ]; then
  SP_ID="$(az ad sp create --id "$APP_ID" --query id -o tsv)"
fi

FIC_NAME="vercel-${PROJECT}-production"
if [ -z "$(az ad app federated-credential list --id "$APP_ID" --query "[?name=='$FIC_NAME'].name" -o tsv)" ]; then
  az ad app federated-credential create --id "$APP_ID" --parameters "$(cat <<JSON
{
  "name": "$FIC_NAME",
  "issuer": "https://oidc.vercel.com/$TEAM",
  "subject": "owner:$TEAM:project:$PROJECT:environment:production",
  "audiences": ["https://vercel.com/$TEAM"],
  "description": "Vercel production deployments of $PROJECT may start the SUG VM"
}
JSON
)" >/dev/null
  echo "Created federated credential: $FIC_NAME"
fi

# A new role or service principal can take a minute to become visible.
for attempt in 1 2 3 4 5 6; do
  if az role assignment create --assignee-object-id "$SP_ID" --assignee-principal-type ServicePrincipal \
      --role "$ROLE_NAME" --scope "$VM_ID" >/dev/null 2>&1; then
    echo "Role assigned on the VM."
    break
  fi
  [ "$attempt" -eq 6 ] && { echo "Role assignment failed; run the script again in a few minutes." >&2; exit 1; }
  sleep 20
done

cat <<OUT

Add these three Environment Variables to the Vercel project "$PROJECT" (Production), then redeploy:
  AZURE_TENANT_ID     $TENANT_ID
  AZURE_CLIENT_ID     $APP_ID
  SUG_VM_RESOURCE_ID  $VM_ID
Also check Vercel > $PROJECT > Settings > Security: "Secure backend access with OIDC Federation"
is enabled with the Team issuer mode.
OUT
