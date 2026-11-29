# 寧安大典 (Nerispedia)

基于 MediaWiki 1.45.1 的 wiki 项目，Docker 化部署，自定义皮肤 Nerispedia。

## 架构

```
154.9.24.158:5000/nerispedia (私有 Docker Registry)
    │
    ├── 本地开发: docker-compose.yml + docker-compose.override.yml
    │   ├── bind mount 皮肤/扩展 → 改完立刻生效
    │   └── .env 连远程数据库 154.9.24.158:8306
    │
    └── 服务器: docker-compose.yml
        ├── 拉镜像自包含，无 bind mount
        └── .env 连宿主机 MySQL (host.docker.internal:8306)
```

```
┌─ 本地 Windows ──────────────────────────────────────────────┐
│  docker-compose.yml          → image: 154.9.24.158:5000/... │
│  docker-compose.override.yml → build: . + bind mounts       │
│  .env                        → DB 连 154.9.24.158:8306      │
├─ 服务器 154.9.24.158 ───────────────────────────────────────┤
│  docker-compose.yml          → image: 154.9.24.158:5000/... │
│  .env                        → DB 连 host.docker.internal   │
│  MySQL 宿主机 :8306           → 容器通过 host-gateway 访问    │
│  Docker Registry :5000        → 镜像仓库                     │
└──────────────────────────────────────────────────────────────┘
```

## 文件说明

| 文件 | 用途 | 是否提交 |
|------|------|---------|
| `Dockerfile` | 基于 `mediawiki:1.45.1`，COPY src 到镜像 | ✅ |
| `docker-compose.yml` | 生产部署配置，从 Docker Hub 拉镜像 | ✅ |
| `docker-compose.override.yml` | 本地开发覆盖，build + bind mount | ✅ (仅本地使用) |
| `.dockerignore` | 排除 node_modules/vendor/.git/ 等 | ✅ |
| `.env` | 环境变量，区分本地/服务器 | ❌ |
| `.env.example` | .env 模板，不含密码 | ✅ |
| `.gitignore` | 排除 .env | ✅ |
| `src/LocalSettings.php` | MediaWiki 配置，通过环境变量读取敏感项 | ✅ |
| `src/skins/Nerispedia/` | 自定义皮肤，bind mount 实时编辑 | ✅ |

## 环境变量

| 变量 | 说明 | 本地值 | 服务器值 |
|------|------|--------|---------|
| `NERISPEDIA_ENV` | 环境类型 | `development` | `production` |
| `NERISPEDIA_SERVER` | wiki 访问地址 | `http://localhost:81` | `http://154.9.24.158:81` |
| `NERISPEDIA_DB_SERVER` | 数据库地址 | `154.9.24.158:8306` | `host.docker.internal:8306` |
| `NERISPEDIA_DB_PASSWORD` | 数据库密码 | `<YOUR_DB_PASSWORD>` | `<YOUR_DB_PASSWORD>` |

## 本地开发

```bash
# 启动（自动加载 docker-compose.override.yml + .env）
docker-compose up -d

# 修改皮肤 → 立刻生效（bind mount）
# 修改扩展 → 立刻生效（bind mount）
# 修改 LocalSettings.php → 立刻生效（bind mount）
# 修改其他 core 文件 → 需 rebuild

# 重新构建镜像
docker-compose build

# 查看日志
docker-compose logs -f
```

> 访问 http://localhost:81

## 发布到服务器

```bash
# 0. 本地登录私有仓库（仅首次）
docker login 154.9.24.158:5000 -u ConcerroX -p <YOUR_REGISTRY_PASSWORD>

# 1. 本地构建 + 推送镜像
docker build -t 154.9.24.158:5000/nerispedia:latest .
docker push 154.9.24.158:5000/nerispedia:latest

# 2. 服务器拉取 + 重启
ssh root@154.9.24.158 "cd /opt/nerispedia && docker pull 154.9.24.158:5000/nerispedia:latest && docker-compose up -d"
```

## 服务器首次部署

```bash
# 1. 创建目录并上传文件
ssh root@154.9.24.158 "mkdir -p /opt/nerispedia"
scp docker-compose.yml root@154.9.24.158:/opt/nerispedia/

# 2. 确保服务器 Docker 能访问 HTTP 私有仓库
# 如果 Docker daemon 还没配 insecure-registries，执行：
ssh root@154.9.24.158 "cat > /etc/docker/daemon.json << 'EOF'
{ \"insecure-registries\": [\"154.9.24.158:5000\"] }
EOF"
ssh root@154.9.24.158 "systemctl restart docker"

# 3. 服务器登录私有仓库（仅首次）
ssh root@154.9.24.158 "docker login 154.9.24.158:5000 -u ConcerroX -p <YOUR_REGISTRY_PASSWORD>"

# 4. 创建服务器 .env
ssh root@154.9.24.158 "cd /opt/nerispedia && cat > .env << 'EOF'
NERISPEDIA_ENV=production
NERISPEDIA_SERVER=http://154.9.24.158:81
NERISPEDIA_DB_SERVER=host.docker.internal:8306
NERISPEDIA_DB_PASSWORD=<YOUR_DB_PASSWORD>
EOF"

# 5. 启动
ssh root@154.9.24.158 "cd /opt/nerispedia && docker pull 154.9.24.158:5000/nerispedia:latest && docker-compose up -d"
```

## 常见操作

### 修改皮肤后发布

```bash
# 本地改完测试 → 推送镜像 → 服务器更新
docker build -t 154.9.24.158:5000/nerispedia:latest . && docker push 154.9.24.158:5000/nerispedia:latest
ssh root@154.9.24.158 "cd /opt/nerispedia && docker pull 154.9.24.158:5000/nerispedia:latest && docker-compose up -d"
```

### 修改配置后发布

`LocalSettings.php` 在服务器上是 bind mount 的……等等，服务器没有 bind mount。服务器用的是镜像内的文件。所以改 `LocalSettings.php` 也需要 rebuild 镜像。

> 如果频繁需要改配置，可以给 `docker-compose.yml` 也加上 `./src/LocalSettings.php` 的 bind mount。但可能没必要——配置稳定后用环境变量覆盖即可。

### 查看服务器日志

```bash
ssh root@154.9.24.158 "cd /opt/nerispedia && docker-compose logs -f"
```

### 服务器重启

```bash
ssh root@154.9.24.158 "cd /opt/nerispedia && docker-compose down && docker-compose up -d"
```

## 调试开关

本地 `.env` 设 `NERISPEDIA_ENV=development` 开启调试模式。生产服务器当前也保留错误显示，稳定后可修改 `LocalSettings.php` 中 production 块：

```php
} else {
    $wgShowExceptionDetails = false;  // 改为 false
    $wgCachePages = true;             // 改为 true
    // $wgDebugLogFile = "...";       // 注释掉
}
```
