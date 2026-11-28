# DEPLOYMENT-GUIDE — gaoduanjichang.blog 部署与运营指南

## 1. 本地开发与构建命令

```bash
# 安装依赖
npm install

# 如更新了机场品牌 MD，重新导入结构化数据
node scripts/import-airports.js

# 清理并生成静态站点至 public/
npx hexo clean && npx hexo generate

# 本地预览（默认 http://localhost:4000）
npx hexo server
```

## 2. 上线前自动验收脚本

```bash
# 全站 SEO 规范、Canonical、H1、无 2027/Lorem/href="#" 检查
node scripts/validate-seo.js

# 全站内部链接完整性检查
node scripts/check-links.js

# IndexNow 变更清单预演（正式部署前使用 --dry-run）
node scripts/submit-indexnow.js --dry-run
```

## 3. 部署上线后 Bing Webmaster Tools 与 IndexNow 配置

1. **静态托管**：将 `public/` 目录部署至支持全站 HTTPS、自定义 404（指向 `/404.html` 返回真实 HTTP 404 状态码）及统一规范域名（`https://gaoduanjichang.blog/`，非 www 301 重定向）的静态托管平台（如 Cloudflare Pages / Vercel / Nginx）。
2. **Bing 站点验证**：
   - 当前尚未收到用户提供的真实 `BingSiteAuth.xml` 验证码，因此未生成伪造验证文件。
   - 上线后请登录 [Bing Webmaster Tools](https://www.bing.com/webmasters)，选择“添加站点” `https://gaoduanjichang.blog/`，下载官方提供的 `BingSiteAuth.xml` 放入 `source/` 目录并重新构建部署（或在 DNS 添加对应的 CNAME/TXT 验证记录）。
3. **提交 Sitemap**：在 Bing Webmaster Tools 中提交 `https://gaoduanjichang.blog/sitemap.xml`。
4. **执行 IndexNow 推送**：确认 `https://gaoduanjichang.blog/gaoduanjichang-2026-indexnow-key.txt` 可公网访问后，运行：
   ```bash
   node scripts/submit-indexnow.js
   ```
   记录返回的 HTTP 状态码（200 或 202 表示接收成功；注意提交不等于立即收录）。
