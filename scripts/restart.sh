#!/bin/bash

# 情绪博物馆 - 重启脚本
# 用于重启后端和前端服务

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
cd "$PROJECT_ROOT"

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}   情绪博物馆 - 重启脚本${NC}"
echo -e "${GREEN}========================================${NC}"

# 显示帮助信息
show_help() {
    echo "用法: $0 [选项]"
    echo ""
    echo "选项:"
    echo "  -h, --help          显示帮助信息"
    echo "  -s, --server        仅重启后端服务器"
    echo "  -c, --client        仅重启前端客户端"
    echo "  -a, --all           重启全部服务（默认）"
    echo "  -d, --daemon        后台运行"
    echo "  -b, --build         重启前重新构建"
    echo ""
    echo "示例:"
    echo "  $0                    重启全部服务"
    echo "  $0 --server          仅重启后端"
    echo "  $0 --build --daemon  构建后后台重启"
}

# 主函数
main() {
    SERVER=false
    CLIENT=false
    ALL=true
    DAEMON=false
    BUILD=false
    
    # 收集参数
    STOP_ARGS=""
    START_ARGS=""
    
    while [[ $# -gt 0 ]]; do
        case $1 in
            -h|--help)
                show_help
                exit 0
                ;;
            -s|--server)
                SERVER=true
                ALL=false
                STOP_ARGS="$STOP_ARGS $1"
                START_ARGS="$START_ARGS $1"
                shift
                ;;
            -c|--client)
                CLIENT=true
                ALL=false
                STOP_ARGS="$STOP_ARGS $1"
                START_ARGS="$START_ARGS $1"
                shift
                ;;
            -a|--all)
                ALL=true
                SERVER=false
                CLIENT=false
                STOP_ARGS="$STOP_ARGS $1"
                START_ARGS="$START_ARGS $1"
                shift
                ;;
            -d|--daemon)
                DAEMON=true
                START_ARGS="$START_ARGS $1"
                shift
                ;;
            -b|--build)
                BUILD=true
                shift
                ;;
            *)
                echo -e "${RED}未知选项: $1${NC}"
                show_help
                exit 1
                ;;
        esac
    done
    
    # 确定重启目标
    if [ "$ALL" = true ]; then
        SERVER=true
        CLIENT=true
    fi
    
    # 开始重启流程
    echo ""
    
    # 1. 停止服务
    echo -e "${YELLOW}停止服务...${NC}"
    "$SCRIPT_DIR/stop.sh" $STOP_ARGS
    echo ""
    
    # 2. 等待几秒
    echo -e "${YELLOW}等待服务完全停止...${NC}"
    sleep 3
    echo ""
    
    # 3. 重新构建
    if [ "$BUILD" = true ]; then
        echo -e "${YELLOW}重新构建...${NC}"
        "$SCRIPT_DIR/build.sh"
        echo ""
    fi
    
    # 4. 启动服务
    echo -e "${YELLOW}启动服务...${NC}"
    "$SCRIPT_DIR/start.sh" $START_ARGS --wait
    echo ""
    
    echo -e "${GREEN}========================================${NC}"
    echo -e "${GREEN}   重启完成！${NC}"
    echo -e "${GREEN}========================================${NC}"
}

# 执行主函数
main "$@"
