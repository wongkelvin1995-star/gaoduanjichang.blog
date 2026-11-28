const fs = require('fs');
const path = require('path');

const dir = path.resolve(__dirname, '..', 'source', 'images');
fs.mkdirSync(dir, { recursive: true });

const covers = [
  { name: 'cover-iepl-iplc.svg', bg1: '#E4EFEF', bg2: '#C7DDDD', label: 'IEPL / IPLC', sub: '专线网络架构对比', shape: '<rect x="65" y="75" width="90" height="125" rx="8" fill="#087D79" opacity="0.14"/><rect x="175" y="55" width="90" height="145" rx="8" fill="#087D79" opacity="0.22"/><rect x="285" y="75" width="90" height="125" rx="8" fill="#087D79" opacity="0.14"/><path d="M110,138 L220,128 L330,138" stroke="#087D79" stroke-width="3" fill="none"/>' },
  { name: 'cover-long-term.svg', bg1: '#E8F0F2', bg2: '#CFDFE2', label: '长期使用价值', sub: '稳定性与可靠性研究', shape: '<path d="M40,210 Q140,145 220,160 T400,90" stroke="#087D79" stroke-width="3.5" fill="none"/><circle cx="220" cy="160" r="7" fill="#087D79"/><circle cx="400" cy="90" r="7" fill="#087D79"/>' },
  { name: 'cover-peak-hours.svg', bg1: '#E6ECEF', bg2: '#C9D6DC', label: '晚高峰表现', sub: '20:00-23:00 拥塞分析', shape: '<rect x="60" y="155" width="34" height="60" rx="4" fill="#087D79" opacity="0.25"/><rect x="114" y="130" width="34" height="85" rx="4" fill="#087D79" opacity="0.4"/><rect x="168" y="95" width="34" height="120" rx="4" fill="#087D79" opacity="0.65"/><rect x="222" y="75" width="34" height="140" rx="4" fill="#087D79" opacity="0.85"/><rect x="276" y="110" width="34" height="105" rx="4" fill="#087D79" opacity="0.55"/><rect x="330" y="145" width="34" height="70" rx="4" fill="#087D79" opacity="0.3"/>' },
  { name: 'cover-streaming.svg', bg1: '#EBF1F0', bg2: '#D1E0DD', label: '4K / 8K 流媒体', sub: 'Netflix 与 YouTube 带宽', shape: '<rect x="95" y="70" width="250" height="140" rx="12" fill="#FFFFFF" stroke="#087D79" stroke-width="2.5" opacity="0.9"/><polygon points="205,115 205,165 248,140" fill="#087D79"/>' },
  { name: 'cover-ai-office.svg', bg1: '#E7F0EE', bg2: '#CAE0DC', label: 'AI 与海外办公', sub: 'ChatGPT / Claude 网络选型', shape: '<circle cx="170" cy="138" r="46" fill="none" stroke="#087D79" stroke-width="2.5" opacity="0.5"/><circle cx="270" cy="138" r="46" fill="none" stroke="#087D79" stroke-width="2.5" opacity="0.8"/><circle cx="220" cy="138" r="10" fill="#087D79"/>' },
  { name: 'cover-value.svg', bg1: '#EAEFEF', bg2: '#D2DFDF', label: '旗舰套餐价值', sub: '每GB成本与周期对比', shape: '<rect x="85" y="85" width="270" height="105" rx="10" fill="#FFFFFF" stroke="#087D79" stroke-width="2" opacity="0.85"/><line x1="110" y1="120" x2="330" y2="120" stroke="#DCE6E5" stroke-width="3"/><line x1="110" y1="150" x2="260" y2="150" stroke="#087D79" stroke-width="4"/>' },
  { name: 'cover-privacy.svg', bg1: '#E5ECEE', bg2: '#C8D8DC', label: '隐私与安全', sub: '订阅链接与账户防护', shape: '<path d="M220,62 L290,92 L290,145 C290,185 258,210 220,225 C182,210 150,185 150,145 L150,92 Z" fill="#087D79" opacity="0.16" stroke="#087D79" stroke-width="2.5"/>' },
  { name: 'cover-default.svg', bg1: '#EBF1F2', bg2: '#D4E2E4', label: '高端机场研究', sub: 'Premium Network 2026', shape: '<circle cx="220" cy="138" r="55" fill="#087D79" opacity="0.12" stroke="#087D79" stroke-width="2"/>' }
];

if (typeof hexo === 'undefined') {
  for (const c of covers) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 275" width="440" height="275" role="img" aria-label="${c.label}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${c.bg1}"/>
      <stop offset="100%" stop-color="${c.bg2}"/>
    </linearGradient>
  </defs>
  <rect width="440" height="275" fill="url(#g)"/>
  ${c.shape}
  <rect x="20" y="208" width="400" height="48" rx="8" fill="#FFFFFF" opacity="0.88"/>
  <text x="36" y="232" font-family="sans-serif" font-size="16" font-weight="700" fill="#233745">${c.label}</text>
  <text x="36" y="249" font-family="sans-serif" font-size="12" fill="#647684">${c.sub}</text>
</svg>`;
    fs.writeFileSync(path.join(dir, c.name), svg, 'utf8');
  }
  console.log('Generated', covers.length, 'cover SVGs');
}
