import { Copy } from 'lucide-react';
import type { QuestionVisual } from '../types/qa';

interface QuestionVisualsProps {
  visuals: QuestionVisual[];
  onCopyCode?: (snippet: string) => void;
}

/**
 * Renders architectural SVG diagrams, performance/scaling graphs, comparison tables,
 * ASCII flow diagrams, and code blocks inline inside expanded Q&A answers while strictly
 * respecting the platform's existing Stone & Graphite + Cobalt Blue CSS tokens.
 */
export function QuestionVisuals({ visuals, onCopyCode }: QuestionVisualsProps) {
  if (!visuals || visuals.length === 0) return null;

  return (
    <div className="mt-4 space-y-3">
      {visuals.map((visual, idx) => (
        <figure
          key={`${visual.type}-${visual.title}-${idx}`}
          className="rounded-lg bg-[var(--surface-code-block)] border border-[var(--divider)] overflow-hidden"
        >
          <div className="px-3.5 py-2 border-b border-[var(--divider)] bg-[var(--surface-soft)] flex items-center justify-between gap-2">
            <figcaption className="text-xs font-semibold text-[var(--ink-2)] truncate">
              {visual.title}
            </figcaption>
            {visual.type === 'code' && visual.content && onCopyCode && (
              <button
                type="button"
                onClick={() => onCopyCode(visual.content!)}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--ink-3)] hover:text-[var(--brand-1)] transition-colors cursor-pointer shrink-0"
              >
                <Copy className="w-3 h-3" aria-hidden="true" />
                <span>Copy</span>
              </button>
            )}
          </div>

          {visual.type === 'svg-diagram' && visual.diagramKey && (
            <div className="p-3 sm:p-4 overflow-x-auto">
              <ArchitecturalDiagram diagramKey={visual.diagramKey} />
            </div>
          )}

          {visual.type === 'ascii' && visual.content && (
            <pre className="p-3.5 text-[12px] sm:text-[12.5px] leading-[1.45] font-mono text-[var(--ink-1)] overflow-x-auto whitespace-pre">
              {visual.content}
            </pre>
          )}

          {visual.type === 'code' && visual.content && (
            <pre className="p-3.5 text-[12px] sm:text-[12.5px] leading-[1.5] font-mono text-[var(--ink-1)] overflow-x-auto whitespace-pre">
              <code>{visual.content}</code>
            </pre>
          )}

          {visual.type === 'table' && visual.table && (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[13px]">
                <thead>
                  <tr className="bg-[var(--surface-soft)] border-b border-[var(--divider)]">
                    {visual.table.headers.map((header, hIdx) => (
                      <th
                        key={hIdx}
                        className="px-3.5 py-2 font-semibold text-[var(--ink-1)] whitespace-nowrap"
                      >
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--divider)]">
                  {visual.table.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="bg-[var(--surface-elv)]/60">
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={`px-3.5 py-2 align-top text-[var(--ink-2)] ${
                            cIdx === 0 ? 'font-medium text-[var(--ink-1)]' : ''
                          }`}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {visual.caption && (
            <p className="px-3.5 py-2 border-t border-[var(--divider)] text-[11.5px] text-[var(--ink-3)]">
              {visual.caption}
            </p>
          )}
        </figure>
      ))}
    </div>
  );
}

function SvgArrowDefs() {
  return (
    <defs>
      <marker
        id="dp-arrow"
        viewBox="0 0 10 10"
        refX="8"
        refY="5"
        markerWidth="6"
        markerHeight="6"
        orient="auto-start-reverse"
      >
        <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--brand-1)" />
      </marker>
      <marker
        id="dp-arrow-muted"
        viewBox="0 0 10 10"
        refX="8"
        refY="5"
        markerWidth="6"
        markerHeight="6"
        orient="auto-start-reverse"
      >
        <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--ink-3)" />
      </marker>
      <marker
        id="dp-arrow-warm"
        viewBox="0 0 10 10"
        refX="8"
        refY="5"
        markerWidth="6"
        markerHeight="6"
        orient="auto-start-reverse"
      >
        <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--accent-warm)" />
      </marker>
    </defs>
  );
}

function ArchitecturalDiagram({ diagramKey }: { diagramKey: string }) {
  const baseSvgClass = 'w-full max-w-[680px] mx-auto h-auto block select-none';

  switch (diagramKey) {
    case 'k8s-architecture':
      return (
        <svg viewBox="0 0 680 250" className={baseSvgClass} role="img" aria-label="Kubernetes Cluster Architecture">
          <SvgArrowDefs />
          {/* Control Plane */}
          <rect x="14" y="14" width="290" height="222" rx="10" fill="var(--surface-elv)" stroke="var(--brand-1)" strokeWidth="1.5" />
          <text x="28" y="36" fill="var(--brand-1)" fontSize="12" fontWeight="700">Control Plane</text>
          <rect x="28" y="50" width="262" height="40" rx="7" fill="var(--brand-soft)" stroke="var(--brand-1)" strokeWidth="1" />
          <text x="159" y="70" textAnchor="middle" fill="var(--ink-1)" fontSize="12" fontWeight="700">kube-apiserver (REST / Auth / Admission)</text>
          <text x="159" y="84" textAnchor="middle" fill="var(--ink-3)" fontSize="10">Single entry point for kubectl &amp; controllers</text>

          <rect x="28" y="106" width="80" height="52" rx="7" fill="var(--surface-soft)" stroke="var(--divider)" />
          <text x="68" y="128" textAnchor="middle" fill="var(--ink-1)" fontSize="11" fontWeight="700">etcd</text>
          <text x="68" y="144" textAnchor="middle" fill="var(--ink-3)" fontSize="9.5">Raft KV Store</text>

          <rect x="118" y="106" width="82" height="52" rx="7" fill="var(--surface-soft)" stroke="var(--divider)" />
          <text x="159" y="128" textAnchor="middle" fill="var(--ink-1)" fontSize="11" fontWeight="700">scheduler</text>
          <text x="159" y="144" textAnchor="middle" fill="var(--ink-3)" fontSize="9.5">Node Binding</text>

          <rect x="210" y="106" width="80" height="52" rx="7" fill="var(--surface-soft)" stroke="var(--divider)" />
          <text x="250" y="128" textAnchor="middle" fill="var(--ink-1)" fontSize="11" fontWeight="700">controller</text>
          <text x="250" y="144" textAnchor="middle" fill="var(--ink-3)" fontSize="9.5">Reconcile Loops</text>

          <rect x="28" y="174" width="262" height="46" rx="7" fill="var(--surface-soft)" stroke="var(--divider)" />
          <text x="159" y="195" textAnchor="middle" fill="var(--ink-1)" fontSize="11" fontWeight="600">cloud-controller-manager</text>
          <text x="159" y="210" textAnchor="middle" fill="var(--ink-3)" fontSize="9.5">ELB / EBS / Route tables via Cloud APIs</text>

          <line x1="68" y1="106" x2="68" y2="90" stroke="var(--brand-1)" strokeWidth="1.2" markerEnd="url(#dp-arrow)" markerStart="url(#dp-arrow)" />
          <line x1="159" y1="106" x2="159" y2="90" stroke="var(--brand-1)" strokeWidth="1.2" markerEnd="url(#dp-arrow)" />
          <line x1="250" y1="106" x2="250" y2="90" stroke="var(--brand-1)" strokeWidth="1.2" markerEnd="url(#dp-arrow)" />

          {/* Worker Nodes */}
          <rect x="366" y="14" width="300" height="222" rx="10" fill="var(--surface-elv)" stroke="var(--divider)" strokeWidth="1.5" />
          <text x="380" y="36" fill="var(--ink-1)" fontSize="12" fontWeight="700">Worker Nodes (Data Plane)</text>

          <rect x="380" y="50" width="130" height="46" rx="7" fill="var(--surface-soft)" stroke="var(--brand-1)" strokeWidth="1" />
          <text x="445" y="70" textAnchor="middle" fill="var(--ink-1)" fontSize="11" fontWeight="700">kubelet</text>
          <text x="445" y="84" textAnchor="middle" fill="var(--ink-3)" fontSize="9.5">Node Agent &amp; Probes</text>

          <rect x="522" y="50" width="130" height="46" rx="7" fill="var(--surface-soft)" stroke="var(--divider)" />
          <text x="587" y="70" textAnchor="middle" fill="var(--ink-1)" fontSize="11" fontWeight="700">kube-proxy / eBPF</text>
          <text x="587" y="84" textAnchor="middle" fill="var(--ink-3)" fontSize="9.5">Service Routing Rules</text>

          <rect x="380" y="110" width="272" height="36" rx="7" fill="var(--surface-soft)" stroke="var(--divider)" />
          <text x="516" y="132" textAnchor="middle" fill="var(--ink-1)" fontSize="11" fontWeight="600">Container Runtime (containerd / CRI-O) + CNI</text>

          <rect x="380" y="160" width="84" height="60" rx="7" fill="var(--brand-soft)" stroke="var(--brand-1)" />
          <text x="422" y="185" textAnchor="middle" fill="var(--ink-1)" fontSize="11" fontWeight="700">Pod A</text>
          <text x="422" y="202" textAnchor="middle" fill="var(--ink-3)" fontSize="9.5">App + Sidecar</text>

          <rect x="474" y="160" width="84" height="60" rx="7" fill="var(--brand-soft)" stroke="var(--brand-1)" />
          <text x="516" y="185" textAnchor="middle" fill="var(--ink-1)" fontSize="11" fontWeight="700">Pod B</text>
          <text x="516" y="202" textAnchor="middle" fill="var(--ink-3)" fontSize="9.5">App Container</text>

          <rect x="568" y="160" width="84" height="60" rx="7" fill="var(--accent-warm-soft)" stroke="var(--accent-warm)" />
          <text x="610" y="185" textAnchor="middle" fill="var(--ink-1)" fontSize="11" fontWeight="700">DaemonSet</text>
          <text x="610" y="202" textAnchor="middle" fill="var(--ink-3)" fontSize="9.5">Logs / Metrics</text>

          {/* Watch / Heartbeat arrows */}
          <line x1="290" y1="70" x2="376" y2="70" stroke="var(--brand-1)" strokeWidth="1.6" markerEnd="url(#dp-arrow)" markerStart="url(#dp-arrow)" />
          <text x="333" y="62" textAnchor="middle" fill="var(--ink-3)" fontSize="9.5">HTTPS / Watch</text>
        </svg>
      );

    case 'k8s-traffic-flow':
      return (
        <svg viewBox="0 0 680 155" className={baseSvgClass} role="img" aria-label="Kubernetes Ingress and Service Traffic Flow">
          <SvgArrowDefs />
          {[
            { x: 14, w: 96, title: 'Client', sub: 'HTTPS :443', accent: false },
            { x: 138, w: 122, title: 'Cloud LB', sub: 'ALB / NLB', accent: false },
            { x: 288, w: 132, title: 'Ingress / Gateway', sub: 'Host & Path L7', accent: true },
            { x: 448, w: 108, title: 'Service', sub: 'ClusterIP / DNS', accent: true },
          ].map((box) => (
            <g key={box.title}>
              <rect
                x={box.x}
                y="42"
                width={box.w}
                height="68"
                rx="8"
                fill={box.accent ? 'var(--brand-soft)' : 'var(--surface-elv)'}
                stroke={box.accent ? 'var(--brand-1)' : 'var(--divider)'}
                strokeWidth="1.4"
              />
              <text x={box.x + box.w / 2} y="72" textAnchor="middle" fill="var(--ink-1)" fontSize="11.5" fontWeight="700">{box.title}</text>
              <text x={box.x + box.w / 2} y="90" textAnchor="middle" fill="var(--ink-3)" fontSize="9.5">{box.sub}</text>
            </g>
          ))}
          <rect x="582" y="18" width="84" height="36" rx="6" fill="var(--surface-elv)" stroke="var(--brand-1)" />
          <text x="624" y="40" textAnchor="middle" fill="var(--ink-1)" fontSize="10.5" fontWeight="600">Pod 1 :8080</text>
          <rect x="582" y="60" width="84" height="36" rx="6" fill="var(--surface-elv)" stroke="var(--brand-1)" />
          <text x="624" y="82" textAnchor="middle" fill="var(--ink-1)" fontSize="10.5" fontWeight="600">Pod 2 :8080</text>
          <rect x="582" y="102" width="84" height="36" rx="6" fill="var(--surface-elv)" stroke="var(--brand-1)" />
          <text x="624" y="124" textAnchor="middle" fill="var(--ink-1)" fontSize="10.5" fontWeight="600">Pod 3 :8080</text>

          <line x1="110" y1="76" x2="134" y2="76" stroke="var(--brand-1)" strokeWidth="1.5" markerEnd="url(#dp-arrow)" />
          <line x1="260" y1="76" x2="284" y2="76" stroke="var(--brand-1)" strokeWidth="1.5" markerEnd="url(#dp-arrow)" />
          <line x1="420" y1="76" x2="444" y2="76" stroke="var(--brand-1)" strokeWidth="1.5" markerEnd="url(#dp-arrow)" />
          <line x1="556" y1="68" x2="578" y2="38" stroke="var(--brand-1)" strokeWidth="1.3" markerEnd="url(#dp-arrow)" />
          <line x1="556" y1="76" x2="578" y2="78" stroke="var(--brand-1)" strokeWidth="1.3" markerEnd="url(#dp-arrow)" />
          <line x1="556" y1="84" x2="578" y2="118" stroke="var(--brand-1)" strokeWidth="1.3" markerEnd="url(#dp-arrow)" />
          <text x="502" y="130" textAnchor="middle" fill="var(--ink-3)" fontSize="9.5">EndpointSlice + kube-proxy / Cilium</text>
        </svg>
      );

    case 'k8s-probes-lifecycle':
      return (
        <svg viewBox="0 0 680 170" className={baseSvgClass} role="img" aria-label="Kubernetes Probe Lifecycle Timeline">
          <SvgArrowDefs />
          <line x1="30" y1="128" x2="650" y2="128" stroke="var(--divider)" strokeWidth="2" markerEnd="url(#dp-arrow-muted)" />
          <text x="646" y="146" textAnchor="end" fill="var(--ink-3)" fontSize="10">Container Uptime (seconds)</text>

          <rect x="34" y="34" width="160" height="58" rx="8" fill="var(--accent-warm-soft)" stroke="var(--accent-warm)" strokeWidth="1.3" />
          <text x="114" y="56" textAnchor="middle" fill="var(--ink-1)" fontSize="11.5" fontWeight="700">1. startupProbe</text>
          <text x="114" y="72" textAnchor="middle" fill="var(--ink-2)" fontSize="9.5">Blocks liveness &amp; readiness</text>
          <text x="114" y="84" textAnchor="middle" fill="var(--ink-3)" fontSize="9">Prevents slow-boot kills</text>

          <rect x="224" y="34" width="196" height="58" rx="8" fill="var(--brand-soft)" stroke="var(--brand-1)" strokeWidth="1.3" />
          <text x="322" y="56" textAnchor="middle" fill="var(--ink-1)" fontSize="11.5" fontWeight="700">2. readinessProbe</text>
          <text x="322" y="72" textAnchor="middle" fill="var(--ink-2)" fontSize="9.5">Pass → Added to Service endpoints</text>
          <text x="322" y="84" textAnchor="middle" fill="var(--ink-3)" fontSize="9">Fail → Removed (no restart)</text>

          <rect x="450" y="34" width="196" height="58" rx="8" fill="var(--surface-elv)" stroke="var(--brand-1)" strokeWidth="1.3" />
          <text x="548" y="56" textAnchor="middle" fill="var(--ink-1)" fontSize="11.5" fontWeight="700">3. livenessProbe</text>
          <text x="548" y="72" textAnchor="middle" fill="var(--ink-2)" fontSize="9.5">Detects deadlocks / hangs</text>
          <text x="548" y="84" textAnchor="middle" fill="var(--ink-3)" fontSize="9">Fail → kubelet restarts container</text>

          <line x1="194" y1="63" x2="220" y2="63" stroke="var(--brand-1)" strokeWidth="1.5" markerEnd="url(#dp-arrow)" />
          <line x1="420" y1="63" x2="446" y2="63" stroke="var(--brand-1)" strokeWidth="1.5" markerEnd="url(#dp-arrow)" />
          <circle cx="114" cy="128" r="4" fill="var(--accent-warm)" />
          <circle cx="322" cy="128" r="4" fill="var(--brand-1)" />
          <circle cx="548" cy="128" r="4" fill="var(--brand-1)" />
          <text x="114" y="146" textAnchor="middle" fill="var(--ink-3)" fontSize="9.5">t = 0–60s</text>
          <text x="322" y="146" textAnchor="middle" fill="var(--ink-3)" fontSize="9.5">Serving Traffic</text>
          <text x="548" y="146" textAnchor="middle" fill="var(--ink-3)" fontSize="9.5">Continuous Watch</text>
        </svg>
      );

    case 'k8s-deployment-strategies':
      return (
        <svg viewBox="0 0 680 185" className={baseSvgClass} role="img" aria-label="Deployment Strategies Traffic Shift Graph">
          {/* Panel 1: Rolling */}
          <rect x="12" y="14" width="206" height="156" rx="8" fill="var(--surface-elv)" stroke="var(--divider)" />
          <text x="26" y="34" fill="var(--ink-1)" fontSize="11.5" fontWeight="700">Rolling Update</text>
          <text x="26" y="48" fill="var(--ink-3)" fontSize="9.5">Gradual pod replacement</text>
          <line x1="28" y1="142" x2="202" y2="142" stroke="var(--divider)" />
          <line x1="28" y1="64" x2="28" y2="142" stroke="var(--divider)" />
          <polyline points="28,142 70,122 115,102 160,82 200,66" fill="none" stroke="var(--brand-1)" strokeWidth="2.5" />
          <polyline points="28,66 70,86 115,106 160,126 200,142" fill="none" stroke="var(--ink-3)" strokeDasharray="4 3" strokeWidth="1.8" />
          <text x="196" y="60" textAnchor="end" fill="var(--brand-1)" fontSize="9.5" fontWeight="700">v2 100%</text>
          <text x="34" y="158" fill="var(--ink-3)" fontSize="9">Zero extra fleet cost · Mixed versions</text>

          {/* Panel 2: Blue-Green */}
          <rect x="237" y="14" width="206" height="156" rx="8" fill="var(--surface-elv)" stroke="var(--divider)" />
          <text x="251" y="34" fill="var(--ink-1)" fontSize="11.5" fontWeight="700">Blue-Green</text>
          <text x="251" y="48" fill="var(--ink-3)" fontSize="9.5">Instant LB / Service cutover</text>
          <line x1="253" y1="142" x2="427" y2="142" stroke="var(--divider)" />
          <line x1="253" y1="64" x2="253" y2="142" stroke="var(--divider)" />
          <polyline points="253,142 340,142 340,66 425,66" fill="none" stroke="var(--brand-1)" strokeWidth="2.5" />
          <polyline points="253,66 340,66 340,142 425,142" fill="none" stroke="var(--ink-3)" strokeDasharray="4 3" strokeWidth="1.8" />
          <text x="421" y="60" textAnchor="end" fill="var(--brand-1)" fontSize="9.5" fontWeight="700">Green 100%</text>
          <text x="258" y="158" fill="var(--ink-3)" fontSize="9">Instant rollback · 2× compute peak</text>

          {/* Panel 3: Canary */}
          <rect x="462" y="14" width="206" height="156" rx="8" fill="var(--surface-elv)" stroke="var(--divider)" />
          <text x="476" y="34" fill="var(--ink-1)" fontSize="11.5" fontWeight="700">Canary (Progressive)</text>
          <text x="476" y="48" fill="var(--ink-3)" fontSize="9.5">5% → 25% → 50% → 100% + SLO gate</text>
          <line x1="478" y1="142" x2="652" y2="142" stroke="var(--divider)" />
          <line x1="478" y1="64" x2="478" y2="142" stroke="var(--divider)" />
          <polyline points="478,142 512,135 548,135 548,116 588,116 588,92 618,92 618,66 650,66" fill="none" stroke="var(--accent-warm)" strokeWidth="2.5" />
          <text x="646" y="60" textAnchor="end" fill="var(--accent-warm)" fontSize="9.5" fontWeight="700">Canary 100%</text>
          <text x="482" y="158" fill="var(--ink-3)" fontSize="9">Lowest blast radius · Argo Rollouts</text>
        </svg>
      );

    case 'git-merge-vs-rebase':
      return (
        <svg viewBox="0 0 680 200" className={baseSvgClass} role="img" aria-label="Git Merge vs Git Rebase Commit Graph">
          {/* Top: git merge */}
          <rect x="12" y="12" width="656" height="84" rx="8" fill="var(--surface-elv)" stroke="var(--divider)" />
          <text x="26" y="32" fill="var(--ink-1)" fontSize="11.5" fontWeight="700">git merge — Preserves branch topology with a merge commit (M)</text>
          <line x1="60" y1="54" x2="540" y2="54" stroke="var(--ink-3)" strokeWidth="2" />
          <path d="M 150 54 C 175 54, 175 78, 210 78 L 410 78 C 445 78, 455 54, 480 54" fill="none" stroke="var(--brand-1)" strokeWidth="2" />
          {[60, 150, 310, 480].map((cx, i) => (
            <g key={`m-${i}`}>
              <circle cx={cx} cy="54" r="9" fill={i === 3 ? 'var(--brand-1)' : 'var(--surface-soft)'} stroke="var(--brand-1)" strokeWidth="1.8" />
              <text x={cx} y="58" textAnchor="middle" fill={i === 3 ? 'var(--brand-ink)' : 'var(--ink-1)'} fontSize="9.5" fontWeight="700">{['C1', 'C2', 'C3', 'M'][i]}</text>
            </g>
          ))}
          {[240, 360].map((cx, i) => (
            <g key={`f-${i}`}>
              <circle cx={cx} cy="78" r="9" fill="var(--brand-soft)" stroke="var(--brand-1)" strokeWidth="1.8" />
              <text x={cx} y="82" textAnchor="middle" fill="var(--ink-1)" fontSize="9.5" fontWeight="700">{['F1', 'F2'][i]}</text>
            </g>
          ))}
          <text x="556" y="58" fill="var(--brand-1)" fontSize="10.5" fontWeight="700">main (merge)</text>

          {/* Bottom: git rebase */}
          <rect x="12" y="106" width="656" height="82" rx="8" fill="var(--surface-elv)" stroke="var(--divider)" />
          <text x="26" y="126" fill="var(--ink-1)" fontSize="11.5" fontWeight="700">git rebase — Replays feature commits linearly on top of latest main (F1&apos;, F2&apos;)</text>
          <line x1="60" y1="158" x2="540" y2="158" stroke="var(--brand-1)" strokeWidth="2" />
          {[
            { cx: 60, lbl: 'C1', rew: false },
            { cx: 150, lbl: 'C2', rew: false },
            { cx: 240, lbl: 'C3', rew: false },
            { cx: 350, lbl: "F1'", rew: true },
            { cx: 450, lbl: "F2'", rew: true },
          ].map((n) => (
            <g key={n.lbl}>
              <circle cx={n.cx} cy="158" r="10" fill={n.rew ? 'var(--accent-warm-soft)' : 'var(--surface-soft)'} stroke={n.rew ? 'var(--accent-warm)' : 'var(--brand-1)'} strokeWidth="1.8" />
              <text x={n.cx} y="162" textAnchor="middle" fill="var(--ink-1)" fontSize="9.5" fontWeight="700">{n.lbl}</text>
            </g>
          ))}
          <text x="556" y="162" fill="var(--accent-warm)" fontSize="10.5" fontWeight="700">feature (linear)</text>
        </svg>
      );

    case 'docker-architecture':
      return (
        <svg viewBox="0 0 680 180" className={baseSvgClass} role="img" aria-label="Docker Client Daemon and Registry Architecture">
          <SvgArrowDefs />
          <rect x="14" y="24" width="150" height="132" rx="8" fill="var(--surface-elv)" stroke="var(--divider)" strokeWidth="1.4" />
          <text x="89" y="48" textAnchor="middle" fill="var(--ink-1)" fontSize="12" fontWeight="700">Docker Client</text>
          <text x="89" y="74" textAnchor="middle" fill="var(--ink-2)" fontSize="10" fontFamily="monospace">docker build</text>
          <text x="89" y="94" textAnchor="middle" fill="var(--ink-2)" fontSize="10" fontFamily="monospace">docker pull</text>
          <text x="89" y="114" textAnchor="middle" fill="var(--ink-2)" fontSize="10" fontFamily="monospace">docker run</text>
          <text x="89" y="142" textAnchor="middle" fill="var(--ink-3)" fontSize="9.5">REST over unix socket</text>

          <rect x="206" y="16" width="268" height="148" rx="8" fill="var(--surface-elv)" stroke="var(--brand-1)" strokeWidth="1.5" />
          <text x="340" y="38" textAnchor="middle" fill="var(--brand-1)" fontSize="12" fontWeight="700">Docker Host (dockerd → containerd → runc)</text>
          <rect x="222" y="52" width="110" height="96" rx="7" fill="var(--surface-soft)" stroke="var(--divider)" />
          <text x="277" y="72" textAnchor="middle" fill="var(--ink-1)" fontSize="11" fontWeight="700">OCI Images</text>
          <text x="277" y="92" textAnchor="middle" fill="var(--ink-3)" fontSize="9.5">Read-only OverlayFS</text>
          <text x="277" y="108" textAnchor="middle" fill="var(--ink-3)" fontSize="9.5">Immutable layers</text>
          <text x="277" y="128" textAnchor="middle" fill="var(--ink-3)" fontSize="9.5">Content-addressed</text>

          <rect x="348" y="52" width="110" height="96" rx="7" fill="var(--brand-soft)" stroke="var(--brand-1)" />
          <text x="403" y="72" textAnchor="middle" fill="var(--ink-1)" fontSize="11" fontWeight="700">Containers</text>
          <text x="403" y="92" textAnchor="middle" fill="var(--ink-2)" fontSize="9.5">Namespaces (PID/Net)</text>
          <text x="403" y="108" textAnchor="middle" fill="var(--ink-2)" fontSize="9.5">cgroups v2 Limits</text>
          <text x="403" y="128" textAnchor="middle" fill="var(--ink-2)" fontSize="9.5">Thin RW Layer</text>

          <rect x="516" y="24" width="150" height="132" rx="8" fill="var(--surface-elv)" stroke="var(--divider)" strokeWidth="1.4" />
          <text x="591" y="48" textAnchor="middle" fill="var(--ink-1)" fontSize="12" fontWeight="700">Registry</text>
          <text x="591" y="76" textAnchor="middle" fill="var(--ink-2)" fontSize="10">AWS ECR / GHCR</text>
          <text x="591" y="96" textAnchor="middle" fill="var(--ink-2)" fontSize="10">Docker Hub / Harbor</text>
          <text x="591" y="122" textAnchor="middle" fill="var(--ink-3)" fontSize="9.5">Signed digests + SBOM</text>

          <line x1="164" y1="90" x2="202" y2="90" stroke="var(--brand-1)" strokeWidth="1.6" markerEnd="url(#dp-arrow)" />
          <line x1="474" y1="90" x2="512" y2="90" stroke="var(--brand-1)" strokeWidth="1.6" markerEnd="url(#dp-arrow)" markerStart="url(#dp-arrow)" />
        </svg>
      );

    case 'docker-multistage':
      return (
        <svg viewBox="0 0 680 165" className={baseSvgClass} role="img" aria-label="Multi-Stage Docker Image Size Comparison Graph">
          <text x="20" y="26" fill="var(--ink-1)" fontSize="12" fontWeight="700">Container Image Footprint Comparison (MB)</text>
          {[
            { y: 46, label: 'Single-stage (SDK + Build Tools)', width: 470, mb: '940 MB', color: 'var(--ink-3)' },
            { y: 84, label: 'Multi-stage (Alpine Runtime)', width: 85, mb: '48 MB', color: 'var(--accent-warm)' },
            { y: 122, label: 'Multi-stage (Distroless / Scratch)', width: 42, mb: '18 MB', color: 'var(--brand-1)' },
          ].map((bar) => (
            <g key={bar.label}>
              <text x="20" y={bar.y + 15} fill="var(--ink-2)" fontSize="10.5">{bar.label}</text>
              <rect x="200" y={bar.y} width={bar.width} height="22" rx="4" fill={bar.color} opacity="0.88" />
              <text x={200 + bar.width + 8} y={bar.y + 15} fill="var(--ink-1)" fontSize="11" fontWeight="700" fontFamily="monospace">{bar.mb}</text>
            </g>
          ))}
        </svg>
      );

    case 'aws-vpc-subnets':
      return (
        <svg viewBox="0 0 680 230" className={baseSvgClass} role="img" aria-label="AWS VPC Public and Private Subnets Architecture">
          <SvgArrowDefs />
          <rect x="14" y="14" width="652" height="202" rx="10" fill="var(--surface-elv)" stroke="var(--brand-1)" strokeWidth="1.5" />
          <text x="28" y="34" fill="var(--brand-1)" fontSize="12" fontWeight="700">AWS VPC (10.0.0.0/16)</text>

          <rect x="28" y="48" width="96" height="58" rx="7" fill="var(--accent-warm-soft)" stroke="var(--accent-warm)" />
          <text x="76" y="72" textAnchor="middle" fill="var(--ink-1)" fontSize="11" fontWeight="700">Internet GW</text>
          <text x="76" y="88" textAnchor="middle" fill="var(--ink-3)" fontSize="9.5">0.0.0.0/0 → IGW</text>

          <rect x="156" y="48" width="212" height="152" rx="8" fill="var(--surface-soft)" stroke="var(--brand-1)" strokeDasharray="4 3" />
          <text x="170" y="68" fill="var(--brand-1)" fontSize="11" fontWeight="700">Public Subnet (10.0.1.0/24)</text>
          <rect x="172" y="80" width="180" height="44" rx="6" fill="var(--surface-elv)" stroke="var(--divider)" />
          <text x="262" y="100" textAnchor="middle" fill="var(--ink-1)" fontSize="11" fontWeight="600">Application Load Balancer</text>
          <text x="262" y="114" textAnchor="middle" fill="var(--ink-3)" fontSize="9">TLS Termination + WAF</text>
          <rect x="172" y="138" width="180" height="44" rx="6" fill="var(--surface-elv)" stroke="var(--divider)" />
          <text x="262" y="158" textAnchor="middle" fill="var(--ink-1)" fontSize="11" fontWeight="600">NAT Gateway (EIP)</text>
          <text x="262" y="172" textAnchor="middle" fill="var(--ink-3)" fontSize="9">Outbound-only internet egress</text>

          <rect x="404" y="48" width="246" height="152" rx="8" fill="var(--brand-soft)" stroke="var(--brand-1)" />
          <text x="418" y="68" fill="var(--ink-1)" fontSize="11" fontWeight="700">Private Subnet (10.0.10.0/24)</text>
          <rect x="420" y="80" width="214" height="44" rx="6" fill="var(--surface-elv)" stroke="var(--divider)" />
          <text x="527" y="100" textAnchor="middle" fill="var(--ink-1)" fontSize="11" fontWeight="600">EKS Worker Nodes / App EC2</text>
          <text x="527" y="114" textAnchor="middle" fill="var(--ink-3)" fontSize="9">No Public IP · SG allows ALB only</text>
          <rect x="420" y="138" width="214" height="44" rx="6" fill="var(--surface-elv)" stroke="var(--divider)" />
          <text x="527" y="158" textAnchor="middle" fill="var(--ink-1)" fontSize="11" fontWeight="600">Amazon RDS / ElastiCache</text>
          <text x="527" y="172" textAnchor="middle" fill="var(--ink-3)" fontSize="9">Isolated DB Subnet + VPC Endpoints</text>

          <line x1="124" y1="77" x2="168" y2="98" stroke="var(--brand-1)" strokeWidth="1.5" markerEnd="url(#dp-arrow)" />
          <line x1="352" y1="102" x2="416" y2="102" stroke="var(--brand-1)" strokeWidth="1.5" markerEnd="url(#dp-arrow)" />
          <line x1="420" y1="160" x2="356" y2="160" stroke="var(--accent-warm)" strokeWidth="1.4" markerEnd="url(#dp-arrow-warm)" />
          <line x1="172" y1="160" x2="112" y2="108" stroke="var(--accent-warm)" strokeWidth="1.4" markerEnd="url(#dp-arrow-warm)" />
        </svg>
      );

    case 'aws-regions-azs':
      return (
        <svg viewBox="0 0 680 185" className={baseSvgClass} role="img" aria-label="AWS Region and Multi-AZ High Availability Diagram">
          <SvgArrowDefs />
          <rect x="14" y="12" width="652" height="162" rx="10" fill="var(--surface-elv)" stroke="var(--brand-1)" strokeWidth="1.5" />
          <text x="28" y="34" fill="var(--brand-1)" fontSize="12" fontWeight="700">AWS Region (e.g. us-east-1) — Isolated Geographic Area</text>
          {[
            { x: 28, title: 'Availability Zone A', role: 'Primary RDS + EKS Pods', active: true },
            { x: 240, title: 'Availability Zone B', role: 'Standby RDS + EKS Pods', active: true },
            { x: 452, title: 'Availability Zone C', role: 'Quorum / Read Replica + Pods', active: false },
          ].map((az) => (
            <g key={az.title}>
              <rect x={az.x} y="48" width="198" height="110" rx="8" fill={az.active ? 'var(--brand-soft)' : 'var(--surface-soft)'} stroke={az.active ? 'var(--brand-1)' : 'var(--divider)'} />
              <text x={az.x + 99} y="72" textAnchor="middle" fill="var(--ink-1)" fontSize="11.5" fontWeight="700">{az.title}</text>
              <text x={az.x + 99} y="94" textAnchor="middle" fill="var(--ink-2)" fontSize="10">Independent Power &amp; Cooling</text>
              <text x={az.x + 99} y="114" textAnchor="middle" fill="var(--ink-3)" fontSize="9.5">{az.role}</text>
              <text x={az.x + 99} y="140" textAnchor="middle" fill="var(--brand-1)" fontSize="9.5" fontWeight="600">&lt; 2ms Fiber Interconnect</text>
            </g>
          ))}
          <line x1="226" y1="103" x2="238" y2="103" stroke="var(--brand-1)" strokeWidth="1.6" markerEnd="url(#dp-arrow)" markerStart="url(#dp-arrow)" />
          <line x1="438" y1="103" x2="450" y2="103" stroke="var(--brand-1)" strokeWidth="1.6" markerEnd="url(#dp-arrow)" markerStart="url(#dp-arrow)" />
        </svg>
      );

    case 'aws-ec2-vs-lambda':
      return (
        <svg viewBox="0 0 680 180" className={baseSvgClass} role="img" aria-label="EC2 vs AWS Lambda Cost and Scaling Curve">
          <text x="20" y="24" fill="var(--ink-1)" fontSize="12" fontWeight="700">Compute Cost vs Request Concurrency (EC2 Steady vs Lambda Burst)</text>
          <line x1="56" y1="146" x2="640" y2="146" stroke="var(--divider)" strokeWidth="1.5" />
          <line x1="56" y1="42" x2="56" y2="146" stroke="var(--divider)" strokeWidth="1.5" />
          <text x="16" y="96" fill="var(--ink-3)" fontSize="10" transform="rotate(-90 16 96)">Monthly Cost</text>
          <text x="348" y="168" textAnchor="middle" fill="var(--ink-3)" fontSize="10">Sustained Traffic Volume / Concurrency →</text>
          {/* EC2 step curve */}
          <polyline points="56,112 250,112 250,94 450,94 450,78 630,78" fill="none" stroke="var(--brand-1)" strokeWidth="2.4" />
          {/* Lambda linear curve */}
          <polyline points="56,144 330,96 630,46" fill="none" stroke="var(--accent-warm)" strokeWidth="2.4" strokeDasharray="6 3" />
          {/* Crossover marker */}
          <circle cx="348" cy="94" r="4.5" fill="var(--ink-1)" />
          <text x="358" y="88" fill="var(--ink-1)" fontSize="10" fontWeight="600">Break-even zone</text>
          <text x="115" y="138" fill="var(--accent-warm)" fontSize="10" fontWeight="700">Lambda cheaper (spiky/idle)</text>
          <text x="515" y="70" fill="var(--brand-1)" fontSize="10" fontWeight="700">EC2 / Fargate cheaper (steady 24×7)</text>
        </svg>
      );

    case 'networking-osi-model':
      return (
        <svg viewBox="0 0 680 232" className={baseSvgClass} role="img" aria-label="OSI 7 Layer Model Mapped to DevOps Tools">
          {[
            { n: 'L7', name: 'Application', proto: 'HTTP/2, gRPC, DNS, TLS', tools: 'Ingress / ALB / Envoy / curl' },
            { n: 'L6', name: 'Presentation', proto: 'TLS/SSL Encryption, JSON', tools: 'openssl s_client / cert-manager' },
            { n: 'L5', name: 'Session', proto: 'mTLS Sessions, WebSockets', tools: 'Service Mesh / Istio / Cilium' },
            { n: 'L4', name: 'Transport', proto: 'TCP, UDP, Ports, SYN/ACK', tools: 'NLB / ss -tulpn / nc / conntrack' },
            { n: 'L3', name: 'Network', proto: 'IPv4/IPv6, CIDR, BGP, ICMP', tools: 'VPC Route Tables / ip route / traceroute' },
            { n: 'L2', name: 'Data Link', proto: 'Ethernet, MAC, ARP, VLAN', tools: 'CNI Bridge / VXLAN / arp -a' },
            { n: 'L1', name: 'Physical', proto: 'NIC, Fiber, AWS ENI', tools: 'ethtool / Cloud Direct Connect' },
          ].map((row, i) => {
            const y = 12 + i * 30;
            const highlight = i === 0 || i === 3 || i === 4;
            return (
              <g key={row.n}>
                <rect x="14" y={y} width="652" height="26" rx="5" fill={highlight ? 'var(--brand-soft)' : 'var(--surface-elv)'} stroke={highlight ? 'var(--brand-1)' : 'var(--divider)'} />
                <text x="34" y={y + 17} fill="var(--brand-1)" fontSize="11" fontWeight="700" fontFamily="monospace">{row.n}</text>
                <text x="74" y={y + 17} fill="var(--ink-1)" fontSize="11" fontWeight="700">{row.name}</text>
                <text x="196" y={y + 17} fill="var(--ink-2)" fontSize="10.5">{row.proto}</text>
                <text x="415" y={y + 17} fill="var(--ink-3)" fontSize="10" fontFamily="monospace">{row.tools}</text>
              </g>
            );
          })}
        </svg>
      );

    case 'networking-proxy':
      return (
        <svg viewBox="0 0 680 185" className={baseSvgClass} role="img" aria-label="Forward Proxy vs Reverse Proxy Diagram">
          <SvgArrowDefs />
          {/* Forward */}
          <rect x="12" y="12" width="656" height="76" rx="8" fill="var(--surface-elv)" stroke="var(--divider)" />
          <text x="26" y="30" fill="var(--ink-1)" fontSize="11" fontWeight="700">Forward Proxy (Protects &amp; controls outbound Clients)</text>
          <rect x="28" y="42" width="130" height="34" rx="6" fill="var(--surface-soft)" stroke="var(--divider)" />
          <text x="93" y="63" textAnchor="middle" fill="var(--ink-1)" fontSize="10.5" fontWeight="600">Internal Clients</text>
          <rect x="240" y="42" width="170" height="34" rx="6" fill="var(--brand-soft)" stroke="var(--brand-1)" />
          <text x="325" y="63" textAnchor="middle" fill="var(--brand-1)" fontSize="10.5" fontWeight="700">Forward Proxy (Squid/NAT)</text>
          <rect x="492" y="42" width="156" height="34" rx="6" fill="var(--surface-soft)" stroke="var(--divider)" />
          <text x="570" y="63" textAnchor="middle" fill="var(--ink-1)" fontSize="10.5" fontWeight="600">External Internet APIs</text>
          <line x1="158" y1="59" x2="236" y2="59" stroke="var(--brand-1)" strokeWidth="1.5" markerEnd="url(#dp-arrow)" />
          <line x1="410" y1="59" x2="488" y2="59" stroke="var(--brand-1)" strokeWidth="1.5" markerEnd="url(#dp-arrow)" />

          {/* Reverse */}
          <rect x="12" y="98" width="656" height="76" rx="8" fill="var(--surface-elv)" stroke="var(--divider)" />
          <text x="26" y="116" fill="var(--ink-1)" fontSize="11" fontWeight="700">Reverse Proxy (Protects, TLS-terminates &amp; load-balances Backend Servers)</text>
          <rect x="28" y="128" width="130" height="34" rx="6" fill="var(--surface-soft)" stroke="var(--divider)" />
          <text x="93" y="149" textAnchor="middle" fill="var(--ink-1)" fontSize="10.5" fontWeight="600">Internet Users</text>
          <rect x="240" y="128" width="170" height="34" rx="6" fill="var(--accent-warm-soft)" stroke="var(--accent-warm)" />
          <text x="325" y="149" textAnchor="middle" fill="var(--accent-warm)" fontSize="10.5" fontWeight="700">Reverse Proxy (NGINX/ALB)</text>
          <rect x="492" y="128" width="156" height="34" rx="6" fill="var(--surface-soft)" stroke="var(--divider)" />
          <text x="570" y="149" textAnchor="middle" fill="var(--ink-1)" fontSize="10.5" fontWeight="600">Private App Pods</text>
          <line x1="158" y1="145" x2="236" y2="145" stroke="var(--accent-warm)" strokeWidth="1.5" markerEnd="url(#dp-arrow-warm)" />
          <line x1="410" y1="145" x2="488" y2="145" stroke="var(--accent-warm)" strokeWidth="1.5" markerEnd="url(#dp-arrow-warm)" />
        </svg>
      );

    case 'networking-dns-resolution':
      return (
        <svg viewBox="0 0 680 150" className={baseSvgClass} role="img" aria-label="Recursive DNS Resolution Flow">
          <SvgArrowDefs />
          {[
            { x: 14, w: 100, t: 'Client / Pod', s: 'Cache check' },
            { x: 146, w: 118, t: 'Recursive Resolver', s: 'CoreDNS / 8.8.8.8' },
            { x: 296, w: 100, t: 'Root NS (.)', s: 'Returns .com NS' },
            { x: 428, w: 100, t: 'TLD NS (.com)', s: 'Returns Route53' },
            { x: 560, w: 106, t: 'Authoritative NS', s: 'Returns A/AAAA IP' },
          ].map((b, i) => (
            <g key={b.t}>
              <rect x={b.x} y="34" width={b.w} height="68" rx="7" fill={i === 1 || i === 4 ? 'var(--brand-soft)' : 'var(--surface-elv)'} stroke={i === 1 || i === 4 ? 'var(--brand-1)' : 'var(--divider)'} />
              <text x={b.x + b.w / 2} y="62" textAnchor="middle" fill="var(--ink-1)" fontSize="10.5" fontWeight="700">{b.t}</text>
              <text x={b.x + b.w / 2} y="82" textAnchor="middle" fill="var(--ink-3)" fontSize="9">{b.s}</text>
            </g>
          ))}
          <line x1="114" y1="68" x2="142" y2="68" stroke="var(--brand-1)" strokeWidth="1.5" markerEnd="url(#dp-arrow)" />
          <line x1="264" y1="68" x2="292" y2="68" stroke="var(--brand-1)" strokeWidth="1.5" markerEnd="url(#dp-arrow)" />
          <line x1="396" y1="68" x2="424" y2="68" stroke="var(--brand-1)" strokeWidth="1.5" markerEnd="url(#dp-arrow)" />
          <line x1="528" y1="68" x2="556" y2="68" stroke="var(--brand-1)" strokeWidth="1.5" markerEnd="url(#dp-arrow)" />
          <text x="340" y="130" textAnchor="middle" fill="var(--ink-3)" fontSize="10">Resolver caches the A/AAAA record for the configured TTL and returns the IP to the client</text>
        </svg>
      );

    case 'cicd-pipeline-flow':
      return (
        <svg viewBox="0 0 680 155" className={baseSvgClass} role="img" aria-label="CI/CD and GitOps Delivery Pipeline">
          <SvgArrowDefs />
          {[
            { x: 14, w: 94, t: 'Git PR', s: 'Branch + Lint' },
            { x: 126, w: 100, t: 'CI Build/Test', s: 'Unit + SAST' },
            { x: 244, w: 106, t: 'Scan & Sign', s: 'Trivy + Cosign' },
            { x: 368, w: 96, t: 'Registry', s: 'OCI Digest' },
            { x: 482, w: 90, t: 'Argo CD', s: 'GitOps Sync' },
            { x: 590, w: 76, t: 'K8s Prod', s: 'Canary' },
          ].map((b, i) => (
            <g key={b.t}>
              <rect x={b.x} y="38" width={b.w} height="68" rx="7" fill={i === 2 || i === 4 ? 'var(--brand-soft)' : 'var(--surface-elv)'} stroke={i === 2 || i === 4 ? 'var(--brand-1)' : 'var(--divider)'} />
              <text x={b.x + b.w / 2} y="66" textAnchor="middle" fill="var(--ink-1)" fontSize="10.5" fontWeight="700">{b.t}</text>
              <text x={b.x + b.w / 2} y="86" textAnchor="middle" fill="var(--ink-3)" fontSize="9.5">{b.s}</text>
            </g>
          ))}
          {[108, 226, 350, 464, 572].map((x) => (
            <line key={x} x1={x} y1="72" x2={x + 14} y2="72" stroke="var(--brand-1)" strokeWidth="1.5" markerEnd="url(#dp-arrow)" />
          ))}
          <text x="190" y="132" textAnchor="middle" fill="var(--ink-3)" fontSize="10">Continuous Integration (Push / OIDC)</text>
          <text x="530" y="132" textAnchor="middle" fill="var(--brand-1)" fontSize="10" fontWeight="600">Continuous Delivery (Pull-based GitOps)</text>
        </svg>
      );

    case 'terraform-workflow':
      return (
        <svg viewBox="0 0 680 170" className={baseSvgClass} role="img" aria-label="Terraform State and Execution Workflow">
          <SvgArrowDefs />
          {[
            { x: 18, t: 'terraform init', s: 'Providers + Backend' },
            { x: 180, t: 'terraform plan', s: 'Diff Config vs State' },
            { x: 342, t: 'PR Review & Gate', s: 'Policy + Infracost' },
            { x: 504, t: 'terraform apply', s: 'Mutate Cloud APIs' },
          ].map((b, i) => (
            <g key={b.t}>
              <rect x={b.x} y="24" width="144" height="58" rx="7" fill={i === 1 || i === 3 ? 'var(--brand-soft)' : 'var(--surface-elv)'} stroke={i === 1 || i === 3 ? 'var(--brand-1)' : 'var(--divider)'} />
              <text x={b.x + 72} y="49" textAnchor="middle" fill="var(--ink-1)" fontSize="10.5" fontWeight="700" fontFamily="monospace">{b.t}</text>
              <text x={b.x + 72} y="67" textAnchor="middle" fill="var(--ink-3)" fontSize="9.5">{b.s}</text>
            </g>
          ))}
          {[162, 324, 486].map((x) => (
            <line key={x} x1={x} y1="53" x2={x + 14} y2="53" stroke="var(--brand-1)" strokeWidth="1.5" markerEnd="url(#dp-arrow)" />
          ))}
          <rect x="180" y="108" width="320" height="46" rx="7" fill="var(--accent-warm-soft)" stroke="var(--accent-warm)" />
          <text x="340" y="128" textAnchor="middle" fill="var(--ink-1)" fontSize="11" fontWeight="700">Remote State Backend (S3 + Native Lockfile / DynamoDB)</text>
          <text x="340" y="144" textAnchor="middle" fill="var(--ink-3)" fontSize="9.5">Prevents concurrent state corruption · Encrypted KMS + Versioning</text>
          <line x1="252" y1="82" x2="252" y2="104" stroke="var(--accent-warm)" strokeWidth="1.4" markerEnd="url(#dp-arrow-warm)" />
          <line x1="560" y1="82" x2="480" y2="106" stroke="var(--accent-warm)" strokeWidth="1.4" markerEnd="url(#dp-arrow-warm)" />
        </svg>
      );

    case 'prometheus-architecture':
      return (
        <svg viewBox="0 0 680 185" className={baseSvgClass} role="img" aria-label="Prometheus Monitoring Architecture">
          <SvgArrowDefs />
          <rect x="16" y="24" width="150" height="136" rx="8" fill="var(--surface-elv)" stroke="var(--divider)" />
          <text x="91" y="46" textAnchor="middle" fill="var(--ink-1)" fontSize="11.5" fontWeight="700">Scrape Targets</text>
          <text x="91" y="72" textAnchor="middle" fill="var(--ink-2)" fontSize="10">K8s Pods (/metrics)</text>
          <text x="91" y="96" textAnchor="middle" fill="var(--ink-2)" fontSize="10">Node Exporter</text>
          <text x="91" y="120" textAnchor="middle" fill="var(--ink-2)" fontSize="10">Service Discovery</text>
          <text x="91" y="144" textAnchor="middle" fill="var(--ink-3)" fontSize="9.5">Pushgateway (Jobs)</text>

          <rect x="218" y="24" width="214" height="136" rx="8" fill="var(--brand-soft)" stroke="var(--brand-1)" strokeWidth="1.5" />
          <text x="325" y="46" textAnchor="middle" fill="var(--brand-1)" fontSize="12" fontWeight="700">Prometheus Server</text>
          <rect x="234" y="60" width="182" height="36" rx="6" fill="var(--surface-elv)" stroke="var(--divider)" />
          <text x="325" y="82" textAnchor="middle" fill="var(--ink-1)" fontSize="10.5" fontWeight="600">HTTP Pull Scraper + PromQL</text>
          <rect x="234" y="108" width="182" height="36" rx="6" fill="var(--surface-elv)" stroke="var(--divider)" />
          <text x="325" y="130" textAnchor="middle" fill="var(--ink-1)" fontSize="10.5" fontWeight="600">Local TSDB / Remote Write</text>

          <rect x="484" y="24" width="180" height="58" rx="8" fill="var(--accent-warm-soft)" stroke="var(--accent-warm)" />
          <text x="574" y="48" textAnchor="middle" fill="var(--ink-1)" fontSize="11.5" fontWeight="700">Alertmanager</text>
          <text x="574" y="66" textAnchor="middle" fill="var(--ink-3)" fontSize="9.5">Dedup, Group → PagerDuty/Slack</text>

          <rect x="484" y="102" width="180" height="58" rx="8" fill="var(--surface-elv)" stroke="var(--divider)" />
          <text x="574" y="126" textAnchor="middle" fill="var(--ink-1)" fontSize="11.5" fontWeight="700">Grafana / Thanos</text>
          <text x="574" y="144" textAnchor="middle" fill="var(--ink-3)" fontSize="9.5">Dashboards &amp; Long-Term S3</text>

          <line x1="218" y1="88" x2="170" y2="88" stroke="var(--brand-1)" strokeWidth="1.5" markerEnd="url(#dp-arrow)" />
          <text x="192" y="78" textAnchor="middle" fill="var(--ink-3)" fontSize="9">Pull</text>
          <line x1="432" y1="53" x2="480" y2="53" stroke="var(--accent-warm)" strokeWidth="1.5" markerEnd="url(#dp-arrow-warm)" />
          <line x1="432" y1="130" x2="480" y2="130" stroke="var(--brand-1)" strokeWidth="1.5" markerEnd="url(#dp-arrow)" />
        </svg>
      );

    case 'kafka-architecture':
      return (
        <svg viewBox="0 0 680 185" className={baseSvgClass} role="img" aria-label="Apache Kafka Broker Partitions and Consumer Group Architecture">
          <SvgArrowDefs />
          <rect x="14" y="34" width="124" height="114" rx="8" fill="var(--surface-elv)" stroke="var(--divider)" />
          <text x="76" y="60" textAnchor="middle" fill="var(--ink-1)" fontSize="11.5" fontWeight="700">Producers</text>
          <text x="76" y="84" textAnchor="middle" fill="var(--ink-2)" fontSize="9.5">Key hash / Sticky</text>
          <text x="76" y="104" textAnchor="middle" fill="var(--ink-2)" fontSize="9.5">acks=all + Idempotent</text>

          <rect x="178" y="16" width="290" height="152" rx="8" fill="var(--brand-soft)" stroke="var(--brand-1)" strokeWidth="1.5" />
          <text x="323" y="38" textAnchor="middle" fill="var(--brand-1)" fontSize="12" fontWeight="700">Kafka Cluster (KRaft Brokers)</text>
          {[0, 1, 2].map((p) => (
            <g key={p}>
              <rect x="194" y={50 + p * 36} width="258" height="28" rx="5" fill="var(--surface-elv)" stroke="var(--divider)" />
              <text x="208" y={68 + p * 36} fill="var(--ink-1)" fontSize="10.5" fontWeight="700" fontFamily="monospace">Partition {p}</text>
              <text x="315" y={68 + p * 36} fill="var(--ink-3)" fontSize="9.5" fontFamily="monospace">[0][1][2][3][4] → Leader + ISR</text>
            </g>
          ))}

          <rect x="508" y="24" width="158" height="136" rx="8" fill="var(--surface-elv)" stroke="var(--accent-warm)" strokeWidth="1.4" />
          <text x="587" y="46" textAnchor="middle" fill="var(--accent-warm)" fontSize="11.5" fontWeight="700">Consumer Group A</text>
          <rect x="524" y="58" width="126" height="26" rx="5" fill="var(--surface-soft)" stroke="var(--divider)" />
          <text x="587" y="75" textAnchor="middle" fill="var(--ink-1)" fontSize="10">Consumer 1 ← P0, P1</text>
          <rect x="524" y="92" width="126" height="26" rx="5" fill="var(--surface-soft)" stroke="var(--divider)" />
          <text x="587" y="109" textAnchor="middle" fill="var(--ink-1)" fontSize="10">Consumer 2 ← P2</text>
          <text x="587" y="142" textAnchor="middle" fill="var(--ink-3)" fontSize="9">Commits offsets per partition</text>

          <line x1="138" y1="91" x2="174" y2="91" stroke="var(--brand-1)" strokeWidth="1.6" markerEnd="url(#dp-arrow)" />
          <line x1="468" y1="91" x2="504" y2="91" stroke="var(--accent-warm)" strokeWidth="1.6" markerEnd="url(#dp-arrow-warm)" />
        </svg>
      );

    case 'elk-architecture':
      return (
        <svg viewBox="0 0 680 148" className={baseSvgClass} role="img" aria-label="ELK Stack Logging Pipeline Architecture">
          <SvgArrowDefs />
          {[
            { x: 14, w: 120, t: 'Beats / Fluent Bit', s: 'Lightweight Shippers' },
            { x: 162, w: 124, t: 'Logstash / OTel', s: 'Parse, Enrich, Filter' },
            { x: 314, w: 186, t: 'Elasticsearch Cluster', s: 'Primary & Replica Shards' },
            { x: 528, w: 138, t: 'Kibana / Alerts', s: 'Search, Visualize, SLO' },
          ].map((b, i) => (
            <g key={b.t}>
              <rect x={b.x} y="34" width={b.w} height="74" rx="8" fill={i === 2 ? 'var(--brand-soft)' : 'var(--surface-elv)'} stroke={i === 2 ? 'var(--brand-1)' : 'var(--divider)'} />
              <text x={b.x + b.w / 2} y="66" textAnchor="middle" fill="var(--ink-1)" fontSize="11" fontWeight="700">{b.t}</text>
              <text x={b.x + b.w / 2} y="86" textAnchor="middle" fill="var(--ink-3)" fontSize="9.5">{b.s}</text>
            </g>
          ))}
          {[134, 286, 500].map((x) => (
            <line key={x} x1={x} y1="71" x2={x + 24} y2="71" stroke="var(--brand-1)" strokeWidth="1.5" markerEnd="url(#dp-arrow)" />
          ))}
        </svg>
      );

    case 'linux-boot-process':
      return (
        <svg viewBox="0 0 680 140" className={baseSvgClass} role="img" aria-label="Linux Boot Process Sequence">
          <SvgArrowDefs />
          {[
            { x: 14, w: 108, t: '1. BIOS / UEFI', s: 'POST Hardware' },
            { x: 146, w: 108, t: '2. GRUB2', s: 'Loads Kernel' },
            { x: 278, w: 112, t: '3. Linux Kernel', s: 'Mounts initramfs' },
            { x: 414, w: 112, t: '4. systemd (PID 1)', s: 'Starts Targets' },
            { x: 550, w: 116, t: '5. User Space', s: 'SSH / Services' },
          ].map((b, i) => (
            <g key={b.t}>
              <rect x={b.x} y="32" width={b.w} height="68" rx="7" fill={i === 2 || i === 3 ? 'var(--brand-soft)' : 'var(--surface-elv)'} stroke={i === 2 || i === 3 ? 'var(--brand-1)' : 'var(--divider)'} />
              <text x={b.x + b.w / 2} y="60" textAnchor="middle" fill="var(--ink-1)" fontSize="10.5" fontWeight="700">{b.t}</text>
              <text x={b.x + b.w / 2} y="79" textAnchor="middle" fill="var(--ink-3)" fontSize="9.5">{b.s}</text>
            </g>
          ))}
          {[122, 254, 390, 526].map((x) => (
            <line key={x} x1={x} y1="66" x2={x + 20} y2="66" stroke="var(--brand-1)" strokeWidth="1.5" markerEnd="url(#dp-arrow)" />
          ))}
        </svg>
      );

    case 'behavioral-star-grid':
      return (
        <svg viewBox="0 0 680 215" className={baseSvgClass} role="img" aria-label="STAR Method Framework and Behavioral Interview Preparation Grid">
          <SvgArrowDefs />
          {/* STAR top strip */}
          {[
            { x: 14, w: 146, k: 'S · Situation', s: 'Context & scale (15%)' },
            { x: 182, w: 146, k: 'T · Task', s: 'Your goal & stakes (15%)' },
            { x: 350, w: 152, k: 'A · Action', s: 'Specific decisions (50%)' },
            { x: 524, w: 142, k: 'R · Result', s: 'Metrics & lessons (20%)' },
          ].map((b, i) => (
            <g key={b.k}>
              <rect x={b.x} y="14" width={b.w} height="56" rx="7" fill={i === 2 || i === 3 ? 'var(--brand-soft)' : 'var(--surface-elv)'} stroke={i === 2 || i === 3 ? 'var(--brand-1)' : 'var(--divider)'} />
              <text x={b.x + b.w / 2} y="38" textAnchor="middle" fill="var(--ink-1)" fontSize="11.5" fontWeight="700">{b.k}</text>
              <text x={b.x + b.w / 2} y="56" textAnchor="middle" fill="var(--ink-3)" fontSize="9.5">{b.s}</text>
            </g>
          ))}
          {[160, 328, 502].map((x) => (
            <line key={x} x1={x} y1="42" x2={x + 18} y2="42" stroke="var(--brand-1)" strokeWidth="1.5" markerEnd="url(#dp-arrow)" />
          ))}

          {/* Prep grid matrix */}
          <rect x="14" y="88" width="652" height="114" rx="8" fill="var(--surface-elv)" stroke="var(--divider)" />
          <text x="28" y="108" fill="var(--ink-1)" fontSize="11" fontWeight="700">Behavioral Interview Preparation Grid — Map 3–4 Core Projects Across Themes</text>
          {[
            ['Theme', 'Project 1 (Migration)', 'Project 2 (Incident)', 'Project 3 (Platform)'],
            ['Challenge / Failure', 'Rollback & root cause', 'Sev-1 DB failover', 'Adoption resistance'],
            ['Conflict / Leadership', 'Aligned Eng & Security', 'Led war room calm', 'Mentored 3 engineers'],
            ['Measurable Impact', 'MTTR ↓ 45%, Cost ↓ 30%', '99.98% SLO restored', 'Deploy speed ↑ 4×'],
          ].map((row, rIdx) => (
            <g key={rIdx}>
              <line x1="14" y1={116 + rIdx * 21} x2="666" y2={116 + rIdx * 21} stroke="var(--divider)" />
              {row.map((cell, cIdx) => (
                <text
                  key={cIdx}
                  x={[28, 186, 354, 514][cIdx]}
                  y={131 + rIdx * 21}
                  fill={rIdx === 0 || cIdx === 0 ? 'var(--ink-1)' : 'var(--ink-2)'}
                  fontSize="10"
                  fontWeight={rIdx === 0 || cIdx === 0 ? '700' : '400'}
                >
                  {cell}
                </text>
              ))}
            </g>
          ))}
        </svg>
      );

    case 'sre-error-budget':
      return (
        <svg viewBox="0 0 680 180" className={baseSvgClass} role="img" aria-label="SRE 30-Day Error Budget Multi-Burn-Rate Graph">
          <text x="20" y="24" fill="var(--ink-1)" fontSize="12" fontWeight="700">99.9% SLO Error Budget Burn Curve (43.2 min / 30 days)</text>
          <line x1="58" y1="144" x2="646" y2="144" stroke="var(--divider)" strokeWidth="1.5" />
          <line x1="58" y1="42" x2="58" y2="144" stroke="var(--divider)" strokeWidth="1.5" />
          <text x="52" y="48" textAnchor="end" fill="var(--ink-3)" fontSize="9.5">100%</text>
          <text x="52" y="144" textAnchor="end" fill="var(--ink-3)" fontSize="9.5">0%</text>
          <text x="352" y="166" textAnchor="middle" fill="var(--ink-3)" fontSize="10">30-Day Rolling Window (Days 1 → 30)</text>

          {/* Healthy 1x burn */}
          <polyline points="58,46 640,118" fill="none" stroke="var(--brand-1)" strokeWidth="2.2" />
          <text x="540" y="96" fill="var(--brand-1)" fontSize="10" fontWeight="700">Healthy (&lt;1× burn)</text>

          {/* Fast 14.4x burn page alert */}
          <polyline points="58,46 140,56 172,118 220,144" fill="none" stroke="var(--accent-warm)" strokeWidth="2.4" />
          <circle cx="172" cy="118" r="4.5" fill="var(--accent-warm)" />
          <text x="184" y="122" fill="var(--accent-warm)" fontSize="10" fontWeight="700">14.4× Burn → Page On-Call (2% in 1h)</text>
        </svg>
      );

    case 'zero-trust-supply-chain':
      return (
        <svg viewBox="0 0 680 150" className={baseSvgClass} role="img" aria-label="Sigstore Cosign Supply Chain Verification Flow">
          <SvgArrowDefs />
          {[
            { x: 14, w: 112, t: 'CI Runner OIDC', s: 'Short-lived token' },
            { x: 152, w: 116, t: 'Fulcio + Cosign', s: 'Keyless signature' },
            { x: 294, w: 116, t: 'Rekor + SBOM', s: 'Transparency Log' },
            { x: 436, w: 112, t: 'Kyverno Policy', s: 'Verify Digest' },
            { x: 574, w: 92, t: 'K8s Admit', s: 'Run Signed' },
          ].map((b, i) => (
            <g key={b.t}>
              <rect x={b.x} y="34" width={b.w} height="68" rx="7" fill={i === 1 || i === 3 ? 'var(--brand-soft)' : 'var(--surface-elv)'} stroke={i === 1 || i === 3 ? 'var(--brand-1)' : 'var(--divider)'} />
              <text x={b.x + b.w / 2} y="62" textAnchor="middle" fill="var(--ink-1)" fontSize="10.5" fontWeight="700">{b.t}</text>
              <text x={b.x + b.w / 2} y="82" textAnchor="middle" fill="var(--ink-3)" fontSize="9.5">{b.s}</text>
            </g>
          ))}
          {[126, 268, 410, 548].map((x) => (
            <line key={x} x1={x} y1="68" x2={x + 22} y2="68" stroke="var(--brand-1)" strokeWidth="1.5" markerEnd="url(#dp-arrow)" />
          ))}
        </svg>
      );

    default:
      return null;
  }
}
