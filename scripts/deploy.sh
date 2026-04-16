#!/bin/bash

# 情绪博物馆 - 部署脚本
# 用于部署应用到生产环境

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
cd "$PROJECT_ROOT"

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}   情绪博物馆 - 部署脚本${NC}"
echo -e "${GREEN}========================================${NC}"

# 显示帮助信息
show_help() {
    echo "用法: $0 [选项]"
    echo ""
    echo "选项:"
    echo "  -h, --help          显示帮助信息"
    echo "  -b, --build         部署前构建应用"
    echo "  -s, --stop          部署前停止服务"
    echo "  -r, --restart       部署后重启服务"
    echo "  -c, --check         部署前检查环境"
    echo "  -f, --full          完整部署（构建+停止+检查+重启）"
    echo ""
    echo "示例:"
    echo "  $0                    基础部署（仅拉取代码）"
    echo "  $0 --build --restart  构建并重启服务"
    echo "  $0 --full             完整部署流程"
}

# 检查环境
check_environment() {
    echo -e "${YELLOW}检查环境...${NC}"
    
    # 检查 Node.js
    if ! command -v node &> /dev/null; then
        echo -e "${RED}错误: 未找到 Node.js${NC}"
        exit 1
    fi
    echo -e "${GREEN}✓ Node.js: $(node --version)${NC}"
    
    # 检查 npm
    if ! command -v npm &> /dev/null; then
        echo -e "${RED}错误: 未找到 npm${NC}"
        exit 1
    fi
    echo -e "${GREEN}✓ npm: $(npm --version)${NC}"
    
    # 检查 .env 文件
    if [ ! -f ".env" ]; then
        echo -e "${YELLOW}警告: 未找到 .env 文件，将从 .env.example 创建${NC}"
        cp .env.example .env
        echo -e "${GREEN}✓ 已创建 .env 文件，请编辑配置${NC}"
    else
        echo -e "${GREEN}✓ .env 文件存在${NC}"
    fi
    
    echo -e "${GREEN}环境检查完成${NC}"
}

# 拉取最新代码
pull_code() {
    echo -e "${YELLOW}拉取最新代码...${NC}"
    
    if [ -d ".git" ]; then
        git pull origin main || git pull origin master
        echo -e "${GREEN}✓ 代码已更新${NC}"
    else
        echo -e "${YELLOW}警告: 不是 Git 仓库，跳过代码拉取${NC}"
    fi
}

# 安装依赖
install_dependencies() {
    echo -e "${YELLOW}安装依赖...${NC}"
    
    npm install
    echo -e "${GREEN}✓ 依赖安装完成${NC}"
}

# 清理旧的构建文件
clean_build() {
    echo -e "${YELLOW}清理旧构建文件...${NC}"
    
    rm -rf dist/
    echo -e "${GREEN}✓ 清理完成${NC}"
}

# 构建应用
build_app() {
    echo -e "${YELLOW}构建应用...${NC}"
    
    npm run build
    echo -e "${GREEN}✓ 应用构建完成${NC}"
}

# 备份当前版本
backup_current() {
    echo -e "${YELLOW}备份当前版本...${NC}"
    
    BACKUP_DIR="backups/$(date +%Y%m%d_%H%M%S)"
    mkdir -p "$BACKUP_DIR"
    
    if [ -d "dist" ]; then
        cp -r dist "$BACKUP_DIR/"
    fi
    cp package.json "$BACKUP_DIR/"
    
    echo -e "${GREEN}✓ 备份已创建: $BACKUP_DIR${NC}"
}

# 主函数
main() {
    BUILD=false
    STOP=false
    RESTART=false
    CHECK=false
    FULL=false
    
    while [[ $# -gt 0 ]]; do
        case $1 in
            -h|--help)
                show_help
                exit 0
                ;;
            -b|--build)
                BUILD=true
                shift
                ;;
            -s|--stop)
                STOP=true
                shift
                ;;
            -r|--restart)
                RESTART=true
                shift
                ;;
            -c|--check)
                CHECK=true
                shift
                ;;
            -f|--full)
                FULL=true
                shift
                ;;
            *)
                echo -e "${RED}未知选项: $1${NC}"
                show_help
                exit 1
                ;;
        esac
    done
    
    # 完整部署模式
    if [ "$FULL" = true ]; then
        CHECK=true
        STOP=true
        BUILD=true
        RESTART=true
    fi
    
    # 执行部署流程
    echo ""
    echo -e "${YELLOW}开始部署...${NC}"
    echo ""
    
    # 1. 检查环境
    if [ "$CHECK" = true ]; then
        check_environment
        echo ""
    fi
    
    # 2. 停止服务
    if [ "$STOP" = true ]; then
        if [ -f "$SCRIPT_DIR/stop.sh" ]; then
            "$SCRIPT_DIR/stop.sh"
        fi
        echo ""
    fi
    
    # 3. 备份当前版本
    backup_current
    echo ""
    
    # 4. 拉取代码
    pull_code
    echo ""
    
    # 5. 安装依赖
    install_dependencies
    echo ""
    
    # 6. 构建应用
    if [ "$BUILD" = true ]; then
        clean_build
        build_app
        echo ""
    fi
    
    # 7. 重启服务
    if [ "$RESTART" = true ]; then
        if [ -f "$SCRIPT_DIR/start.sh" ]; then
            "$SCRIPT_DIR/start.sh"
        fi
        echo ""
    fi
    
    echo -e "${GREEN}========================================${NC}"
    echo -e "${GREEN}   部署完成！${NC}"
    echo -e "${GREEN}========================================${NC}"
}

# 执行主函数
main "$@"
