# 流媒体网络研究（Netflix / YouTube 4K-8K / Disney+）

## 1. 平台核心要求对比

- **Netflix 4K HDR**：官方建议持续 15–25 Mbps 以上单线程带宽 + 非受限版权片库出口 IP + 硬件 DRM（Windows Edge / macOS Safari / Widevine L1 设备）。
- **YouTube 4K / 8K**：对普通代理 IP 限制较少，核心看晚高峰单线程 Connection Speed（4K 建议 ≥ 40 Mbps，8K 建议 ≥ 100 Mbps）与本地硬件 AV1/VP9 解码能力。
- **Disney+**：对商业代理 IP 与 IPv6 泄漏较为敏感，需正式运营地区洁净出口 IP 及 25 Mbps 以上稳定带宽。

> 说明：本仓库与博客未对 18 家品牌执行平台账号实测播放验证，任何品牌是否支持特定片库与 4K 清晰度，均建议通过月付按[可复现测试方法](https://gaoduanjichang.blog/articles/streaming-testing/)自行验证。

## 2. 本站相关研究文章

- [Netflix机场选择与4K网络需求分析](https://gaoduanjichang.blog/articles/netflix/)
- [Netflix 4K HDR 播放与网络连接条件深度分析](https://gaoduanjichang.blog/articles/netflix-4k/)
- [YouTube 4K与8K视频的网络需求](https://gaoduanjichang.blog/articles/youtube-4k-8k/)
- [Disney+流媒体网络连接指南](https://gaoduanjichang.blog/articles/disney-plus/)
- [原生IP与流媒体访问能力解析](https://gaoduanjichang.blog/articles/native-ip/)
