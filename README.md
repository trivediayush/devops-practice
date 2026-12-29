# DevOps Practice v2.0.0

**[Live App (`practice.atrivedi.online`)](https://practice.atrivedi.online/)** · **[DevOps Cheatsheets (`devops.atrivedi.online`)](https://devops.atrivedi.online/)** · **[Built to Orchestrate Visual Course](https://built-to-orchestrate.vercel.app/)**

A fast, structured **DevOps, Cloud, SRE & AI-Infra interview practice studio** built with React 19, TypeScript, Vite 8, Tailwind CSS 4, Motion, and Wouter — designed for **1-year juniors through 5+ year Senior & Staff engineers**.

---

## Highlights in v2.0.0

- **2,200+ Structured Q&As Across 16 Topics** — numbered spoken answers, copyable CLI snippets, SVG architecture diagrams, comparison tables, and likely interviewer follow-ups.
- **189 Curated 2026 Trend Scenarios** — expanded **AI Infra, MLOps & FinOps** (34 Q&As covering vLLM, SGLang, PagedAttention, Kueue gang scheduling, Kubernetes DRA, KV-cache bottlenecks, Gateway API Inference Extension, FOCUS/OpenCost, MCP/agent sandboxing) and **Senior / Staff 5+ Yrs** (76 Q&As covering cell-based multi-region failover, etcd compaction/scale ceilings, zero-downtime fleet K8s upgrades, Backstage golden paths, and SEV-1 incident command).
- **Structured Mock Interview Loops & Readiness Scorecards** — run timed **5 Qs Quick Drills**, **10 Qs Full Rounds**, or **Endless Practice** with role presets (`Junior 1–2 Yrs`, `Mid K8s/Cloud 3 Yrs`, `Senior/Staff SRE 4–5+ Yrs`, `Weak Spots Only`, or custom filters), self-grading (`Nailed It`, `Needs Polish`, `Missed`), per-topic breakdown bars, and downloadable PNG/SVG Readiness Score Cards.
- **Spaced-Repetition Weak Spots Queue** — `dp_weak_spots` persists automatically in `localStorage` alongside `dp_learned` and `dp_saved` (with legacy `done`/`saved` migration) and offers a 1-click **Drill Weak Spots in Mock Mode** action.
- **Lazy-Loaded Dataset & Real History-API URLs** — lightweight topic metadata renders the homepage immediately while the full Q&A payload loads lazily in an in-memory cached chunk. Clean SEO routes (`/`, `/topic/:slug`, `/experience/:year`, `/mock`, `/saved`) automatically redirect legacy `#/...` hashes and include build-time `robots.txt`, `sitemap.xml`, and `llms.txt` generation.

---

## Topic Coverage (16 Question Banks)

| Topic | Route | Coverage |
| --- | --- | --- |
| Linux & OS Triage | `/topic/linux` | 290 Q&As |
| Ansible, Puppet, Chef & Salt | `/topic/config-management` | 290 Q&As |
| CI/CD & GitOps Pipelines | `/topic/ci-cd` | 219 Q&As |
| Kubernetes | `/topic/kubernetes` | 213 Q&As |
| Azure & GCP Cloud | `/topic/multi-cloud` | 179 Q&As |
| AWS Cloud | `/topic/aws` | 168 Q&As |
| Kafka & Elasticsearch (ELK) | `/topic/messaging-search` | 155 Q&As |
| Terraform & OpenTofu | `/topic/terraform` | 144 Q&As |
| Docker & Containers | `/topic/docker` | 141 Q&As |
| Monitoring & Observability | `/topic/monitoring` | 121 Q&As |
| Networking & eBPF | `/topic/networking` | 59 Q&As |
| Behavioral & Leadership (STAR) | `/topic/behavioral` | 52 Q&As |
| Incident Response & SRE | `/topic/incident-response` | 52 Q&As |
| Platform Engineering & GitOps | `/topic/platform-engineering` | 44 Q&As |
| DevSecOps & Supply Chain | `/topic/devsecops` | 40 Q&As |
| **AI Infra, MLOps & FinOps** | `/topic/ai-infra-finops` | **34 Q&As** |

---

## Local Development

```bash
npm install
npm run dev        # Start local Vite dev server on http://localhost:3000
npm run lint       # Type-check with tsc --noEmit
npm test           # Run unit tests (node:test via tsx)
npm run build      # Generate catalogMeta.json, robots.txt, sitemap.xml, llms.txt & build dist/
```

---

## Contributing New Questions (1-PR Template)

Add high-signal, original technical questions to `src/data/questions2026.ts` (never include salary/CTC/HR fluff):

```ts
{
  id: 'q2026-ai-35',
  topicSlug: 'ai-infra-finops',
  experienceYears: 4, // 1 | 2 | 3 | 4 | 5
  difficulty: 'Advanced', // 'Beginner' | 'Intermediate' | 'Advanced'
  is2026Trend: true,
  kind: 'architecture', // 'scenario' | 'edge-case' | 'architecture' | 'troubleshooting'
  focusArea: 'Short Concept Label',
  question: 'Clear, realistic interview prompt?',
  answer: 'Sentence one. Sentence two. Sentence three.'
}
```

Then run `npm test && npm run lint && npm run build` before opening a pull request.

---

## Ecosystem

- **[DevOps Practice](https://practice.atrivedi.online/)** — Interactive Q&A bank & Mock Interview Studio
- **[DevOps Cheatsheets](https://devops.atrivedi.online/)** — Command & troubleshooting quick-reference
- **[Built to Orchestrate](https://built-to-orchestrate.vercel.app/)** — Visual interactive orchestration course

Licensed under the [MIT License](./LICENSE).
