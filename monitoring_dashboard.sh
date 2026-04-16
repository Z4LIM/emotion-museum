#!/bin/bash

# 监控面板脚本

clear

echo "========================================"
echo "        系统监控面板"
echo "========================================"
echo ""

# 显示系统信息
echo "系统信息:"
echo "主机名: $(hostname)"
echo "操作系统: $(cat /etc/os-release | grep PRETTY_NAME | cut -d'=' -f2 | tr -d '"')"
echo "内核版本: $(uname -r)"
echo ""

# 显示系统负载
echo "系统负载:"
echo "$(uptime)"
echo ""

# 显示CPU使用情况
echo "CPU使用情况:"
top -bn1 | grep "Cpu(s)"
echo ""

# 显示内存使用情况
echo "内存使用情况:"
free -h
echo ""

# 显示磁盘使用情况
echo "磁盘使用情况:"
df -h | grep -v 'tmpfs' | grep -v 'shm'
echo ""

# 显示最新的监控数据
echo "最新监控数据:"
tail -10 /var/log/monitoring/system_metrics.log 2>/dev/null
echo ""

# 显示最新的告警
echo "最新告警:"
tail -10 /var/log/monitoring/alerts.log 2>/dev/null
echo ""

# 显示日志告警
echo "日志告警:"
tail -10 /var/log/monitoring/log_alerts.log 2>/dev/null
echo ""

echo "========================================"
echo "按任意键退出..."
read -n 1 -s
