#!/bin/bash

# 情绪博物馆 - 停止脚本
# 用于停止后端和前端服务

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
cd "$PROJECT_ROOT"

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# PID 文件目录
PID_DIR="$PROJECT_ROOT/pids"

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}   情绪博物馆 - 停止脚本${NC}"
echo -e "${GREEN}========================================${NC}"

# 显示帮助信息
show_help() {
    echo "用法: $0 [选项]"
    echo ""
    echo "选项:"
    echo "  -h, --help          显示帮助信息"
    echo "  -s, --server        仅停止后端服务器"
    echo "  -c, --client        仅停止前端客户端"
    echo "  -a, --all           停止全部服务（默认）"
    echo "  -f, --force         强制停止"
    echo ""
    echo "示例:"
    echo "  $0                    停止全部服务"
    echo "  $0 --server          仅停止后端"
    echo "  $0 --force           强制停止全部服务"
}

# 停止进程
stop_process() {
    local pid_file=$1
    local service_name=$2
    
    if [ ! -f "$pid_file" ]; then
        echo -e "${YELLOW}警告: 未找到 $service_name PID 文件${NC}"
        return 0
    fi
    
    local pid=$(cat "$pid_file" 2>/dev/null || echo "")
    
    if [ -z "$pid" ]; then
        echo -e "${YELLOW}警告: $service_name PID 文件为空${NC}"
        rm -f "$pid_file"
        return 0
    fi
    
    # 检查进程是否存在
    if ! kill -0 "$pid" 2>/dev/null; then
        echo -e "${YELLOW}警告: $service_name 进程 $pid 不存在${NC}"
        rm -f "$pid_file"
        return 0
    fi
    
    echo -e "${YELLOW}停止 $service_name (PID: $pid)...${NC}"
    
    if [ "$FORCE" = true ]; then
        kill -9 "$pid" 2>/dev/null || true
        echo -e "${GREEN}✓ $service_name 已强制停止${NC}"
    else
        kill "$pid" 2>/dev/null || true
        
        # 等待进程结束
        local max_wait=10
        local wait_count=0
        while kill -0 "$pid" 2>/dev/null && [ $wait_count -lt $max_wait ]; do
            sleep 1
            wait_count=$((wait_count + 1))
        done
        
        if kill -0 "$pid" 2>/dev/null; then
            echo -e "${YELLOW}$service_name 未响应，强制停止...${NC}"
            kill -9 "$pid" 2>/dev/null || true
            echo -e "${GREEN}✓ $service_name 已强制停止${NC}"
        else
            echo -e "${GREEN}✓ $service_name 已停止${NC}"
        fi
    fi
    
    rm -f "$pid_file"
}

# 通过端口查找并停止进程
stop_by_port() {
    local port=$1
    local service_name=$2
    
    echo -e "${YELLOW}检查端口 $port 上的 $service_name...${NC}"
    
    local pid=""
    
    if command -v lsof &> /dev/null; then
        pid=$(lsof -ti:$port 2>/dev/null)
    elif command -v fuser &> /dev/null; then
        pid=$(fuser $port/tcp 2>/dev/null)
    fi
    
    if [ -n "$pid" ]; then
        echo -e "${YELLOW}发现端口 $port 上的进程: $pid${NC}"
        if [ "$FORCE" = true ]; then
            kill -9 $pid 2>/dev/null || true
            echo -e "${GREEN}✓ 端口 $port 上的进程已强制停止${NC}"
        else
            kill $pid 2>/dev/null || true
            echo -e "${GREEN}✓ 端口 $port 上的进程已停止${NC}"
        fi
    fi
}

# 停止后端服务器
stop_server() {
    echo -e "${YELLOW}停止后端服务器...${NC}"
    stop_process "$PID_DIR/server.pid" "后端服务器"
    
    # 通过端口兜底
    local server_port=${PORT:-5000}
    stop_by_port $server_port "后端服务器"
}

# 停止前端客户端
stop_client() {
    echo -e "${YELLOW}停止前端客户端...${NC}"
    stop_process "$PID_DIR/client.pid" "前端客户端"
    
    # 通过端口兜底
    stop_by_port 5173 "前端客户端"
}

# 停止所有 Node 进程（谨慎使用）
stop_all_node() {
    echo -e "${YELLOW}查找相关 Node.js 进程...${NC}"
    
    local node_pids=$(pgrep -f "node.*server/index.js\|node.*vite" 2>/dev/null || true)
    
    if [ -n "$node_pids" ]; then
        echo -e "${YELLOW}发现以下进程: $node_pids${NC}"
        if [ "$FORCE" = true ]; then
            kill -9 $node_pids 2>/dev/null || true
            echo -e "${GREEN}✓ 相关进程已强制停止${NC}"
        else
            kill $node_pids 2>/dev/null || true
            echo -e "${GREEN}✓ 相关进程已停止${NC}"
        fi
    fi
}

# 清理 PID 目录
cleanup_pid_dir() {
    rm -f "$PID_DIR"/*.pid
}

# 主函数
main() {
    SERVER=false
    CLIENT=false
    ALL=true
    FORCE=false
    
    while [[ $# -gt 0 ]]; do
        case $1 in
            -h|--help)
                show_help
                exit 0
                ;;
            -s|--server)
                SERVER=true
                ALL=false
                shift
                ;;
            -c|--client)
                CLIENT=true
                ALL=false
                shift
                ;;
            -a|--all)
                ALL=true
                SERVER=false
                CLIENT=false
                shift
                ;;
            -f|--force)
                FORCE=true
                shift
                ;;
            *)
                echo -e "${RED}未知选项: $1${NC}"
                show_help
                exit 1
                ;;
        esac
    done
    
    # 确定停止目标
    if [ "$ALL" = true ]; then
        SERVER=true
        CLIENT=true
    fi
    
    # 开始停止流程
    echo ""
    
    # 停止服务
    if [ "$SERVER" = true ]; then
        stop_server
        echo ""
    fi
    if [ "$CLIENT" = true ]; then
        stop_client
        echo ""
    fi
    
    # 如果是全部停止且强制模式，额外清理
    if [ "$ALL" = true ]; then
        stop_all_node
        cleanup_pid_dir
    fi
    
    echo -e "${GREEN}========================================${NC}"
    echo -e "${GREEN}   服务已停止！${NC}"
    echo -e "${GREEN}========================================${NC}"
}

# 执行主函数
main "$@"
