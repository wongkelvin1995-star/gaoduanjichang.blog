# 专业网络线路技术研究（IEPL / IPLC / BGP / CN2）

## 1. 技术概念分层对比

不同网络术语处于不同的技术层级，不能混为一谈：

| 线路/技术名称 | 所属层级 | 核心工程特点 | 常见局限 |
|---|---|---|---|
| **IEPL（国际以太网专线）** | 二层跨境私有传输 | 基于以太网帧交换，避开公网国际出口拥堵，带宽扩容弹性较高 | 个人订阅为多用户共享大口专线，超售仍会卡顿 |
| **IPLC（国际私有租用线路）** | 物理/传输层私有电路 | 点对点端到端隔离，物理延迟高度可预期 | 扩容周期较长，需配合冗余路由防单点光缆维护 |
| **BGP（边界网关协议）** | 路由调度协议 | 国内多线 BGP 入口可消除电信/联通/移动第一跳跨网绕路 | 仅解决入口接入，出境段仍取决于中转或专线带宽 |
| **CN2（电信下一代承载网）** | 运营商骨干承载网 | CN2 GIA 双向走 AS4809，电信出境优化显著；CN2 GT 为半程优化 | 带宽采购成本高，联通/移动用户直连可能跨网绕路 |
| **公网直连** | 公共互联网传输 | 成本最低、中间转发少 | 极易受晚高峰国际出口拥塞与跨网路由震荡影响 |

## 2. 本站相关深度文章

- [IEPL 和 IPLC 有什么区别？](https://gaoduanjichang.blog/articles/iepl-vs-iplc/)
- [IEPL专线机场技术解析与选购指南](https://gaoduanjichang.blog/articles/iepl/)
- [IPLC专线机场的原理、特点与适用场景](https://gaoduanjichang.blog/articles/iplc/)
- [专线机场与中转机场的网络架构对比](https://gaoduanjichang.blog/articles/relay-vs-dedicated/)
- [BGP线路机场技术原理与服务价值](https://gaoduanjichang.blog/articles/bgp/)
- [CN2线路机场的特点及选择方法](https://gaoduanjichang.blog/articles/cn2/)
- [如何辨别机场宣传中的专线技术？](https://gaoduanjichang.blog/articles/dedicated-guide/)
