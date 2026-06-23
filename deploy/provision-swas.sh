#!/usr/bin/env bash
# Provision the Simple Application Server for dawn-brief.
set -euo pipefail

REGION=ap-southeast-5
PLAN=swas.s.c2m1s30b1.linux
IMAGE=3e8eea0c00a04ff0b34a3ad8f1df455a
KEY=~/.ssh/dawn-brief-swas

echo "Creating SWAS instance (1-month prepaid)…"
CREATE=$(aliyun swas-open create-instances --region "$REGION" --biz-region-id "$REGION" \
  --plan-id "$PLAN" --image-id "$IMAGE" --period 1 --amount 1)
echo "$CREATE"
IID=$(echo "$CREATE" | jq -r '.InstanceIds[0] // .InstanceIdSets.InstanceIdSet[0]')
echo "Instance: $IID — waiting for IP…"

IP=""
for i in $(seq 1 40); do
  J=$(aliyun swas-open list-instances --region "$REGION" --biz-region-id "$REGION")
  IP=$(echo "$J" | jq -r ".Instances[] | select(.InstanceId==\"$IID\") | .PublicIpAddress")
  ST=$(echo "$J" | jq -r ".Instances[] | select(.InstanceId==\"$IID\") | .Status")
  echo "  status=$ST ip=$IP"
  [ -n "$IP" ] && [ "$IP" != "null" ] && [ "$ST" = "Running" ] && break
  sleep 5
done

echo "Generating + binding SSH key pair…"
if [ ! -f "$KEY" ]; then ssh-keygen -t ed25519 -N "" -C dawn-brief-swas -f "$KEY"; fi
aliyun swas-open create-keypair --region "$REGION" --biz-region-id "$REGION" \
  --key-pair-name dawn-brief-swas --public-key-body "$(cat "$KEY".pub)" 2>/dev/null || true
aliyun swas-open attach-keypair --region "$REGION" --biz-region-id "$REGION" \
  --key-pair-name dawn-brief-swas --instance-ids "[\"$IID\"]" 2>/dev/null || \
  echo "  NOTE: if attach-keypair is unavailable, set the instance password in the SWAS console and SSH with it."

echo "Opening firewall 22/80/443…"
for p in 22 80 443; do
  aliyun swas-open create-firewall-rule --region "$REGION" --biz-region-id "$REGION" \
    --instance-id "$IID" --rule-protocol TCP --port "$p" --remark dawn-brief 2>/dev/null || true
done

echo ""
echo "=========================================================="
echo " SWAS ready."
echo "   Instance: $IID"
echo "   Public IP: $IP"
echo "   SSH key:  $KEY"
echo " Next: point Namecheap DNS at $IP (docs/NAMECHEAP-DNS.md),"
echo "       then: SERVER_IP=$IP bash deploy/deploy.sh"
echo "=========================================================="
