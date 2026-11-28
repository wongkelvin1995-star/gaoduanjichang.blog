/**
 * scripts/import-airports.js
 * Reads all 18 brand MD files from content-source/airport-brand-md/,
 * parses structured brand facts, plan tables, affiliate links (preserved verbatim),
 * conflicts, and 26-chapter research sections into source/_data/airports.json.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const BRAND_MD_DIR = path.join(ROOT, 'content-source', 'airport-brand-md');
const OUTPUT_FILE = path.join(ROOT, 'source', '_data', 'airports.json');

const SLUG_MAP = {
  '01': { slug: 'lingdongyun', name: '灵动云', enName: 'Lingdong Cloud' },
  '02': { slug: 'twilight', name: '暮光加速', enName: 'Twilight' },
  '03': { slug: 'breezenet', name: '微风网络', enName: 'BreezeNet' },
  '04': { slug: 'flycat', name: '飞猫云', enName: 'FlyCat Cloud' },
  '05': { slug: 'dalaoyun', name: '大佬云', enName: 'Dalaoyun' },
  '06': { slug: 'flyv', name: '飞V', enName: 'FlyV' },
  '07': { slug: 'wavenet', name: '浪网', enName: 'WaveNet' },
  '08': { slug: 'yinxingren', name: '隐形人', enName: 'Invisible' },
  '09': { slug: 'laddercloud', name: '梯子云', enName: 'LadderCloud' },
  '10': { slug: 'wuyou', name: '无忧连接', enName: 'WorryFree' },
  '11': { slug: 'firefly', name: 'Firefly', enName: 'Firefly' },
  '12': { slug: 'globalcloud', name: '全球云', enName: 'GlobalCloud' },
  '13': { slug: 'lingmao', name: '灵猫网络', enName: 'Civet Network' },
  '14': { slug: 'flashleap', name: '闪跃 FlashLeap', enName: 'FlashLeap' },
  '15': { slug: 'kuajieyun', name: '跨界云', enName: 'Kuajie Cloud' },
  '16': { slug: 'sogo', name: 'Sogo云', enName: 'Sogo Cloud' },
  '17': { slug: 'u1s1', name: 'U1S1（有一说一）', enName: 'U1S1' },
  '18': { slug: 'v2cloud', name: '唯兔云（V2云）', enName: 'V2Cloud' }
};

function parseSections(content) {
  const lines = content.split(/\r?\n/);
  const sections = {};
  let currentNum = null;
  let currentTitle = null;
  let buffer = [];

  for (const line of lines) {
    const match = line.match(/^##\s+(\d{2})\.\s+(.+)$/);
    if (match) {
      if (currentNum !== null) {
        sections[currentNum] = {
          num: currentNum,
          title: currentTitle,
          body: buffer.join('\n').trim()
        };
      }
      currentNum = match[1];
      currentTitle = match[2].trim();
      buffer = [];
    } else if (currentNum !== null) {
      buffer.push(line);
    }
  }
  if (currentNum !== null) {
    sections[currentNum] = {
      num: currentNum,
      title: currentTitle,
      body: buffer.join('\n').trim()
    };
  }
  return sections;
}

function parsePlanTable(section07Body) {
  const plans = [];
  if (!section07Body) return plans;
  const lines = section07Body.split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed.startsWith('|') || trimmed.startsWith('|套餐') || trimmed.startsWith('|---')) {
      continue;
    }
    const cells = trimmed.split('|').slice(1, -1).map(c => c.trim());
    if (cells.length >= 6) {
      plans.push({
        name: cells[0],
        price: cells[1],
        cycle: cells[2],
        traffic: cells[3],
        monthlyEquiv: cells[4],
        perGb: cells[5]
      });
    }
  }
  return plans;
}

function extractAffiliateUrl(section06Body) {
  if (!section06Body) return '';
  const codeMatch = section06Body.match(/原始链接：`([^`]+)`/);
  if (codeMatch) return codeMatch[1].trim();
  const mdMatch = section06Body.match(/\]\((https?:\/\/[^\s)]+)\)/);
  if (mdMatch) return mdMatch[1].trim();
  return '';
}

function extractDomain(section05Body) {
  if (!section05Body) return '';
  const match = section05Body.match(/`([^`]+)`/);
  return match ? match[1].trim() : '';
}

function extractPromoCode(section24Body) {
  if (!section24Body) return '';
  const match = section24Body.match(/`([^`]+)`/);
  return match ? match[1].trim() : '';
}

function extractEditorialRank(content, fallbackOrder) {
  const match = content.match(/编辑排名\s*(\d+)/) || content.match(/编辑展示名次：(\d+)/);
  return match ? parseInt(match[1], 10) : fallbackOrder;
}

function extractNum(str) {
  if (!str) return 0;
  const m = String(str).match(/(\d+(?:\.\d+)?)/);
  return m ? parseFloat(m[1]) : 0;
}

function summarizeBrandFields(meta, sec, plans, promoCode) {
  const monthlyPlans = plans.filter(p => p.cycle && p.cycle.includes('月'));
  const entry = monthlyPlans[0] || plans[0] || { name: '-', price: '待核实', cycle: '待核实', traffic: '待核实' };
  const flagship = monthlyPlans.length > 1 ? monthlyPlans[monthlyPlans.length - 1] : (plans.length > 1 ? plans[plans.length - 1] : null);

  const uniqueCycles = Array.from(new Set(plans.map(p => p.cycle).filter(Boolean)));
  const cyclesDisplay = uniqueCycles.length ? uniqueCycles.join(' / ') : '待核实';

  const protoRaw = (sec['13']?.body || sec['12']?.body || '').split('。')[0].trim();
  let routeCategory = '待核实';
  if (/IEPL/i.test(protoRaw) && /IPLC/i.test(protoRaw)) routeCategory = 'IEPL/IPLC专线';
  else if (/IEPL/i.test(protoRaw)) routeCategory = 'IEPL专线';
  else if (/IPLC/i.test(protoRaw)) routeCategory = 'IPLC专线';
  else if (/BGP/i.test(protoRaw)) routeCategory = 'BGP/中转';
  else if (/SS|VLESS|Trojan|VMess|自研/i.test(protoRaw)) routeCategory = '协议/客户端待核';

  const routeDisplay = protoRaw ? (protoRaw.length > 36 ? protoRaw.slice(0, 36).replace(/[，、；\s]+$/, '') : protoRaw) : '线路与协议待核实';

  const nodesRaw = (sec['11']?.body || '').split('。')[0].trim();
  const nodesDisplay = nodesRaw ? (nodesRaw.length > 38 ? nodesRaw.slice(0, 38).replace(/[，、；\s]+$/, '') : nodesRaw) : '未取得完整地区清单';

  const clientRaw = (sec['19']?.body || '').split('。')[0].trim();
  const clientDisplay = /自研|专用/.test(clientRaw)
    ? '提及专用客户端，通用订阅需核对套餐'
    : 'Clash / Shadowrocket 兼容以当期订阅为准';

  const aiSupport = '未实测，需核对支持地区与出口IP';
  const streamingSupport = '未实测，建议月付验证播放与4K';

  const flagshipDisplay = flagship
    ? `${flagship.name} ${flagship.price}（${flagship.traffic}）`
    : '未收录更高阶旗舰档位';

  const coreFeature = `收录 ${plans.length} 条历史价目（${cyclesDisplay}），入门参考 ${entry.price}/${entry.traffic}`;
  const suitableRaw = (sec['27']?.body || '').split('。')[0].trim();
  const targetAudience = suitableRaw ? (suitableRaw.length > 38 ? suitableRaw.slice(0, 38).replace(/[，、；\s]+$/, '') : suitableRaw) : '建议月付验证后按需选择';

  const cardIntro = `${meta.name}（${meta.enName}）公开档案收录 ${plans.length} 条历史套餐（${cyclesDisplay}），入门参考 ${entry.price}（${entry.traffic}）${flagship ? `，高配参考 ${flagship.name}（${flagship.price}）` : ''}。外部资料标注：${routeDisplay}。适合先小额月付验证晚高峰表现再决策。`;

  return {
    entryPrice: entry.price,
    entryPriceNum: extractNum(entry.price),
    entryTraffic: entry.traffic,
    entryTrafficNum: extractNum(entry.traffic),
    entryCycle: entry.cycle,
    cyclesDisplay,
    flagshipDisplay,
    routeCategory,
    routeDisplay,
    nodesDisplay,
    clientDisplay,
    aiSupport,
    streamingSupport,
    coreFeature,
    targetAudience,
    cardIntro,
    promoDisplay: promoCode || '暂无已确认优惠码'
  };
}

function extractSources(section36Body) {
  if (!section36Body) return [];
  const lines = section36Body.split(/\r?\n/);
  const sources = [];
  for (const line of lines) {
    if (line.trim().startsWith('- ')) {
      sources.push(line.trim().slice(2).trim());
    }
  }
  return sources;
}

function extractFaqs(section33Body) {
  if (!section33Body) return [];
  const faqs = [];
  const blocks = section33Body.split(/^###\s+/m).filter(Boolean);
  for (const block of blocks) {
    const lines = block.trim().split(/\r?\n/);
    const q = lines[0].replace(/^\d+\.\s*/, '').trim();
    const a = lines.slice(1).join('\n').trim();
    if (q && a) {
      faqs.push({ question: q, answer: a });
    }
  }
  return faqs;
}

function mapTo26Chapters(sec, brandInfo) {
  // Maps the 36 source sections cleanly to the 26-chapter Butterfly PRO brand research structure
  return [
    { num: '01', title: '品牌介绍', content: sec['02']?.body || sec['01']?.body || '' },
    { num: '02', title: '品牌定位', content: sec['03']?.body || '' },
    { num: '03', title: '高品质服务价值', content: sec['09']?.body || sec['03']?.body || '' },
    {
      num: '04',
      title: '官网及专属推广入口',
      content: [sec['05']?.body, sec['06']?.body].filter(Boolean).join('\n\n')
    },
    { num: '05', title: '全部真实套餐价格', content: sec['07']?.body || '' },
    { num: '06', title: '旗舰套餐价值分析', content: sec['09']?.body || '' },
    { num: '07', title: '套餐流量及有效期', content: sec['08']?.body || sec['07']?.body || '' },
    { num: '08', title: '每GB流量成本分析', content: sec['10']?.body || '' },
    { num: '09', title: '网络线路架构', content: sec['12']?.body || '' },
    { num: '10', title: '全球节点覆盖', content: sec['11']?.body || '' },
    { num: '11', title: '网络协议', content: sec['13']?.body || '' },
    {
      num: '12',
      title: '客户端兼容性',
      content: [sec['19']?.body, sec['20']?.body, sec['21']?.body].filter(Boolean).join('\n\n')
    },
    { num: '13', title: '流媒体支持', content: sec['16']?.body || '' },
    { num: '14', title: 'AI工具支持', content: sec['17']?.body || '' },
    {
      num: '15',
      title: '晚高峰表现与评估方法',
      content: [sec['15']?.body, sec['14']?.body].filter(Boolean).join('\n\n')
    },
    { num: '16', title: '设备连接限制', content: sec['22']?.body || '' },
    { num: '17', title: '隐私与账户安全', content: sec['23']?.body || '' },
    { num: '18', title: '服务可靠性', content: sec['04']?.body || '' },
    { num: '19', title: '客户服务', content: sec['31']?.body || '' },
    {
      num: '20',
      title: '退款及升级政策',
      content: [sec['30']?.body, sec['24']?.body].filter(Boolean).join('\n\n')
    },
    { num: '21', title: '有依据的品牌优势', content: sec['25']?.body || '' },
    { num: '22', title: '品牌局限及不足', content: sec['26']?.body || '' },
    { num: '23', title: '适合使用人群', content: sec['27']?.body || '' },
    { num: '24', title: '不适合使用人群', content: sec['28']?.body || '' },
    {
      num: '25',
      title: '品牌常见问题',
      content: sec['33']?.body || ''
    },
    {
      num: '26',
      title: '资料来源及核验日期',
      content: [sec['29']?.body, sec['32']?.body, sec['36']?.body].filter(Boolean).join('\n\n')
    }
  ];
}

function main() {
  if (!fs.existsSync(BRAND_MD_DIR)) {
    console.error('Brand MD directory not found:', BRAND_MD_DIR);
    process.exit(1);
  }

  const files = fs.readdirSync(BRAND_MD_DIR)
    .filter(f => /^\d{2}_.*\.md$/.test(f) && !f.startsWith('00_'))
    .sort();

  const brands = [];
  for (const file of files) {
    const numPrefix = file.slice(0, 2);
    const meta = SLUG_MAP[numPrefix];
    if (!meta) {
      console.warn('No slug mapping for:', file);
      continue;
    }

    const raw = fs.readFileSync(path.join(BRAND_MD_DIR, file), 'utf8');
    const sec = parseSections(raw);
    const order = parseInt(numPrefix, 10);
    const plans = parsePlanTable(sec['07']?.body);
    const affiliateUrl = extractAffiliateUrl(sec['06']?.body);
    const domain = extractDomain(sec['05']?.body);
    const promoCode = extractPromoCode(sec['24']?.body);
    const editorialRank = extractEditorialRank(raw, order);
    const faqs = extractFaqs(sec['33']?.body);
    const sources = extractSources(sec['36']?.body);

    const hasConflict = Boolean(sec['07']?.body && sec['07'].body.includes('冲突'));
    const conflictNote = hasConflict
      ? (sec['07'].body.split('**差异与限制：**')[1] || '').trim()
      : '';

    const chapters = mapTo26Chapters(sec, meta);
    const cardFields = summarizeBrandFields(meta, sec, plans, promoCode);

    brands.push({
      order,
      editorialRank,
      name: meta.name,
      enName: meta.enName,
      slug: meta.slug,
      url: `/airports/${meta.slug}/`,
      plansUrl: `/airports/${meta.slug}/#ch-05`,
      sourceFile: file,
      verificationDate: '2026-11-27',
      domain,
      affiliateUrl,
      promoCode,
      planCount: plans.length,
      plans,
      hasConflict,
      conflictNote,
      ...cardFields,
      summary: (sec['02']?.body || '').slice(0, 180),
      positioning: sec['03']?.body || '',
      protocols: sec['13']?.body || '',
      architecture: sec['12']?.body || '',
      nodes: sec['11']?.body || '',
      performanceNote: sec['14']?.body || '',
      streamingNote: sec['16']?.body || '',
      aiNote: sec['17']?.body || '',
      pros: sec['25']?.body || '',
      cons: sec['26']?.body || '',
      suitableFor: sec['27']?.body || '',
      unsuitableFor: sec['28']?.body || '',
      faqs,
      sources,
      chapters
    });
  }

  fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify({
    generatedAt: '2026-11-27',
    totalBrands: brands.length,
    totalPlans: brands.reduce((sum, b) => sum + b.planCount, 0),
    brands
  }, null, 2), 'utf8');

  console.log(`Imported ${brands.length} brands (${brands.reduce((s, b) => s + b.planCount, 0)} plans) -> ${OUTPUT_FILE}`);
}

if (typeof hexo === 'undefined') {
  main();
}
