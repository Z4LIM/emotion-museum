#!/bin/bash

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

check_git() {
    if ! command -v git &> /dev/null; then
        log_error "Git 未安装，请先安装 Git"
        exit 1
    fi
}

check_gh_cli() {
    if ! command -v gh &> /dev/null; then
        log_warn "GitHub CLI 未安装，某些功能可能不可用"
        log_info "可以从 https://cli.github.com/ 安装 GitHub CLI"
    fi
}

init_git_repo() {
    if [ ! -d ".git" ]; then
        log_info "初始化 Git 仓库..."
        git init
        git add .
        git commit -m "Initial commit"
        log_info "Git 仓库初始化完成"
    else
        log_info "Git 仓库已存在"
    fi
}

create_github_repo() {
    local repo_name=$1
    local repo_description=$2
    local is_private=${3:-false}
    
    if command -v gh &> /dev/null; then
        log_info "使用 GitHub CLI 创建仓库..."
        local visibility="--public"
        if [ "$is_private" = true ]; then
            visibility="--private"
        fi
        
        gh repo create "$repo_name" $visibility --description "$repo_description" --source=. --remote=origin
        log_info "仓库创建成功"
    else
        log_warn "GitHub CLI 不可用，请手动创建仓库"
        echo "请访问 https://github.com/new 创建仓库，然后运行："
        echo "  git remote add origin https://github.com/你的用户名/$repo_name.git"
        echo "  git branch -M main"
        echo "  git push -u origin main"
    fi
}

push_to_github() {
    local branch=${1:-main}
    
    log_info "推送到 GitHub..."
    git branch -M "$branch"
    git push -u origin "$branch"
    log_info "推送完成"
}

setup_github_pages() {
    if command -v gh &> /dev/null; then
        log_info "配置 GitHub Pages..."
        gh repo edit --enable-pages --source=gh-pages --branch=gh-pages
        log_info "GitHub Pages 配置完成"
    else
        log_warn "请在 GitHub 仓库设置中手动配置 Pages"
    fi
}

deploy_to_gh_pages() {
    log_info "构建项目..."
    npm run build
    
    log_info "部署到 GitHub Pages..."
    if [ -d "dist" ]; then
        git checkout -b gh-pages || git checkout gh-pages
        git rm -rf .
        cp -r dist/* .
        touch .nojekyll
        git add .
        git commit -m "Deploy to GitHub Pages"
        git push origin gh-pages
        git checkout -
        log_info "部署完成！"
    else
        log_error "构建目录 dist 不存在"
        exit 1
    fi
}

show_help() {
    echo "GitHub 仓库部署脚本"
    echo ""
    echo "用法: $0 [命令] [选项]"
    echo ""
    echo "命令:"
    echo "  init                    初始化 Git 仓库"
    echo "  create <repo_name>      创建 GitHub 仓库"
    echo "  push [branch]           推送到 GitHub"
    echo "  deploy                  部署到 GitHub Pages"
    echo "  full <repo_name>        完整部署流程"
    echo "  help                    显示帮助信息"
    echo ""
    echo "示例:"
    echo "  $0 init"
    echo "  $0 create my-repo"
    echo "  $0 push main"
    echo "  $0 deploy"
    echo "  $0 full my-emotion-museum"
}

main() {
    check_git
    check_gh_cli
    
    case "${1:-help}" in
        init)
            init_git_repo
            ;;
        create)
            local repo_name=$2
            local repo_description=${3:-"Emotion Museum - 时间胶囊信笺平台"}
            if [ -z "$repo_name" ]; then
                log_error "请提供仓库名称"
                show_help
                exit 1
            fi
            init_git_repo
            create_github_repo "$repo_name" "$repo_description"
            ;;
        push)
            push_to_github "$2"
            ;;
        deploy)
            deploy_to_gh_pages
            ;;
        full)
            local repo_name=$2
            if [ -z "$repo_name" ]; then
                log_error "请提供仓库名称"
                show_help
                exit 1
            fi
            init_git_repo
            create_github_repo "$repo_name"
            push_to_github
            setup_github_pages
            log_info "完整部署流程完成！"
            ;;
        help|--help|-h)
            show_help
            ;;
        *)
            log_error "未知命令: $1"
            show_help
            exit 1
            ;;
    esac
}

main "$@"
