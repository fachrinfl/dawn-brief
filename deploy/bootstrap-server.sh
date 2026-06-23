#!/usr/bin/env bash
# One-time server prep for the SWAS box (run before deploy.sh).
#   ssh root@<ip> 'bash -s' < deploy/bootstrap-server.sh
set -e
export DEBIAN_FRONTEND=noninteractive

# Swap — essential on the 1 GB box.
if [ ! -f /swapfile ]; then
  fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
  echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

# CRITICAL: Alibaba's Ubuntu image ships vm.swappiness=0, which makes a low-RAM
# box thrash the page cache (94% iowait, load spikes) instead of using swap on a
# cold-start storm. A 99- drop-in beats the image defaults and survives reboots.
printf 'vm.swappiness=80\nvm.vfs_cache_pressure=50\n' > /etc/sysctl.d/99-dawnbrief.conf
sysctl -w vm.swappiness=80 vm.vfs_cache_pressure=50 >/dev/null

# Docker.
if ! command -v docker >/dev/null; then
  apt-get update -qq
  apt-get install -y -qq ca-certificates curl gnupg jq >/dev/null
  install -m 0755 -d /etc/apt/keyrings
  curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
  chmod a+r /etc/apt/keyrings/docker.asc
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo $VERSION_CODENAME) stable" > /etc/apt/sources.list.d/docker.list
  apt-get update -qq
  apt-get install -y -qq docker-ce docker-ce-cli containerd.io docker-compose-plugin >/dev/null
  systemctl enable --now docker
fi
mkdir -p /opt/dawn-brief
echo "bootstrap done: swap=$(free -m|awk '/Swap/{print $2}')MB swappiness=$(cat /proc/sys/vm/swappiness) docker=$(docker --version)"
