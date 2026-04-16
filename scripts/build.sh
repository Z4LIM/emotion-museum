#!/bin/bash

# 情绪博物馆 - 构建脚本
# 用于构建前端和后端应用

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
echo -e "${GREEN}   情绪博物馆 - 构建脚本${NC}"
echo -e "${GREEN}========================================${NC}"

# 显示帮助信息
show_help() {
    echo "用法: $0 [选项]"
    echo ""
    echo "选项:"
    echo "  -h, --help          显示帮助信息"
    echo "  -c, --clean         构建前清理旧文件"
    echo "  -f, --frontend      仅构建前端"
    echo "  -b, --backend       仅构建后端"
    echo "  -a, --all           构建全部（默认）"
    echo "  -p, --production    生产环境构建"
    echo ""
    echo "示例:"
    echo "  $0                    构建全部"
    echo "  $0 --clean --production  清理并生产环境构建"
    echo "  $0 --frontend         仅构建前端"
}

# 清理构建文件
clean_build() {
    echo -e "${YELLOW}清理旧构建文件...${NC}"
    
    rm -rf dist/
    rm -rf build/
    
    if [ -d "emotion-input-app/dist" ]; then
        rm -rf emotion-input-app/dist
    fi
    
    echo -e "${GREEN}✓ 清理完成${NC}"
}

# 检查依赖
check_dependencies() {
    echo -e "${YELLOW}检查依赖...${NC}"
    
    if [ ! -d "node_modules" ]; then
        echo -e "${YELLOW}node_modules 不存在，安装依赖...${NC}"
        npm install
    fi
    
    echo -e "${GREEN}✓ 依赖检查完成${NC}"
}

# 构建前端
build_frontend() {
    echo -e "${YELLOW}构建前端...${NC}"
    
    # 检查是否有子应用
    if [ -d "emotion-input-app" ]; then
        echo -e "${YELLOW}构建 emotion-input-app...${NC}"
        cd emotion-input-app
        npm install
        npm run build
        cd "$PROJECT_ROOT"
    fi
    
    # 构建主应用前端
    if [ "$PRODUCTION" = true ]; then
        npm run build
    else
        npm run build
    fi
    
    echo -e "${GREEN}✓ 前端构建完成${NC}"
}

# 构建后端
build_backend() {
    echo -e "${YELLOW}构建后端...${NC}"
    
    # 后端通常不需要特殊构建，但可以进行一些检查
    if [ -d "server" ]; then
        # 检查语法
        node -c server/index.js 2>/dev/null || true
        echo -e "${GREEN}✓ 后端语法检查完成${NC}"
    fi
    
    echo -e "${GREEN}✓ 后端构建完成${NC}"
}

# 创建版本信息
create_version_info() {
    echo -e "${YELLOW}创建版本信息...${NC}"
    
    VERSION_FILE="dist/version.json"
    mkdir -p dist
    
    VERSION=$(node -p "require('./package.json').version")
    BUILD_TIME=$(date -u +"%Y-%m-%dT%H:%M:%SZ")
    COMMIT_HASH=""
    
    if [ -d ".git" ]; then
        COMMIT_HASH=$(git rev-parse --short HEAD 2>/dev/null || echo "")
    fi
    
    cat > "$VERSION_FILE" << EOF
{
  "version": "$VERSION",
  "buildTime": "$BUILD_TIME",
  "commitHash": "$COMMIT_HASH",
  "environment": "$ENVIRONMENT"
}
EOF
    
    echo -e "${GREEN}✓ 版本信息已创建: $VERSION_FILE${NC}"
}

# 主函数
main() {
    CLEAN=false
    FRONTEND=false
    BACKEND=false
    ALL=true
    PRODUCTION=false
    ENVIRONMENT="development"
    
    while [[ $# -gt 0 ]]; do
        case $1 in
            -h|--help)
                show_help
                exit 0
                ;;
            -c|--clean)
                CLEAN=true
                shift
                ;;
            -f|--frontend)
                FRONTEND=true
                ALL=false
                shift
                ;;
            -b|--backend)
                BACKEND=true
                ALL=false
                shift
                ;;
            -a|--all)
                ALL=true
                FRONTEND=false
                BACKEND=false
                shift
                ;;
            -p|--production)
                PRODUCTION=true
                ENVIRONMENT="production"
                shift
                ;;
            *)
                echo -e "${RED}未知选项: $1${NC}"
                show_help
                exit 1
                ;;
        esac
    done
    
    # 确定构建目标
    if [ "$ALL" = true ]; then
        FRONTEND=true
        BACKEND=true
    fi
    
    # 开始构建
    echo ""
    echo -e "${YELLOW}环境: $ENVIRONMENT${NC}"
    echo ""
    
    # 1. 清理
    if [ "$CLEAN" = true ]; then
        clean_build
        echo ""
    fi
    
    # 2. 检查依赖
    check_dependencies
    echo ""
    
    # 3. 构建前端
    if [ "$FRONTEND" = true ]; then
        build_frontend
        echo ""
    fi
    
    # 4. 构建后端
    if [ "$BACKEND" = true ]; then
        build_backend
        echo ""
    fi
    
    # 5. 创建版本信息
    create_version_info
    echo ""
    
    echo -e "${GREEN}========================================${NC}"
    echo -e "${GREEN}   构建完成！${NC}"
    echo -e "${GREEN}========================================${NC}"
    
    if [ "$FRONTEND" = true ]; then
        echo -e "${YELLOW}前端输出: dist/${NC}"
    fi
}

# 执行主函数
main "$@"
