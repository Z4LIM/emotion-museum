#!/bin/bash

# 情绪博物馆 - 启动脚本
# 用于启动后端和前端服务

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
cd "$PROJECT_ROOT"

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# PID 文件目录
PID_DIR="$PROJECT_ROOT/pids"
LOG_DIR="$PROJECT_ROOT/logs"

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}   情绪博物馆 - 启动脚本${NC}"
echo -e "${GREEN}========================================${NC}"

# 显示帮助信息
show_help() {
    echo "用法: $0 [选项]"
    echo ""
    echo "选项:"
    echo "  -h, --help          显示帮助信息"
    echo "  -s, --server        仅启动后端服务器"
    echo "  -c, --client        仅启动前端客户端"
    echo "  -a, --all           启动全部服务（默认）"
    echo "  -d, --daemon        后台运行"
    echo "  -w, --wait          等待服务启动完成"
    echo ""
    echo "示例:"
    echo "  $0                    前台启动全部服务"
    echo "  $0 --daemon          后台启动全部服务"
    echo "  $0 --server --daemon 仅后台启动后端"
}

# 创建必要的目录
create_directories() {
    mkdir -p "$PID_DIR"
    mkdir -p "$LOG_DIR"
}

# 检查端口是否被占用
check_port() {
    local port=$1
    if command -v lsof &> /dev/null; then
        lsof -ti:$port > /dev/null 2>&1
    elif command -v netstat &> /dev/null; then
        netstat -tuln | grep -q ":$port " > /dev/null 2>&1
    elif command -v ss &> /dev/null; then
        ss -tuln | grep -q ":$port " > /dev/null 2>&1
    else
        return 1
    fi
    return $?
}

# 等待服务启动
wait_for_service() {
    local port=$1
    local service_name=$2
    local max_attempts=30
    local attempt=1
    
    echo -e "${YELLOW}等待 $service_name 启动...${NC}"
    
    while [ $attempt -le $max_attempts ]; do
        if check_port $port; then
            echo -e "${GREEN}✓ $service_name 已启动在端口 $port${NC}"
            return 0
        fi
        echo -ne "${YELLOW}尝试 $attempt/$max_attempts...\r${NC}"
        sleep 2
        attempt=$((attempt + 1))
    done
    
    echo -e "${RED}✗ $service_name 启动超时${NC}"
    return 1
}

# 启动后端服务器
start_server() {
    echo -e "${YELLOW}启动后端服务器...${NC}"
    
    local server_port=${PORT:-5000}
    
    if check_port $server_port; then
        echo -e "${RED}错误: 端口 $server_port 已被占用${NC}"
        return 1
    fi
    
    if [ "$DAEMON" = true ]; then
        nohup npm run server > "$LOG_DIR/server.log" 2>&1 &
        SERVER_PID=$!
        echo $SERVER_PID > "$PID_DIR/server.pid"
        echo -e "${GREEN}✓ 后端服务器已后台启动 (PID: $SERVER_PID)${NC}"
        echo -e "${BLUE}日志: $LOG_DIR/server.log${NC}"
        
        if [ "$WAIT" = true ]; then
            wait_for_service $server_port "后端服务器"
        fi
    else
        npm run server
    fi
}

# 启动前端客户端
start_client() {
    echo -e "${YELLOW}启动前端客户端...${NC}"
    
    local client_port=5173
    
    if check_port $client_port; then
        echo -e "${RED}错误: 端口 $client_port 已被占用${NC}"
        return 1
    fi
    
    if [ "$DAEMON" = true ]; then
        nohup npm run client > "$LOG_DIR/client.log" 2>&1 &
        CLIENT_PID=$!
        echo $CLIENT_PID > "$PID_DIR/client.pid"
        echo -e "${GREEN}✓ 前端客户端已后台启动 (PID: $CLIENT_PID)${NC}"
        echo -e "${BLUE}日志: $LOG_DIR/client.log${NC}"
        
        if [ "$WAIT" = true ]; then
            wait_for_service $client_port "前端客户端"
        fi
    else
        npm run client
    fi
}

# 启动全部服务（使用 concurrently）
start_all() {
    echo -e "${YELLOW}启动全部服务...${NC}"
    
    if [ "$DAEMON" = true ]; then
        start_server
        echo ""
        sleep 2
        start_client
    else
        npm run dev
    fi
}

# 检查 .env 文件
check_env_file() {
    if [ ! -f ".env" ]; then
        echo -e "${YELLOW}警告: 未找到 .env 文件${NC}"
        if [ -f ".env.example" ]; then
            echo -e "${YELLOW}从 .env.example 创建 .env 文件...${NC}"
            cp .env.example .env
            echo -e "${GREEN}✓ 已创建 .env 文件，请检查配置${NC}"
        fi
    fi
}

# 主函数
main() {
    SERVER=false
    CLIENT=false
    ALL=true
    DAEMON=false
    WAIT=false
    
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
            -d|--daemon)
                DAEMON=true
                shift
                ;;
            -w|--wait)
                WAIT=true
                shift
                ;;
            *)
                echo -e "${RED}未知选项: $1${NC}"
                show_help
                exit 1
                ;;
        esac
    done
    
    # 确定启动目标
    if [ "$ALL" = true ]; then
        SERVER=true
        CLIENT=true
    fi
    
    # 开始启动流程
    echo ""
    
    # 1. 创建必要目录
    create_directories
    
    # 2. 检查环境文件
    check_env_file
    echo ""
    
    # 3. 启动服务
    if [ "$ALL" = true ] && [ "$SERVER" = true ] && [ "$CLIENT" = true ]; then
        start_all
    else
        if [ "$SERVER" = true ]; then
            start_server
            echo ""
        fi
        if [ "$CLIENT" = true ]; then
            start_client
        fi
    fi
    
    if [ "$DAEMON" = true ]; then
        echo ""
        echo -e "${GREEN}========================================${NC}"
        echo -e "${GREEN}   服务启动完成！${NC}"
        echo -e "${GREEN}========================================${NC}"
        echo -e "${YELLOW}后端: http://localhost:${PORT:-5000}${NC}"
        echo -e "${YELLOW}前端: http://localhost:5173${NC}"
        echo ""
        echo -e "${BLUE}查看日志: tail -f logs/*.log${NC}"
        echo -e "${BLUE}停止服务: ./scripts/stop.sh${NC}"
    fi
}

# 执行主函数
main "$@"
