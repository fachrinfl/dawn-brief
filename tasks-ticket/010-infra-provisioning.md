# 010 — Infra provisioning  ·  STATUS: BLOCKED (account balance $0)

Provision on Alibaba Cloud **Simple Application Server (SWAS)**, region `ap-southeast-5` (Jakarta).

## History
- First built an ECS box in Singapore → torn down (owner: SWAS only). VPC/vSwitch/SG/keypair deleted.
- SWAS is **prepaid/subscription only** (PostPaid rejected). Account balance is **$0.00** → `SYNC_PAYMENT_NOT_SUPPORT`.

## ⚠️ Owner action required to unblock
- [ ] Top up Alibaba account balance (~$15) or bind an auto-pay card — Billing console.

## Steps (run once funded)
- [ ] `aliyun swas-open create-instances --region ap-southeast-5 --biz-region-id ap-southeast-5 --plan-id swas.s.c2m1s30b1.linux --image-id 3e8eea0c00a04ff0b34a3ad8f1df455a --period 1 --amount 1`
- [ ] Set instance password / attach key pair (`create-instance-key-pair` or `reset-system` + `update-instance-attribute`)
- [ ] Open firewall rules 22 / 80 / 443 (`create-firewall-rules`)
- [ ] Record public IP → DNS (ticket 100), bootstrap (020)

## Plan
- `swas.s.c2m1s30b1.linux` — 2 vCPU / 1 GB / 30 GB ESSD / 200 Mbps / 1 public IPv4 — **$5/mo**, Ubuntu 24.04.

## Outputs (fill once created)
- Instance ID:
- Public IP:
</content>
