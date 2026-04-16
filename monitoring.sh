#!/bin/bash

# 监控系统脚本

# 创建监控日志目录
mkdir -p /var/log/monitoring

# 系统指标监控函数
monitor_system() {
    while true; do
        # 收集CPU、内存、磁盘使用情况
        timestamp=$(date '+%Y-%m-%d %H:%M:%S')
        cpu_usage=$(top -bn1 | grep "Cpu(s)" | sed "s/.*, *\([0-9.]*\)%* id.*/\1/" | awk '{print 100 - $1}')
        mem_usage=$(free -m | grep Mem | awk '{print $3/$2 * 100.0}')
        disk_usage=$(df -h | grep -v 'tmpfs' | grep -v 'shm' | awk '{print $1": "$5}')
        load_avg=$(uptime | awk -F'load average:' '{print $2}')
        
        # 写入监控日志
        echo "[$timestamp] CPU Usage: ${cpu_usage}% | Memory Usage: ${mem_usage}% | Load Average: ${load_avg}" >> /var/log/monitoring/system_metrics.log
        echo "[$timestamp] Disk Usage:" >> /var/log/monitoring/system_metrics.log
        df -h | grep -v 'tmpfs' | grep -v 'shm' | awk '{print "  " $1": "$5}' >> /var/log/monitoring/system_metrics.log
        
        # 检查告警阈值
        cpu_alert=$(awk -v cpu="$cpu_usage" 'BEGIN {if (cpu > 80) print 1; else print 0}')
        if [ "$cpu_alert" -eq 1 ]; then
            echo "[$timestamp] ALERT: CPU usage is high: ${cpu_usage}%" >> /var/log/monitoring/alerts.log
            # 可以添加邮件告警或其他通知方式
        fi
        
        mem_alert=$(awk -v mem="$mem_usage" 'BEGIN {if (mem > 80) print 1; else print 0}')
        if [ "$mem_alert" -eq 1 ]; then
            echo "[$timestamp] ALERT: Memory usage is high: ${mem_usage}%" >> /var/log/monitoring/alerts.log
        fi
        
        # 检查磁盘使用情况
        df -h | grep '^/dev/' | while read line; do
            usage=$(echo $line | awk '{print $5}' | sed 's/%//')
            if [ $usage -gt 80 ]; then
                echo "[$timestamp] ALERT: Disk usage is high: $line" >> /var/log/monitoring/alerts.log
            fi
        done
        
        # 每60秒采集一次数据
        sleep 60
    done
}

# 日志监控函数
monitor_logs() {
    while true; do
        # 检查系统日志中的错误信息
        timestamp=$(date '+%Y-%m-%d %H:%M:%S')
        
        # 检查/var/log/syslog中的错误
        if [ -f /var/log/syslog ]; then
            errors=$(grep -i "error\|fail\|warn" /var/log/syslog | tail -10)
            if [ ! -z "$errors" ]; then
                echo "[$timestamp] System log errors:" >> /var/log/monitoring/log_alerts.log
                echo "$errors" >> /var/log/monitoring/log_alerts.log
            fi
        fi
        
        # 检查/var/log/auth.log中的认证错误
        if [ -f /var/log/auth.log ]; then
            auth_errors=$(grep -i "failed\|error" /var/log/auth.log | tail -10)
            if [ ! -z "$auth_errors" ]; then
                echo "[$timestamp] Authentication errors:" >> /var/log/monitoring/log_alerts.log
                echo "$auth_errors" >> /var/log/monitoring/log_alerts.log
            fi
        fi
        
        # 每300秒检查一次日志
        sleep 300
    done
}

# 启动监控
if [ "$1" = "start" ]; then
    echo "Starting monitoring system..."
    monitor_system &
    monitor_logs &
    echo "Monitoring system started. Logs are stored in /var/log/monitoring/"
    
    # 保存进程ID
    echo $! > /var/run/monitoring.pid
    
elif [ "$1" = "stop" ]; then
    echo "Stopping monitoring system..."
    if [ -f /var/run/monitoring.pid ]; then
        kill $(cat /var/run/monitoring.pid) 2>/dev/null
        rm /var/run/monitoring.pid
    fi
    # 终止所有监控进程
    pkill -f "monitor_system" 2>/dev/null
    pkill -f "monitor_logs" 2>/dev/null
    echo "Monitoring system stopped."
    
elif [ "$1" = "status" ]; then
    if [ -f /var/run/monitoring.pid ]; then
        echo "Monitoring system is running."
    else
        echo "Monitoring system is not running."
    fi
    
    # 显示最新的监控数据
    echo "\nLatest system metrics:"
    tail -5 /var/log/monitoring/system_metrics.log 2>/dev/null
    
    echo "\nLatest alerts:"
    tail -10 /var/log/monitoring/alerts.log 2>/dev/null
    
else
    echo "Usage: $0 {start|stop|status}"
    exit 1
fi
