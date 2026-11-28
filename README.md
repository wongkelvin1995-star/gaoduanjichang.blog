# 高端机场 · gaoduanjichang.blog (Butterfly PRO)

专注高品质机场服务、IEPL/IPLC 专业网络线路架构、长期使用价值与透明资料研究的技术博客（Hexo 8.1.2 + Butterfly PRO 定制主题）。

## 核心特性

- **Butterfly PRO 极简技术博客设计**：`#F6F8FA` 页面底色、`#FFFFFF` 卡片、`#233745` 正文、`#087D79` 翡翠青强调色，自然湖景首屏与六段式首页布局。
- **34 篇原创深度技术文章**：完整覆盖首批 30 篇 P0/P1/P2 核心文章及扩展专题，涵盖专线技术、晚高峰测试、4K/8K 流媒体与 AI 办公。
- **18 家机场品牌资料库**：自动解析原始 Markdown 档案生成 `source/_data/airports.json` 及 26 章节品牌详情页，原样保留推广链接并标注 `rel="sponsored nofollow"`。
- **全站中文搜索**：基于静态 `search.json` 实现中英文检索、输入联想、键盘导航与结果高亮。
- **Bing 技术 SEO**：独立 Title/Description、Canonical、JSON-LD 结构化数据、洁净 `sitemap.xml`、`robots.txt` 与 IndexNow 变更推送脚本。

## 常用命令

```bash
npm run import-airports   # 从 content-source/airport-brand-md/ 重新导入品牌数据
npm run build             # 清理并生成静态站点至 public/
npm run validate          # 运行全站 SEO 检查与内部链接完整性检查
npm run server            # 启动本地预览服务器
```
