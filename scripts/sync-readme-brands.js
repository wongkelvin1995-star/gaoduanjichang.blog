/**
 * scripts/sync-readme-brands.js
 * Reads source/_data/airports.json and updates the auto-managed brand table
 * and 18-brand detail blocks in README.md without touching manual sections.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const AIRPORTS_PATH = path.join(ROOT, 'source', '_data', 'airports.json');
const README_PATH = path.join(ROOT, 'README.md');
const SITE_URL = 'https://gaoduanjichang.blog';

function buildTable(brands) {
  const header = [
    '| 排名 | 机场名称 | 最低参考价格 | 套餐流量 | 核心特点 | 注册入口 | 品牌档案 |',
    '|---:|---|---|---|---|---|---|'
  ];

  const rows = brands.map((b, idx) => {
    const rank = String(idx + 1).padStart(2, '0');
    const monthly = (b.plans || []).filter(p => p.cycle && p.cycle.includes('月'));
    const plan = monthly[0] || (b.plans && b.plans[0]) || { price: '待核实', cycle: '待核实', traffic: '待核实' };
    const priceCell = `${plan.price} / ${plan.cycle}（${b.verificationDate.slice(0, 7)}历史参考）`;
    const trafficCell = plan.traffic;
    const featureCell = `${b.routeDisplay}；收录${b.planCount}条历史套餐`.slice(0, 55);
    const regCell = b.affiliateUrl ? `[立即注册](${b.affiliateUrl})` : '暂无入口';
    const profileCell = `[品牌档案](${SITE_URL}${b.url})`;
    return `| ${rank} | **${b.name}** | ${priceCell} | ${trafficCell} | ${featureCell} | ${regCell} | ${profileCell} |`;
  });

  return [...header, ...rows].join('\n');
}

function buildDetails(brands) {
  return brands.map((b, idx) => {
    const rank = String(idx + 1).padStart(2, '0');
    const monthly = (b.plans || []).filter(p => p.cycle && p.cycle.includes('月'));
    const plan = monthly[0] || (b.plans && b.plans[0]) || { name: '-', price: '待核实', cycle: '待核实', traffic: '待核实' };
    const consShort = (b.cons || '').split('。').slice(0, 2).join('。') || '未获取实时后台条款与同口径独立实测，购买前请以官方结算页为准。';
    const promoLine = b.promoCode ? `\n- **已确认历史优惠码**：\`${b.promoCode}\`（具体折扣与适用范围以结算页核对为准）` : '';

    return [
      `### ${rank}. ${b.name}（${b.enName}）`,
      '',
      `${b.name}（${b.enName}）公开历史档案共收录 ${b.planCount} 条套餐记录，涵盖 ${b.cyclesDisplay} 等付款方式。入门参考套餐为「${plan.name}」，历史参考价 ${plan.price}（${plan.cycle}，标注流量 ${plan.traffic}）${b.flagshipDisplay && !b.flagshipDisplay.startsWith('未收录') ? `；高配参考档位为 ${b.flagshipDisplay}` : ''}。外部资料标注线路与协议信息为：${b.routeDisplay}。节点覆盖参考：${b.nodesDisplay}。以上信息整理自公开历史资料（非本站独立实测结论），适合在下单前先以小额月付验证本地宽带兼容性与晚高峰稳定性。`,
      '',
      `- **最低参考套餐价格**：${plan.price}（${plan.name} · 历史参考，记录日期 ${b.verificationDate}）`,
      `- **套餐流量额度**：${plan.traffic}`,
      `- **实际付款周期**：${plan.cycle}（档案共收录：${b.cyclesDisplay}）`,
      `- **核心服务特点**：${b.coreFeature}`,
      `- **网络线路资料**：${b.routeDisplay}`,
      `- **客户端支持情况**：${b.clientDisplay}`,
      `- **适合使用人群**：${b.targetAudience}`,
      `- **已知使用限制**：${consShort.slice(0, 120)}${promoLine}`,
      `- **资料更新时间**：${b.verificationDate}`,
      `- **立即注册入口**：${b.affiliateUrl ? `[前往 ${b.name} 注册](${b.affiliateUrl})` : '暂无可用推广入口'}`,
      `- **完整品牌档案**：[查看 ${b.name} 26章节研究档案](${SITE_URL}${b.url})`
    ].join('\n');
  }).join('\n\n');
}

function main() {
  const data = JSON.parse(fs.readFileSync(AIRPORTS_PATH, 'utf8'));
  const brands = data.brands || [];
  let readme = fs.readFileSync(README_PATH, 'utf8');

  const tableBlock = `<!-- BRANDS_TABLE_START -->\n${buildTable(brands)}\n<!-- BRANDS_TABLE_END -->`;
  const detailBlock = `<!-- BRANDS_DETAIL_START -->\n${buildDetails(brands)}\n<!-- BRANDS_DETAIL_END -->`;

  if (!readme.includes('<!-- BRANDS_TABLE_START -->') || !readme.includes('<!-- BRANDS_DETAIL_START -->')) {
    console.error('Markers not found in README.md');
    process.exit(1);
  }

  readme = readme.replace(/<!-- BRANDS_TABLE_START -->[\s\S]*?<!-- BRANDS_TABLE_END -->/, tableBlock);
  readme = readme.replace(/<!-- BRANDS_DETAIL_START -->[\s\S]*?<!-- BRANDS_DETAIL_END -->/, detailBlock);

  fs.writeFileSync(README_PATH, readme, 'utf8');

  // Also sync docs/airport-brands.md and docs/airport-pricing.md
  const brandsMd = [
    '# 18 家机场品牌研究总览',
    '',
    `> 数据来源：\`source/_data/airports.json\`（核验日期：${data.generatedAt}，共收录 ${data.totalBrands} 家品牌、${data.totalPlans} 条历史套餐记录）。序号为编辑资料整理顺序，不构成实测性能排名。`,
    '',
    '| 序号 | 品牌名称 | 英文/别名 | 收录套餐数 | 付款周期 | 线路与协议参考 | 推广入口 | 完整26章档案 |',
    '|---:|---|---|---:|---|---|---|---|',
    ...brands.map((b, i) => `| ${String(i + 1).padStart(2, '0')} | **${b.name}** | ${b.enName} | ${b.planCount} 条 | ${b.cyclesDisplay} | ${b.routeDisplay} | ${b.affiliateUrl ? `[立即注册](${b.affiliateUrl})` : '暂无入口'} | [查看档案](${SITE_URL}${b.url}) |`)
  ].join('\n');
  fs.writeFileSync(path.join(ROOT, 'docs', 'airport-brands.md'), brandsMd, 'utf8');

  const pricingSections = [
    '# 2026 机场套餐价格与每 GB 成本研究总表',
    '',
    `> 核验日期：${data.generatedAt} · 共收录 ${data.totalBrands} 家品牌 ${data.totalPlans} 条公开历史价格记录。历史价格不等于商家今日实时在售承诺，购买前请以官方结算页为准。`,
    '',
    '更多成本计算方法请参阅：[机场每GB流量成本如何科学计算？](https://gaoduanjichang.blog/articles/per-gb-cost/) | [高端机场旗舰套餐价值分析](https://gaoduanjichang.blog/articles/airport-value/)',
    ''
  ];
  for (const b of brands) {
    pricingSections.push(`## ${String(b.order).padStart(2, '0')}. ${b.name}（${b.enName}）`);
    pricingSections.push('');
    pricingSections.push(`- 推广入口：${b.affiliateUrl ? `[前往 ${b.name}](${b.affiliateUrl})` : '暂无'} | 优惠码：\`${b.promoDisplay}\` | [查看26章档案](${SITE_URL}${b.url})`);
    pricingSections.push('');
    pricingSections.push('| 套餐名称 | 整期实付参考 | 付款周期 | 标注流量 | 折合月费 | 理论每GB |');
    pricingSections.push('|---|---:|---|---|---:|---:|');
    for (const p of b.plans) {
      pricingSections.push(`| ${p.name} | ${p.price} | ${p.cycle} | ${p.traffic} | ${p.monthlyEquiv} | ${p.perGb} |`);
    }
    pricingSections.push('');
  }
  fs.writeFileSync(path.join(ROOT, 'docs', 'airport-pricing.md'), pricingSections.join('\n'), 'utf8');

  console.log(`Synced ${brands.length} brands into README.md, docs/airport-brands.md, and docs/airport-pricing.md`);
}

if (typeof hexo === 'undefined') {
  main();
}
