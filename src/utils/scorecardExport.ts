import { TOPIC_NAME_MAP } from '../data/metadata';
import { formatTimer, type MockScoreSummary } from './qaEngine';

function escapeXml(str: string): string {
  return str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export function buildScorecardText(summary: MockScoreSummary, roleLabel: string): string {
  const topLines = summary.topicBreakdown
    .slice(0, 5)
    .map((r) => `  - ${TOPIC_NAME_MAP.get(r.topicSlug) ?? r.topicSlug}: ${r.scorePercent}% (${r.nailed}/${r.total} nailed)`)
    .join('\n');

  return [
    `DevOps Practice v2.0 — Mock Interview Readiness Card`,
    `Track: ${roleLabel}`,
    `Score: ${summary.weightedScore.toFixed(summary.weightedScore % 1 === 0 ? 0 : 1)} / ${summary.total} (${summary.scorePercent}%) — ${summary.verdict}`,
    `Breakdown: ${summary.nailed} Nailed · ${summary.polish} Needs Polish · ${summary.missed} Missed`,
    `Avg Time: ${formatTimer(summary.averageSeconds)} / question`,
    topLines ? `\nTopics:\n${topLines}` : '',
    `\nPractice free at https://practice.atrivedi.online/mock`,
  ]
    .filter(Boolean)
    .join('\n');
}

export function buildScorecardSvg(summary: MockScoreSummary, roleLabel: string): string {
  const rows = summary.topicBreakdown.slice(0, 5);
  const rowsSvg = rows
    .map((row, i) => {
      const y = 264 + i * 38;
      const name = escapeXml(TOPIC_NAME_MAP.get(row.topicSlug) ?? row.topicSlug);
      const barWidth = Math.max(4, Math.round((row.scorePercent / 100) * 320));
      const color =
        row.scorePercent >= 75 ? '#059669' : row.scorePercent >= 50 ? '#6D28D9' : '#E11D48';
      return `
        <text x="56" y="${y}" font-family="Figtree, system-ui, sans-serif" font-size="14" font-weight="600" fill="#111116">${name}</text>
        <rect x="260" y="${y - 11}" width="320" height="12" rx="6" fill="#EFEFF4" />
        <rect x="260" y="${y - 11}" width="${barWidth}" height="12" rx="6" fill="${color}" />
        <text x="614" y="${y}" font-family="JetBrains Mono, monospace" font-size="13" font-weight="700" text-anchor="end" fill="#343440">${row.scorePercent}%</text>
      `;
    })
    .join('\n');

  const scoreDisplay = summary.weightedScore % 1 === 0
    ? String(summary.weightedScore)
    : summary.weightedScore.toFixed(1);

  const height = Math.max(440, 310 + rows.length * 38);

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="680" height="${height}" viewBox="0 0 680 ${height}">
  <rect width="680" height="${height}" rx="20" fill="#FAFAFB" stroke="#E4E4EA" stroke-width="2" />
  <rect x="0" y="0" width="680" height="8" fill="#F95738" />

  <text x="56" y="54" font-family="JetBrains Mono, monospace" font-size="12" font-weight="600" fill="#F95738">DEVOPS PRACTICE · MOCK READINESS CARD</text>
  <text x="56" y="88" font-family="Bricolage Grotesque, Figtree, system-ui, sans-serif" font-size="28" font-weight="800" fill="#111116">${escapeXml(summary.verdict)}</text>
  <text x="56" y="114" font-family="Figtree, system-ui, sans-serif" font-size="15" fill="#666678">${escapeXml(roleLabel)} · Avg ${escapeXml(formatTimer(summary.averageSeconds))}/question</text>

  <rect x="56" y="138" width="568" height="82" rx="14" fill="#FFFFFF" stroke="#E4E4EA" stroke-width="1.5" />
  <text x="84" y="176" font-family="JetBrains Mono, monospace" font-size="34" font-weight="700" fill="#111116">${escapeXml(scoreDisplay)} / ${summary.total}</text>
  <text x="84" y="200" font-family="Figtree, system-ui, sans-serif" font-size="13" fill="#666678">${summary.scorePercent}% Readiness Score</text>

  <text x="348" y="168" font-family="JetBrains Mono, monospace" font-size="15" font-weight="700" fill="#059669">${summary.nailed} Nailed</text>
  <text x="456" y="168" font-family="JetBrains Mono, monospace" font-size="15" font-weight="700" fill="#6D28D9">${summary.polish} Polish</text>
  <text x="550" y="168" font-family="JetBrains Mono, monospace" font-size="15" font-weight="700" fill="#E11D48">${summary.missed} Missed</text>
  <text x="348" y="196" font-family="Figtree, system-ui, sans-serif" font-size="12" fill="#666678">Self-graded spoken mock loop</text>

  <text x="56" y="242" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600" fill="#666678">TOPIC BREAKDOWN</text>
  ${rowsSvg}

  <line x1="56" y1="${height - 52}" x2="624" y2="${height - 52}" stroke="#E4E4EA" stroke-width="1" />
  <text x="56" y="${height - 26}" font-family="JetBrains Mono, monospace" font-size="12" fill="#666678">practice.atrivedi.online/mock</text>
  <text x="624" y="${height - 26}" font-family="Figtree, system-ui, sans-serif" font-size="12" text-anchor="end" fill="#666678">DevOps Practice v2.0.0</text>
</svg>`;
}

export function downloadScorecardSvg(summary: MockScoreSummary, roleLabel: string): void {
  const svg = buildScorecardSvg(summary, roleLabel);
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `devops-mock-scorecard-${summary.scorePercent}pct.svg`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export async function downloadScorecardPng(summary: MockScoreSummary, roleLabel: string): Promise<boolean> {
  const svg = buildScorecardSvg(summary, roleLabel);
  const svgBlob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  try {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('SVG render failed'));
      img.src = url;
    });

    const scale = 2;
    const canvas = document.createElement('canvas');
    canvas.width = img.width * scale;
    canvas.height = img.height * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;
    ctx.scale(scale, scale);
    ctx.drawImage(img, 0, 0);

    const pngUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = pngUrl;
    a.download = `devops-mock-scorecard-${summary.scorePercent}pct.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    return true;
  } catch {
    downloadScorecardSvg(summary, roleLabel);
    return false;
  } finally {
    URL.revokeObjectURL(url);
  }
}
