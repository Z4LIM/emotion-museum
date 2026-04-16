#!/bin/bash

# 情绪博物馆 - 一键启动脚本
# 集成依赖检查、环境检查、启动流程

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
cd "$PROJECT_ROOT"

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}   情绪博物馆 - 一键启动脚本${NC}"
echo -e "${GREEN}========================================${NC}"

# 显示帮助信息
show_help() {
    echo "用法: $0 [选项]"
    echo ""
    echo "选项:"
    echo "  -h, --help          显示帮助信息"
    echo "  -s, --skip-checks   跳过环境检查"
    echo "  -b, --build         启动前构建应用"
    echo "  -d, --daemon        后台运行"
    echo "  -y, --yes           自动确认所有提示"
    echo ""
    echo "示例:"
    echo "  $0                    交互式一键启动"
    echo "  $0 --build --daemon  构建后后台启动"
    echo "  $0 --yes             全自动启动"
}

# 检查 Node.js 版本
check_node_version() {
    echo -e "${CYAN}检查 Node.js 版本...${NC}"
    
    if ! command -v node &> /dev/null; then
        echo -e "${RED}✗ 未找到 Node.js${NC}"
        echo -e "${YELLOW}请安装 Node.js 18.0 或更高版本${NC}"
        echo -e "${BLUE}下载地址: https://nodejs.org/${NC}"
        return 1
    fi
    
    NODE_VERSION=$(node --version | sed 's/v//')
    NODE_MAJOR=$(echo "$NODE_VERSION" | cut -d. -f1)
    NODE_MINOR=$(echo "$NODE_VERSION" | cut -d. -f2)
    
    echo -e "${BLUE}当前 Node.js 版本: v$NODE_VERSION${NC}"
    
    if [ "$NODE_MAJOR" -lt 18 ]; then
        echo -e "${RED}✗ Node.js 版本过低，需要 18.0 或更高${NC}"
        return 1
    fi
    
    echo -e "${GREEN}✓ Node.js 版本检查通过${NC}"
    return 0
}

# 检查 npm 版本
check_npm_version() {
    echo -e "${CYAN}检查 npm 版本...${NC}"
    
    if ! command -v npm &> /dev/null; then
        echo -e "${RED}✗ 未找到 npm${NC}"
        return 1
    fi
    
    NPM_VERSION=$(npm --version)
    echo -e "${BLUE}当前 npm 版本: $NPM_VERSION${NC}"
    echo -e "${GREEN}✓ npm 检查通过${NC}"
    return 0
}

# 检查 MongoDB
check_mongodb() {
    echo -e "${CYAN}检查 MongoDB...${NC}"
    
    if command -v mongod &> /dev/null; then
        MONGO_VERSION=$(mongod --version | head -n1 | awk '{print $3}')
        echo -e "${BLUE}MongoDB 已安装: $MONGO_VERSION${NC}"
        echo -e "${GREEN}✓ MongoDB 检查通过${NC}"
        return 0
    else
        echo -e "${YELLOW}⚠ 未找到本地 MongoDB${NC}"
        echo -e "${YELLOW}请确保 MongoDB 正在运行或配置远程连接${NC}"
        echo -e "${BLUE}远程连接可通过 .env 文件中的 MONGO_URI 配置${NC}"
        return 0
    fi
}

# 检查端口
check_ports() {
    echo -e "${CYAN}检查端口占用...${NC}"
    
    SERVER_PORT=${PORT:-5000}
    CLIENT_PORT=5173
    
    PORT_CONFLICT=false
    
    if lsof -ti:$SERVER_PORT > /dev/null 2>&1; then
        echo -e "${RED}✗ 端口 $SERVER_PORT (后端) 已被占用${NC}"
        PORT_CONFLICT=true
    else
        echo -e "${GREEN}✓ 端口 $SERVER_PORT (后端) 可用${NC}"
    fi
    
    if lsof -ti:$CLIENT_PORT > /dev/null 2>&1; then
        echo -e "${RED}✗ 端口 $CLIENT_PORT (前端) 已被占用${NC}"
        PORT_CONFLICT=true
    else
        echo -e "${GREEN}✓ 端口 $CLIENT_PORT (前端) 可用${NC}"
    fi
    
    if [ "$PORT_CONFLICT" = true ]; then
        if [ "$AUTO_YES" != true ]; then
            echo ""
            read -p "是否停止占用端口的进程? (y/N): " -n 1 -r
            echo
            if [[ $REPLY =~ ^[Yy]$ ]]; then
                "$SCRIPT_DIR/stop.sh" --force
            else
                echo -e "${RED}请手动释放端口后重试${NC}"
                return 1
            fi
        else
            echo -e "${YELLOW}自动停止占用端口的进程...${NC}"
            "$SCRIPT_DIR/stop.sh" --force
        fi
    fi
    
    return 0
}

# 检查并安装依赖
check_dependencies() {
    echo -e "${CYAN}检查项目依赖...${NC}"
    
    if [ ! -d "node_modules" ]; then
        echo -e "${YELLOW}node_modules 不存在${NC}"
        if [ "$AUTO_YES" != true ]; then
            read -p "是否安装依赖? (Y/n): " -n 1 -r
            echo
            if [[ ! $REPLY =~ ^[Nn]$ ]]; then
                install_dependencies
            else
                echo -e "${RED}依赖未安装，无法继续${NC}"
                return 1
            fi
        else
            install_dependencies
        fi
    else
        echo -e "${GREEN}✓ node_modules 存在${NC}"
        
        if [ "$AUTO_YES" != true ]; then
            read -p "是否检查依赖更新? (y/N): " -n 1 -r
            echo
            if [[ $REPLY =~ ^[Yy]$ ]]; then
                npm install
            fi
        fi
    fi
    
    return 0
}

# 安装依赖
install_dependencies() {
    echo -e "${YELLOW}安装依赖中...${NC}"
    npm install
    echo -e "${GREEN}✓ 依赖安装完成${NC}"
}

# 检查环境变量文件
check_env_file() {
    echo -e "${CYAN}检查环境变量配置...${NC}"
    
    if [ ! -f ".env" ]; then
        echo -e "${YELLOW}未找到 .env 文件${NC}"
        
        if [ -f ".env.example" ]; then
            if [ "$AUTO_YES" != true ]; then
                read -p "是否从 .env.example 创建 .env? (Y/n): " -n 1 -r
                echo
                if [[ ! $REPLY =~ ^[Nn]$ ]]; then
                    cp .env.example .env
                    echo -e "${GREEN}✓ 已创建 .env 文件${NC}"
                    echo -e "${YELLOW}请编辑 .env 文件配置您的环境变量${NC}"
                    
                    if [ "$AUTO_YES" != true ]; then
                        read -p "是否现在编辑 .env 文件? (y/N): " -n 1 -r
                        echo
                        if [[ $REPLY =~ ^[Yy]$ ]]; then
                            ${EDITOR:-nano} .env
                        fi
                    fi
                else
                    echo -e "${RED}需要 .env 文件才能继续${NC}"
                    return 1
                fi
            else
                cp .env.example .env
                echo -e "${GREEN}✓ 已创建 .env 文件${NC}"
            fi
        else
            echo -e "${RED}未找到 .env.example 文件${NC}"
            return 1
        fi
    else
        echo -e "${GREEN}✓ .env 文件存在${NC}"
    fi
    
    return 0
}

# 生成随机密钥
generate_secret_keys() {
    echo -e "${CYAN}检查安全配置...${NC}"
    
    local env_updated=false
    
    if grep -q "JWT_SECRET=your-strong-jwt-secret" .env; then
        local new_jwt_secret=$(openssl rand -hex 32 2>/dev/null || head -c 32 /dev/urandom | xxd -p 2>/dev/null || echo "fallback-secret-please-change")
        sed -i.bak "s/JWT_SECRET=your-strong-jwt-secret-key-change-this-in-production/JWT_SECRET=$new_jwt_secret/" .env
        rm -f .env.bak
        echo -e "${GREEN}✓ 已生成随机 JWT_SECRET${NC}"
        env_updated=true
    fi
    
    if grep -q "ENCRYPTION_KEY=your-encryption-key" .env; then
        local new_encryption_key=$(openssl rand -hex 32 2>/dev/null || head -c 32 /dev/urandom | xxd -p 2>/dev/null || echo "fallback-encryption-key-please-change")
        sed -i.bak "s/ENCRYPTION_KEY=your-encryption-key-here-min-32-chars/ENCRYPTION_KEY=$new_encryption_key/" .env
        rm -f .env.bak
        echo -e "${GREEN}✓ 已生成随机 ENCRYPTION_KEY${NC}"
        env_updated=true
    fi
    
    if [ "$env_updated" = true ]; then
        echo -e "${YELLOW}⚠ 已更新 .env 文件中的安全配置${NC}"
    else
        echo -e "${GREEN}✓ 安全配置检查完成${NC}"
    fi
}

# 主函数
main() {
    SKIP_CHECKS=false
    BUILD=false
    DAEMON=false
    AUTO_YES=false
    
    while [[ $# -gt 0 ]]; do
        case $1 in
            -h|--help)
                show_help
                exit 0
                ;;
            -s|--skip-checks)
                SKIP_CHECKS=true
                shift
                ;;
            -b|--build)
                BUILD=true
                shift
                ;;
            -d|--daemon)
                DAEMON=true
                shift
                ;;
            -y|--yes)
                AUTO_YES=true
                shift
                ;;
            *)
                echo -e "${RED}未知选项: $1${NC}"
                show_help
                exit 1
                ;;
        esac
    done
    
    echo ""
    echo -e "${CYAN}开始环境检查和初始化...${NC}"
    echo ""
    
    # 执行环境检查
    if [ "$SKIP_CHECKS" != true ]; then
        check_node_version || exit 1
        echo ""
        check_npm_version || exit 1
        echo ""
        check_mongodb
        echo ""
        check_ports || exit 1
        echo ""
    else
        echo -e "${YELLOW}跳过环境检查${NC}"
        echo ""
    fi
    
    # 检查依赖
    check_dependencies || exit 1
    echo ""
    
    # 检查环境变量
    check_env_file || exit 1
    echo ""
    
    # 生成安全密钥
    generate_secret_keys
    echo ""
    
    # 构建应用
    if [ "$BUILD" = true ]; then
        echo -e "${CYAN}构建应用...${NC}"
        "$SCRIPT_DIR/build.sh"
        echo ""
    fi
    
    # 启动服务
    echo -e "${GREEN}========================================${NC}"
    echo -e "${GREEN}   准备启动服务${NC}"
    echo -e "${GREEN}========================================${NC}"
    echo ""
    
    START_ARGS=""
    if [ "$DAEMON" = true ]; then
        START_ARGS="$START_ARGS --daemon"
    fi
    
    "$SCRIPT_DIR/start.sh" $START_ARGS --wait
}

# 执行主函数
main "$@"
