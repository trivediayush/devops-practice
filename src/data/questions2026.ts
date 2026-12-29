import type { QuestionItem, TopicDefinition } from '../types/qa';

export const NEW_2026_TOPICS: TopicDefinition[] = [
  {
    slug: 'platform-engineering',
    name: 'Platform Engineering & GitOps',
    shortName: 'Platform & GitOps',
    blurb: 'Internal Developer Platforms, Backstage golden paths, Crossplane control planes, Argo CD & Flux v2.',
    icon: 'platform',
    accent: '#6D28D9',
    isNew2026: true,
    followUps: [
      {
        keywords: ['argocd', 'flux', 'gitops', 'drift', 'sync'],
        question: 'How do you handle secrets cleanly inside a GitOps repository without committing plaintext?',
        answer: 'Store secrets in AWS Secrets Manager, GCP Secret Manager, or HashiCorp Vault, and sync them into Kubernetes at runtime using External Secrets Operator (ESO) with OIDC/Workload Identity. Keep only non-sensitive ExternalSecret manifests in Git, or use SOPS with KMS encryption for bootstrap secrets.'
      },
      {
        keywords: ['backstage', 'idp', 'golden', 'developer', 'platform'],
        question: 'How do you measure whether your Internal Developer Platform is actually succeeding?',
        answer: 'Track adoption of golden paths alongside DORA metrics (deployment frequency, lead time for changes, change failure rate, MTTR) and developer cognitive load via quarterly surveys. A platform fails if teams feel forced onto it and work around it.'
      },
      {
        keywords: ['crossplane', 'composition', 'xrd', 'terraform'],
        question: 'What happens if a Crossplane controller loses cloud credentials or stops reconciling?',
        answer: 'Existing cloud resources keep running undisturbed because Crossplane reconciles desired state asynchronously, unlike a runtime data-plane dependency. Alerts on provider health and Ready=False conditions notify platform engineers so reconciliation resumes without production downtime.'
      }
    ]
  },
  {
    slug: 'devsecops',
    name: 'DevSecOps & Supply Chain',
    shortName: 'DevSecOps',
    blurb: 'SBOM & Sigstore Cosign, SLSA provenance, Kyverno/OPA admission policies, Vault dynamic secrets, and Falco.',
    icon: 'security',
    accent: '#E11D48',
    isNew2026: true,
    followUps: [
      {
        keywords: ['cosign', 'sigstore', 'sbom', 'slsa', 'signing', 'supply'],
        question: 'Why is keyless signing with Sigstore preferred over long-lived signing keys in CI?',
        answer: 'Keyless signing issues a short-lived Fulcio certificate tied to the CI runner OIDC identity and logs the signature in Rekor transparency log. There is no static private key to rotate, leak, or compromise in CI secrets.'
      },
      {
        keywords: ['kyverno', 'opa', 'policy', 'admission', 'pod'],
        question: 'How do you roll out strict admission policies to a shared cluster without breaking every team on day one?',
        answer: 'Deploy policies in Audit mode first for 2 to 4 weeks, surface PolicyReport violations in developer PRs and dashboards, fix existing workloads with owners, and switch to Enforce mode incrementally by namespace or only on newly created workloads.'
      },
      {
        keywords: ['trivy', 'cve', 'vulnerability', 'scan', 'grype'],
        question: 'Your container scanner reports 400 CVEs on a service. How do you avoid alert fatigue while staying secure?',
        answer: 'Gate CI only on Critical and High CVEs that have a known fix and are reachable or exploit-verified (using VEX or EPSS scores). Move services to minimal distroless or Chainguard base images, which typically cuts noise by over 90%.'
      }
    ]
  },
  {
    slug: 'ai-infra-finops',
    name: 'AI Infra, MLOps & FinOps',
    shortName: 'AI Infra & FinOps',
    blurb: 'GPU scheduling on Kubernetes, LLM inference autoscaling, OpenCost/FinOps unit economics, and AIOps guardrails.',
    icon: 'ai-finops',
    accent: '#D91E75',
    isNew2026: true,
    followUps: [
      {
        keywords: ['gpu', 'mig', 'dra', 'vllm', 'inference', 'nvidia'],
        question: 'Why does standard CPU/RAM HPA fail for LLM inference services?',
        answer: 'LLM inference bottlenecks on GPU KV-cache utilization, token queue depth, and time-to-first-token (TTFT) rather than CPU percentage. Scale on custom metrics exported by vLLM or Triton via KEDA, such as pending requests and KV-cache occupancy.'
      },
      {
        keywords: ['finops', 'cost', 'spot', 'karpenter', 'right-sizing'],
        question: 'How do you prevent engineers from ignoring cloud cost recommendations?',
        answer: 'Tie costs to unit economics (cost per 1,000 requests or per tenant) using namespace/label showback via OpenCost, surface PR-level cost diffs with Infracost in CI, and automate non-disruptive savings like Karpenter consolidation and dev-environment sleep schedules.'
      }
    ]
  }
];

export const QUESTIONS_2026: QuestionItem[] = [
  // =========================================================================
  // KUBERNETES (1 Yr -> 5+ Yrs, 2026 Trends)
  // =========================================================================
  {
    id: 'q2026-k8s-1',
    topicSlug: 'kubernetes',
    experienceYears: 1,
    difficulty: 'Beginner',
    is2026Trend: true,
    kind: 'scenario',
    focusArea: 'Pod Lifecycle & Probes',
    question: 'What is the practical difference between startupProbe, readinessProbe, and livenessProbe, and why do legacy apps crash-loop without a startupProbe?',
    answer: 'A readinessProbe controls whether a Pod receives Service traffic without restarting it, while a livenessProbe restarts the container if it deadlocks. Slow-starting Java or ML apps often fail livenessProbe before booting, causing endless restarts. Adding a startupProbe disables liveness and readiness checks until the app finishes initializing, letting you keep tight liveness intervals once healthy.'
  },
  {
    id: 'q2026-k8s-2',
    topicSlug: 'kubernetes',
    experienceYears: 1,
    difficulty: 'Beginner',
    is2026Trend: true,
    kind: 'troubleshooting',
    focusArea: 'Resource Requests & OOMKilled',
    question: 'A container restarts with exit code 137 (OOMKilled) even though the node has plenty of free RAM. Explain why and how you diagnose it.',
    answer: 'Exit code 137 means the Linux kernel OOM killer terminated the process because it exceeded the container cgroup memory limit, not necessarily the host RAM. Run kubectl describe pod to confirm Last State: Terminated (Reason: OOMKilled) and check resources.limits.memory. Inspect memory usage trends via kubectl top pod or Prometheus container_memory_working_set_bytes, then either fix a memory leak or raise limits to match real peak working set.'
  },
  {
    id: 'q2026-k8s-3',
    topicSlug: 'kubernetes',
    experienceYears: 2,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Gateway API vs Ingress',
    question: 'In 2026 many teams are migrating from Ingress-NGINX to Kubernetes Gateway API. What concrete problems does Gateway API solve?',
    answer: 'Ingress forced controllers to rely on fragile vendor-specific annotations for traffic splitting, header matching, and gRPC routing. Gateway API separates responsibilities cleanly into role-oriented resources: GatewayClass for infrastructure providers, Gateway for platform teams managing listeners and TLS, and HTTPRoute/GRPCRoute for app developers. It natively supports weighted canary splits, cross-namespace ReferenceGrants, and portable L4/L7 routing without annotation sprawl.'
  },
  {
    id: 'q2026-k8s-4',
    topicSlug: 'kubernetes',
    experienceYears: 2,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'scenario',
    focusArea: 'Native Sidecar Containers',
    question: 'A Kubernetes CronJob never completes because its logging or proxy sidecar keeps running after the main job finishes. How do native Sidecar Containers solve this?',
    answer: 'Before native sidecars, a regular container could not know when the main Job container exited, leaving Jobs stuck in Running forever. Kubernetes native sidecars (GA in 1.29+) are defined under initContainers with restartPolicy: Always. They start before main app containers, pass their own probes before the app boots, stay alive during execution, and are automatically terminated by kubelet once all main Job containers exit.'
  },
  {
    id: 'q2026-k8s-5',
    topicSlug: 'kubernetes',
    experienceYears: 3,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'troubleshooting',
    focusArea: 'Graceful Shutdown Race',
    question: 'During rolling deployments, users intermittently see HTTP 502 Bad Gateway errors for 2 to 3 seconds even though readinessProbe is configured. Walk through the race condition and fix.',
    answer: 'When Kubernetes terminates a Pod, removing the Pod IP from EndpointSlices (and updating kube-proxy/ingress rules) happens asynchronously in parallel with sending SIGTERM to the container. If the app stops listening immediately on SIGTERM, in-flight requests still routed to that Pod hit connection refused and return 502. Add a preStop lifecycle hook like sleep 5 to keep accepting connections while endpoints propagate, handle SIGTERM gracefully to drain in-flight requests, and set terminationGracePeriodSeconds high enough for draining.'
  },
  {
    id: 'q2026-k8s-6',
    topicSlug: 'kubernetes',
    experienceYears: 3,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Karpenter & KEDA Autoscaling',
    question: 'Why are teams replacing Cluster Autoscaler with Karpenter, and how does Karpenter pair with KEDA for bursty workloads?',
    answer: 'Cluster Autoscaler scales rigid pre-defined cloud Auto Scaling Groups (ASGs) and takes minutes to provision mismatched nodes. Karpenter watches unschedulable Pending pods directly and calls cloud EC2/VM APIs to launch right-sized, instance-diverse nodes in under a minute, plus continuously consolidates underutilized nodes to cut waste. Pairing KEDA (which scales Deployments from 0 to N on SQS, Kafka, or Prometheus lag) with Karpenter gives fast event-driven pod and compute elasticity.'
  },
  {
    id: 'q2026-k8s-7',
    topicSlug: 'kubernetes',
    experienceYears: 4,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'scenario',
    focusArea: 'PDBs & Node Drains',
    question: 'A Karpenter consolidation or cluster upgrade hangs indefinitely while draining a node. You suspect a PodDisruptionBudget. How do you diagnose and fix it safely?',
    answer: 'Run kubectl get pdb -A to find any PDB with ALLOWED DISRUPTIONS equal to 0—common causes are a single-replica Deployment with minAvailable: 1 or maxUnavailable: 0, or a PDB whose selector matches unhealthy pods. Never blindly force-delete production pods without confirming redundancy. Fix the root cause by scaling critical workloads to at least 2 replicas with TopologySpreadConstraints, setting sensible PDBs (e.g., maxUnavailable: 1), and adding a Kyverno policy to block invalid PDBs in CI.'
  },
  {
    id: 'q2026-k8s-8',
    topicSlug: 'kubernetes',
    experienceYears: 4,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'troubleshooting',
    focusArea: 'etcd Latency & Compaction',
    question: 'API server requests intermittently time out with etcdserver: mvcc: database space exceeded. What happened and how do you recover without losing cluster state?',
    answer: 'etcd hit its default 2GB–8GB storage quota because revision history grew faster than auto-compaction or a chatty controller flooded events/secrets, switching etcd into read-only alarm mode. Check status with etcdctl endpoint status --write-out=table and etcdctl alarm list. Compact to the current revision with etcdctl compact <rev>, defragment each member sequentially with etcdctl defrag (never all at once to avoid quorum loss), then disarm with etcdctl alarm disarm and investigate the noisy controller.'
  },
  {
    id: 'q2026-k8s-9',
    topicSlug: 'kubernetes',
    experienceYears: 5,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Zero-Downtime Fleet Upgrades',
    question: 'How would you design a safe, zero-downtime Kubernetes minor-version upgrade strategy across 40 multi-tenant production clusters?',
    answer: 'Treat clusters as replaceable or ring-deployed infrastructure: first scan manifests with Pluto or kubent in CI to catch deprecated APIs before any upgrade. Organize clusters into progressive rings (sandbox -> staging -> canary prod -> regional prod waves) managed via GitOps. For high-risk upgrades or CNI changes, prefer blue-green cluster migration using weighted DNS/Gateway failover rather than in-place mutation; for in-place upgrades, snapshot etcd, upgrade control plane first, rotate node pools via Karpenter drift with PDB enforcement, and automate synthetic SLO gates between waves.'
  },
  {
    id: 'q2026-k8s-10',
    topicSlug: 'kubernetes',
    experienceYears: 5,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Multi-Tenancy Isolation',
    question: 'A security team asks whether namespaces alone are sufficient to isolate untrusted customer workloads in Kubernetes. What architecture do you recommend?',
    answer: 'Namespaces provide logical RBAC and quota grouping, not a hard kernel security boundary—container escapes still share the host Linux kernel. For soft multi-tenancy (internal teams), combine namespaces, Pod Security Standards (Restricted), Cilium L3/L7 NetworkPolicies, ResourceQuotas, and dedicated node pools via taints. For hard multi-tenancy (untrusted code or regulated customers), use separate clusters per tenant (e.g., vCluster or hosted control planes) or sandboxed runtimes like gVisor or Kata Containers via RuntimeClass.'
  },

  // =========================================================================
  // DOCKER & CONTAINERS (1 Yr -> 5+ Yrs, 2026 Trends)
  // =========================================================================
  {
    id: 'q2026-dkr-1',
    topicSlug: 'docker',
    experienceYears: 1,
    difficulty: 'Beginner',
    is2026Trend: true,
    kind: 'scenario',
    focusArea: 'Multi-Stage Builds & Caching',
    question: 'A Node.js or Go Docker build takes 7 minutes on every tiny code edit and produces a 1.1 GB image. How do you optimize both build speed and image size?',
    answer: 'Order Dockerfile layers from least frequently changed to most frequently changed: copy package.json and lockfile first, run npm ci or go mod download, and only copy application source code afterward so dependency layers stay cached. Use a multi-stage build where the builder stage compiles artifacts and the final stage copies only the compiled binary or production bundle onto a minimal distroless or Alpine base, paired with a clean .dockerignore excluding .git and node_modules.'
  },
  {
    id: 'q2026-dkr-2',
    topicSlug: 'docker',
    experienceYears: 1,
    difficulty: 'Beginner',
    is2026Trend: true,
    kind: 'scenario',
    focusArea: 'Non-Root Security',
    question: 'Why is running a container as root (UID 0) dangerous, and how do you enforce non-root execution in a Dockerfile and Kubernetes?',
    answer: 'If an attacker exploits a kernel vulnerability and escapes a container running as UID 0, they may gain root privileges on the host node or write to mounted volumes. Create a dedicated non-root user in the Dockerfile (USER 10001:10001), bind the app to an unprivileged port above 1024 (like 8080), and enforce runAsNonRoot: true, allowPrivilegeEscalation: false, and readOnlyRootFilesystem: true in the Kubernetes securityContext.'
  },
  {
    id: 'q2026-dkr-3',
    topicSlug: 'docker',
    experienceYears: 2,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Distroless & Chainguard Images',
    question: 'Why are teams replacing Ubuntu/Debian and even Alpine base images with Distroless or Wolfi/Chainguard images, and how do you debug a container with no shell?',
    answer: 'Distroless and Wolfi-based images strip out shells, package managers, and unused libraries, shrinking attack surface and eliminating 90%+ of OS CVE noise while avoiding Alpine musl-libc DNS/glibc edge bugs. Because you cannot docker exec /bin/sh into them, debug in Kubernetes using kubectl debug -it <pod> --image=nicolaka/netshoot --target=<container> which attaches an ephemeral debug container sharing the process namespace.'
  },
  {
    id: 'q2026-dkr-4',
    topicSlug: 'docker',
    experienceYears: 3,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'scenario',
    focusArea: 'BuildKit Secrets & Multi-Arch',
    question: 'A developer passed an NPM_TOKEN via Docker ARG and ran npm install, and now security scanners flagged a leaked secret in the image history. How do you fix this properly with BuildKit?',
    answer: 'Never use ARG or ENV for credentials because they persist in image layers and docker history. Use BuildKit secret mounts instead: RUN --mount=type=secret,id=npmrc,target=/root/.npmrc npm install, passing --secret id=npmrc,src=.npmrc during docker buildx build. The secret is mounted only in memory for that RUN instruction and never written to any layer; you can also add --mount=type=cache to speed up dependency builds across amd64 and arm64 (Graviton).'
  },
  {
    id: 'q2026-dkr-5',
    topicSlug: 'docker',
    experienceYears: 4,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Container Runtimes & OCI Internals',
    question: 'Explain the exact execution chain when Kubernetes schedules a Pod today without Docker Engine: kubelet -> CRI -> containerd -> shim -> runc.',
    answer: 'kubelet calls the Container Runtime Interface (CRI) gRPC API on containerd to pull the OCI image and start a pod sandbox. containerd unpacks image layers into an OverlayFS snapshot and launches a lightweight containerd-shim-runc-v2 process per pod so containers keep running even if containerd restarts. The shim invokes runc, which creates Linux namespaces (PID, NET, MNT, UTS, IPC), applies cgroup v2 limits, pivots root, execs the container entrypoint, and exits.'
  },
  {
    id: 'q2026-dkr-6',
    topicSlug: 'docker',
    experienceYears: 5,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'OCI Supply Chain & Lazy Pulling',
    question: 'Your AI/ML services use 12 GB container images that take 4 minutes to pull during autoscaling spikes. How would you architect fast image startup at scale?',
    answer: 'First separate immutable model weights from the container image—mount weights from high-throughput object storage/FSx or baked node NVMe caches instead of baking gigabytes into Docker layers. Second, optimize remaining image pulls using eStargz or AWS SOCI (Seekable OCI) lazy-pulling indexes so containerd starts the container immediately and streams only accessed chunks on demand, backed by regional pull-through registry mirrors or peer-to-peer Dragonfly/Spegel caches inside the cluster.'
  },

  // =========================================================================
  // CI/CD (1 Yr -> 5+ Yrs, 2026 Trends)
  // =========================================================================
  {
    id: 'q2026-cicd-1',
    topicSlug: 'ci-cd',
    experienceYears: 1,
    difficulty: 'Beginner',
    is2026Trend: true,
    kind: 'scenario',
    focusArea: 'CI Fundamentals & Pinning',
    question: 'What are the essential stages of a production CI pipeline for a microservice, and why should you pin third-party GitHub Actions to full commit SHAs?',
    answer: 'A solid CI pipeline runs fast feedback first: lint and format checks, unit tests, SAST/secret scanning, immutable container build tagged with the Git SHA (never latest), container vulnerability scan (Trivy), and push to a registry. Pinning third-party Actions to full 40-character commit SHAs instead of mutable tags like @v4 prevents supply-chain compromises where an attacker hijacks an upstream tag and exfiltrates your CI secrets.'
  },
  {
    id: 'q2026-cicd-2',
    topicSlug: 'ci-cd',
    experienceYears: 2,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'scenario',
    focusArea: 'Keyless OIDC Cloud Auth',
    question: 'Your team stores long-lived AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY in GitHub Actions secrets. How do you eliminate static cloud credentials in CI?',
    answer: 'Configure OpenID Connect (OIDC) federation between GitHub Actions and AWS IAM. Create an IAM OIDC Identity Provider for token.actions.githubusercontent.com and an IAM Role whose trust policy restricts sub claims to a specific repo and branch/environment (e.g., repo:org/app:environment:prod). In the workflow, grant id-token: write and use aws-actions/configure-aws-credentials with role-to-assume so every job receives short-lived STS tokens automatically.'
  },
  {
    id: 'q2026-cicd-3',
    topicSlug: 'ci-cd',
    experienceYears: 3,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Progressive Delivery & Argo Rollouts',
    question: 'How does automated Canary deployment with Argo Rollouts work end-to-end, including automatic rollback on regressions?',
    answer: 'Instead of a standard Deployment, define an Argo Rollout that shifts traffic in steps (for example 5% -> 25% -> 50% -> 100%) using Gateway API, Istio, or AWS ALB traffic weights. At each pause step, Argo Rollouts executes an AnalysisTemplate that queries Prometheus or Datadog for error rate and p99 latency comparing canary vs stable pods. If any metric breaches its threshold, Argo automatically aborts the rollout and shifts 100% traffic back to the stable ReplicaSet within seconds.'
  },
  {
    id: 'q2026-cicd-4',
    topicSlug: 'ci-cd',
    experienceYears: 4,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Ephemeral Runners & Build Performance',
    question: 'Self-hosted CI runners in your company suffer from state pollution across jobs, slow queues, and security concerns. How do you redesign CI runner infrastructure?',
    answer: 'Deploy ephemeral, single-use runners on Kubernetes using Actions Runner Controller (ARC) or GitLab Kubernetes Executor backed by Karpenter Spot/On-Demand nodes. Each job spins up an isolated pod that is destroyed immediately on completion—eliminating leftover credentials or disk bloat. Preserve fast builds by using remote BuildKit caches (registry/S3 cache backends) and shared read-through dependency proxies, and enforce network policies restricting runner egress.'
  },
  {
    id: 'q2026-cicd-5',
    topicSlug: 'ci-cd',
    experienceYears: 5,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'SLSA Level 3 & Artifact Promotion',
    question: 'Explain the "build once, promote everywhere" pattern and how you enforce SLSA Level 3 provenance from commit to production Kubernetes clusters.',
    answer: 'Build the container image once on merge to main, reference it everywhere by immutable sha256 digest (not mutable tags), and promote the exact digest across dev, staging, and prod via GitOps PRs while injecting environment config separately. Generate signed SLSA provenance and SBOMs on isolated, ephemeral hosted/ephemeral CI runners using Sigstore Cosign OIDC, and enforce a Kyverno ClusterPolicy in production clusters that rejects any Pod whose image digest lacks a valid provenance attestation.'
  },

  // =========================================================================
  // TERRAFORM & IAC (1 Yr -> 5+ Yrs, 2026 Trends)
  // =========================================================================
  {
    id: 'q2026-tf-1',
    topicSlug: 'terraform',
    experienceYears: 1,
    difficulty: 'Beginner',
    is2026Trend: true,
    kind: 'scenario',
    focusArea: 'Remote State & Locking',
    question: 'Two engineers ran terraform apply from their laptops against the same AWS account and corrupted infrastructure. How do you set up safe team state management?',
    answer: 'Move state out of local files into an encrypted, versioned remote backend such as S3 (with native S3 lockfile use_lockfile = true in modern Terraform/OpenTofu, or DynamoDB locking). Run plans and applies exclusively from CI/CD (like GitHub Actions or Atlantis/Spacelift) on pull requests so every change is peer-reviewed, locked against concurrent runs, and auditable.'
  },
  {
    id: 'q2026-tf-2',
    topicSlug: 'terraform',
    experienceYears: 2,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'scenario',
    focusArea: 'Safe Refactoring with moved/import',
    question: 'You want to rename a Terraform resource and move an existing RDS database into a reusable module without destroying or recreating the live database. How do you do this cleanly?',
    answer: 'Use declarative moved blocks (moved { from = aws_db_instance.main to = module.db.aws_db_instance.this }) in code instead of manual terraform state mv CLI commands. When terraform plan runs, it validates that the existing state object maps directly to the new module address with zero destroy/create actions. Similarly, use declarative import blocks for bringing manually created cloud resources under IaC and removed blocks with lifecycle { destroy = false } to safely drop resources from state without deleting them.'
  },
  {
    id: 'q2026-tf-3',
    topicSlug: 'terraform',
    experienceYears: 3,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'OpenTofu State Encryption & Ephemeral Secrets',
    question: 'One of Terraform\'s biggest historical weaknesses is storing plaintext database passwords inside terraform.tfstate. How do modern Terraform and OpenTofu solve this in 2026?',
    answer: 'Modern Terraform introduced ephemeral resources and write-only attributes (e.g., password_wo + password_wo_version) so secrets fetched from AWS Secrets Manager or Vault are used during API calls and completely omitted from plan and state files. OpenTofu additionally provides native client-side state and plan encryption using KMS or PBKDF2 keys directly in the backend config, ensuring even someone with S3 bucket read access cannot inspect state secrets.'
  },
  {
    id: 'q2026-tf-4',
    topicSlug: 'terraform',
    experienceYears: 4,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Blast Radius & State Decomposition',
    question: 'Your organization has a single monolithic Terraform state with 1,800 resources taking 25 minutes to plan and locking every team. How do you decompose it safely?',
    answer: 'Split state along blast-radius, ownership, and lifecycle boundaries: foundational networking/VPC (rarely changes), shared platform clusters (EKS/RDS), and per-service app infrastructure. Wire cross-stack dependencies via explicit SSM Parameter Store values or read-only remote state outputs, orchestrate dependency graphs with Terragrunt or Terraform Stacks, and migrate resources piece-by-piece using removed + import blocks verified by zero-diff plans.'
  },
  {
    id: 'q2026-tf-5',
    topicSlug: 'terraform',
    experienceYears: 5,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Terraform vs Crossplane & Drift Control',
    question: 'As a Staff DevOps Engineer, when would you choose Terraform/OpenTofu versus Crossplane for cloud infrastructure, and how do you handle continuous drift detection?',
    answer: 'Use Terraform or OpenTofu for foundational layers (AWS accounts, VPCs, IAM boundaries, bootstrap EKS clusters) where explicit plan/approve workflows and human blast-radius review shine. Use Crossplane when building self-service developer APIs inside Kubernetes (e.g., an app team requests a PostgreSQL claim and Crossplane continuously reconciles RDS + IAM + ExternalSecret). For Terraform layers, run scheduled daily read-only drift-detection plans in CI that open Slack/GitHub alerts rather than blind auto-applies.'
  },

  // =========================================================================
  // AWS & CLOUD (1 Yr -> 5+ Yrs, 2026 Trends)
  // =========================================================================
  {
    id: 'q2026-aws-1',
    topicSlug: 'aws',
    experienceYears: 1,
    difficulty: 'Beginner',
    is2026Trend: true,
    kind: 'scenario',
    focusArea: 'VPC Endpoints & NAT Cost',
    question: 'An application on private EC2/EKS subnets transfers 40 TB/month to S3 and DynamoDB, causing a huge NAT Gateway data processing bill. How do you fix this with zero app code changes?',
    answer: 'Create VPC Gateway Endpoints for S3 and DynamoDB and attach them to the private subnet route tables. Gateway Endpoints are completely free, route traffic privately over the AWS backbone without traversing the NAT Gateway, and eliminate both the $0.045/GB NAT processing charge and unnecessary public internet hops. For services like ECR, Secrets Manager, or SQS, evaluate Interface Endpoints (PrivateLink) when monthly NAT volume exceeds the hourly endpoint cost.'
  },
  {
    id: 'q2026-aws-2',
    topicSlug: 'aws',
    experienceYears: 2,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'EKS Pod Identity vs IRSA',
    question: 'AWS introduced EKS Pod Identity alongside IRSA (IAM Roles for Service Accounts). What makes EKS Pod Identity simpler to operate across dozens of clusters?',
    answer: 'IRSA required creating a per-cluster OIDC provider and duplicating cluster-specific OIDC URLs inside every IAM Role trust policy, which became painful across multi-cluster fleets. EKS Pod Identity uses a unified trust principal (pods.eks.amazonaws.com) and maps ServiceAccounts to IAM Roles via a native EKS association API, letting one IAM Role be reused cleanly across clusters with built-in session tags for ABAC.'
  },
  {
    id: 'q2026-aws-3',
    topicSlug: 'aws',
    experienceYears: 3,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'scenario',
    focusArea: 'Graviton ARM64 & Spot Resilience',
    question: 'Leadership asks you to cut AWS compute spend by 35% on EKS without sacrificing uptime. Walk through your technical execution plan.',
    answer: 'First build multi-arch (amd64 + arm64) container images in CI and shift stateless workloads to AWS Graviton4 instances via Karpenter NodePools, delivering roughly 20–30% better price-performance. Second, run fault-tolerant stateless pods across diverse Spot instance families (c7g, m7g, r7g across 3 AZs) with Karpenter native SQS interruption handling (2-minute graceful drain) while keeping a small On-Demand/Savings Plan baseline for critical control services and stateful workloads.'
  },
  {
    id: 'q2026-aws-4',
    topicSlug: 'aws',
    experienceYears: 4,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Multi-Account Landing Zone & Guardrails',
    question: 'How do you design an enterprise AWS multi-account architecture to isolate blast radius and prevent accidental public S3 buckets or root credential misuse?',
    answer: 'Organize accounts under AWS Organizations into OUs (Security, Shared Services, Infrastructure, Workloads/Dev, Workloads/Prod) managed with Control Tower or Terraform. Enforce preventive guardrails via Service Control Policies (SCPs)—such as denying root user actions, restricting approved regions, blocking disabling CloudTrail/GuardDuty, and enforcing IMDSv2. Pair SCPs with AWS IAM Identity Center (SSO) for temporary human access and centralized Security Hub + CloudTrail aggregation into a locked Log Archive account.'
  },
  {
    id: 'q2026-aws-5',
    topicSlug: 'aws',
    experienceYears: 5,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Multi-Region Active-Active & Cell Architecture',
    question: 'How would you architect a Tier-0 API on AWS to survive a full regional outage with RTO under 2 minutes and near-zero RPO without falling into distributed database split-brain?',
    answer: 'Adopt a cell-based multi-region architecture using Route 53 Application Recovery Controller (ARC) routing controls—not slow DNS health-check convergence alone—to drain traffic away from an unhealthy region cleanly. Keep compute stateless across active-active regions (EKS + Global Accelerator/CloudFront) and use Aurora Global Database or DynamoDB Global Tables depending on consistency needs, with explicit write-region fencing and automated chaos failover drills every quarter to verify the standby region can absorb 100% peak load.'
  },

  // =========================================================================
  // LINUX & OS INTERNALS (1 Yr -> 5+ Yrs, 2026 Trends)
  // =========================================================================
  {
    id: 'q2026-lnx-1',
    topicSlug: 'linux',
    experienceYears: 1,
    difficulty: 'Beginner',
    is2026Trend: true,
    kind: 'troubleshooting',
    focusArea: 'Inodes & Deleted Open Files',
    question: 'An app fails with "No space left on device", yet df -h shows only 42% disk usage. What are the two classic Linux causes and how do you fix them?',
    answer: 'Cause 1 is inode exhaustion from millions of tiny files (like temp/cache files)—verify with df -i and clean up the offending directory. Cause 2 is deleted files still held open by a running process (their disk blocks are not freed until the file descriptor closes)—verify with lsof +L1 or lsof | grep deleted, then reload or restart that service gracefully (or truncate via : > /proc/<pid>/fd/<fd> in an emergency).'
  },
  {
    id: 'q2026-lnx-2',
    topicSlug: 'linux',
    experienceYears: 2,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'troubleshooting',
    focusArea: 'systemd Sandboxing & OOM Score',
    question: 'A critical agent managed by systemd crashes repeatedly under memory pressure or hangs silently. How do you harden its systemd unit file?',
    answer: 'Configure Restart=on-failure with RestartSec=5 and StartLimitBurst to prevent tight crash loops, set MemoryHigh and MemoryMax for cgroup bounds, and adjust OOMScoreAdjust=-500 if it is a critical node daemon. Apply security hardening directives like DynamicUser=yes, ProtectSystem=strict, NoNewPrivileges=true, and inspect structured logs with journalctl -u <service> --since "10 min ago".'
  },
  {
    id: 'q2026-lnx-3',
    topicSlug: 'linux',
    experienceYears: 3,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'cgroups v2 & PSI (Pressure Stall Info)',
    question: 'Why did Kubernetes and modern Linux distributions migrate to cgroups v2, and how does PSI (Pressure Stall Information) help diagnose performance degradation earlier?',
    answer: 'cgroups v2 provides a unified single hierarchy, proper memory accounting including page cache and writeback I/O, and rootless container support without cgroup v1 race bugs. PSI (/proc/pressure/cpu, memory, io) exposes the exact percentage of time tasks are stalled waiting on CPU, memory reclaim, or disk I/O—catching latency degradation from thrashing long before a hard OOMKill or 100% CPU saturation occurs.'
  },
  {
    id: 'q2026-lnx-4',
    topicSlug: 'linux',
    experienceYears: 4,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'troubleshooting',
    focusArea: 'eBPF Observability & Kernel Profiling',
    question: 'A production Linux server has intermittent 300ms tail-latency spikes that never show up in standard top or application logs. How do you investigate using eBPF tools?',
    answer: 'Use BCC or bpftrace tools safely in production with negligible overhead: run runqlat to measure CPU scheduler run-queue latency (spotting noisy neighbors or CFS throttling), biolatency or ext4slower to catch storage I/O stalls, and tcpretrans / tcpconnect to catch network drops or slow handshakes. For continuous flame graphs across kernel and user space, deploy an eBPF profiler like Pyroscope or Parca.'
  },
  {
    id: 'q2026-lnx-5',
    topicSlug: 'linux',
    experienceYears: 5,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'troubleshooting',
    focusArea: 'High-Concurrency Kernel Tuning',
    question: 'An API gateway node handling 80,000 concurrent connections begins dropping SYN packets and throwing "Cannot assign requested address" on outbound calls. What Linux kernel parameters do you inspect and tune?',
    answer: 'Check netstat -s / nstat for listen queue overflows (ListenOverflows, ListenDrops) and ss -s for socket state counts. Raise net.core.somaxconn and net.ipv4.tcp_max_syn_backlog alongside the app listen backlog and ulimit -n (nofile). For "Cannot assign requested address" (ephemeral port exhaustion in TIME_WAIT), enable HTTP keep-alive connection pooling upstream, expand net.ipv4.ip_local_port_range (e.g., 10240 65535), enable net.ipv4.tcp_tw_reuse=1, and increase nf_conntrack_max if conntrack is active.'
  },

  // =========================================================================
  // NETWORKING & SERVICE MESH (1 Yr -> 5+ Yrs, 2026 Trends)
  // =========================================================================
  {
    id: 'q2026-net-1',
    topicSlug: 'networking',
    experienceYears: 1,
    difficulty: 'Beginner',
    is2026Trend: true,
    kind: 'troubleshooting',
    focusArea: 'DNS, TLS & HTTP Diagnostics',
    question: 'Users report an HTTPS endpoint is down. Walk through your exact command-line triage from DNS resolution to TLS handshake to HTTP status.',
    answer: 'Start at Layer 3/DNS with dig +short api.example.com to verify DNS resolution and TTLs. Check TCP reachability with nc -zv api.example.com 443. Inspect the TLS certificate chain, expiry, and SNI using openssl s_client -connect api.example.com:443 -servername api.example.com. Finally run curl -svo /dev/null -w "dns:%{time_namelookup} tcp:%{time_connect} tls:%{time_appconnect} ttfb:%{time_starttransfer} code:%{http_code}\\n" https://api.example.com to pinpoint which stage is slow or failing.'
  },
  {
    id: 'q2026-net-2',
    topicSlug: 'networking',
    experienceYears: 2,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'troubleshooting',
    focusArea: 'CoreDNS ndots:5 Storm',
    question: 'High-traffic Kubernetes pods making external API calls suddenly experience 5-second DNS timeouts and CoreDNS CPU spikes to 100%. Explain the ndots:5 problem and how you fix it.',
    answer: 'By default, Kubernetes injects ndots:5 in /etc/resolv.conf, so any hostname with fewer than 5 dots (like api.stripe.com) is queried sequentially against every cluster search domain first (svc.cluster.local, cluster.local, etc.)—multiplying DNS traffic by 4–8x for both A and AAAA records and saturating conntrack UDP entries. Deploy NodeLocal DNSCache on nodes, use trailing dots or custom dnsConfig with ndots:2 for external-heavy workloads, and verify CoreDNS autoscaling.'
  },
  {
    id: 'q2026-net-3',
    topicSlug: 'networking',
    experienceYears: 3,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Cilium eBPF & Kube-Proxy Replacement',
    question: 'Why are production Kubernetes clusters in 2026 moving to Cilium in kube-proxy-free mode instead of legacy iptables kube-proxy?',
    answer: 'iptables evaluates rules linearly O(N), so clusters with thousands of Services suffer CPU overhead, packet latency, and slow full-table reloads on churn. Cilium uses eBPF hash maps in the Linux kernel for O(1) service load balancing directly at the socket/TC layer, supports Direct Server Return (DSR), enforces L3/L4/L7 identity-based NetworkPolicies, and provides Hubble for real-time flow observability without injecting sidecars.'
  },
  {
    id: 'q2026-net-4',
    topicSlug: 'networking',
    experienceYears: 4,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Istio Ambient Mesh vs Sidecars',
    question: 'Compare Sidecar Service Mesh (traditional Istio/Linkerd) with Sidecarless Ambient Mesh (Istio Ambient / Cilium mTLS). What trade-offs matter in production?',
    answer: 'Traditional sidecars inject an Envoy proxy into every Pod, adding memory overhead per pod, startup/shutdown ordering races, and restart disruption during mesh upgrades. Istio Ambient splits L4 mTLS into a lightweight node-level ztunnel daemon and moves optional L7 routing/telemetry to shared per-namespace Waypoint proxies—cutting RAM overhead dramatically and allowing mesh upgrades without restarting app pods, at the trade-off of slightly shared L7 blast radius if waypoints are not scoped carefully.'
  },
  {
    id: 'q2026-net-5',
    topicSlug: 'networking',
    experienceYears: 5,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Zero-Trust Workload Identity (SPIFFE/SPIRE)',
    question: 'How do you enforce Zero-Trust service-to-service authentication across hybrid EKS clusters and bare-metal VMs without relying on static IP allowlists or long-lived API keys?',
    answer: 'Adopt SPIFFE/SPIRE to issue short-lived cryptographic workload identities (X.509 SVIDs or JWTs) attested against platform metadata (Kubernetes ServiceAccount + AWS instance identity documents). Workloads establish automatic mutual TLS (mTLS) where authorization policies verify the SPIFFE ID (spiffe://prod.corp/ns/payments/sa/checkout) rather than mutable pod IPs, rotating certificates automatically every hour with zero human secret handling.'
  },

  // =========================================================================
  // OBSERVABILITY & MONITORING (1 Yr -> 5+ Yrs, 2026 Trends)
  // =========================================================================
  {
    id: 'q2026-obs-1',
    topicSlug: 'monitoring',
    experienceYears: 1,
    difficulty: 'Beginner',
    is2026Trend: true,
    kind: 'scenario',
    focusArea: 'RED & USE Methods',
    question: 'What is the difference between the RED method and the USE method in monitoring, and when do you use each?',
    answer: 'Use the RED method (Rate, Errors, Duration/latency) for request-driven microservices and APIs because it measures what users actually experience. Use the USE method (Utilization, Saturation, Errors) for infrastructure resources like CPU, RAM, disks, and network queues to find hardware bottlenecks. Combine both on dashboards so you notice user-facing latency via RED and immediately isolate the underlying node saturation via USE.'
  },
  {
    id: 'q2026-obs-2',
    topicSlug: 'monitoring',
    experienceYears: 2,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'OpenTelemetry Collector Architecture',
    question: 'Why is OpenTelemetry (OTel) the industry standard in 2026, and why should apps send telemetry to an OTel Collector instead of directly to Datadog or Grafana Cloud?',
    answer: 'OpenTelemetry standardizes metrics, logs, and traces under one vendor-neutral SDK and OTLP protocol so you avoid vendor lock-in. Routing telemetry through an OTel Collector decouples apps from backend outages via buffering/retries, handles batching and PII redaction centrally, enriches Kubernetes pod metadata automatically, and lets you swap or dual-ship observability backends without touching a single line of application code.'
  },
  {
    id: 'q2026-obs-3',
    topicSlug: 'monitoring',
    experienceYears: 3,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'troubleshooting',
    focusArea: 'High-Cardinality Metric Explosion',
    question: 'Your Prometheus / Mimir storage bill tripled overnight and queries are timing out after a microservice deploy. You suspect high cardinality. How do you pinpoint and stop it?',
    answer: 'Inspect Prometheus TSDB status (/tsdb-status) or query topk(10, count by (__name__)({__name__!=""})) to find the exploding metric and offending label—almost always an unbounded value like user_id, request_id, or raw URL path with UUIDs placed in a Prometheus label. Drop the bad label immediately using metric_relabel_configs in Prometheus or an OTel transform processor as emergency mitigation, normalize HTTP route templates (e.g., /orders/:id), and enforce cardinality limits per tenant.'
  },
  {
    id: 'q2026-obs-4',
    topicSlug: 'monitoring',
    experienceYears: 4,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Multi-Window Multi-Burn-Rate SLO Alerts',
    question: 'Why are static threshold alerts like "error rate > 1% for 5 minutes" considered noisy, and how do multi-window multi-burn-rate SLO alerts improve on-call quality?',
    answer: 'Static alerts either page on brief harmless blips or miss slow-burning outages that quietly drain your monthly error budget. Multi-window multi-burn-rate alerts tie paging directly to your SLO (e.g., 99.9% over 30 days): page immediately only if both a short window (5m) and longer window (1h) show a 14.4x burn rate (which would consume 2% of monthly budget in 1 hour), while sending low-priority tickets for slow 3x burns over 6h/30m—dramatically cutting alert fatigue while protecting SLOs.'
  },
  {
    id: 'q2026-obs-5',
    topicSlug: 'monitoring',
    experienceYears: 5,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Tail-Based Sampling & Continuous Profiling',
    question: 'Your distributed tracing bill is unsustainable at 100% sampling, but 1% head-based sampling misses rare p99 errors. How do you architect cost-effective observability across 200 microservices?',
    answer: 'Deploy a two-tier OpenTelemetry Collector gateway using a loadbalancing exporter keyed by traceID so all spans of a trace land on the same gateway Collector instance. Apply tail-based sampling policies to retain 100% of error traces and traces exceeding p99 latency thresholds while sampling only 1–2% of healthy fast traces. Complement traces with Grafana LGTM+P (Loki structured logs with trace_id correlation + Pyroscope continuous eBPF profiling) so engineers jump directly from a slow span to exact offending CPU lines.'
  },

  // =========================================================================
  // INCIDENT RESPONSE & SRE (1 Yr -> 5+ Yrs, 2026 Trends)
  // =========================================================================
  {
    id: 'q2026-inc-1',
    topicSlug: 'incident-response',
    experienceYears: 1,
    difficulty: 'Beginner',
    is2026Trend: true,
    kind: 'scenario',
    focusArea: 'First 10 Minutes of a Sev-1',
    question: 'You are on call for the first time and a Sev-1 alert fires for checkout failures. What are your priorities in the first 10 minutes?',
    answer: 'Prioritize mitigation over deep root-cause debugging: acknowledge the page, verify user impact on dashboards, and declare an incident channel with a clear Incident Commander and Communications lead. Check the three most likely triggers immediately—recent deploys, feature flag flips, and upstream dependency status. If a recent release correlates with the spike, roll back or disable the feature flag first to restore service, then preserve logs/metrics for root-cause analysis afterward.'
  },
  {
    id: 'q2026-inc-2',
    topicSlug: 'incident-response',
    experienceYears: 2,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'scenario',
    focusArea: 'Blameless Postmortems',
    question: 'A junior engineer accidentally deleted a staging database because a CLI command defaulted to the wrong context. How do you run a blameless postmortem so this never hits production?',
    answer: 'Focus the postmortem strictly on systemic gaps rather than blaming human error—if a single typo can wipe a database, the system is unsafe by design. Document the exact timeline, root contributing factors, and assign concrete, time-bound engineering action items: remove direct manual write access in favor of GitOps/Terraform, require interactive confirmation prompts on destructive scripts, enforce deletion protection on RDS, and test automated backups regularly.'
  },
  {
    id: 'q2026-inc-3',
    topicSlug: 'incident-response',
    experienceYears: 3,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'troubleshooting',
    focusArea: 'Retry Storms & Cascading Failures',
    question: 'A downstream database hiccup lasted only 20 seconds, yet the entire microservices fleet stayed down for 15 minutes afterward. Explain how a retry storm caused this and how you prevent it.',
    answer: 'When requests time out, multiple layers of microservices synchronously retrying immediately multiply traffic exponentially (3 retries across 3 hops equals 27x load), keeping the recovering database pinned at 100% CPU—a metastable failure. Prevent retry storms by setting bounded end-to-end deadlines, using exponential backoff with full jitter, enforcing per-client retry budgets (e.g., max 10% retry ratio in Envoy/Istio), and adding circuit breakers with graceful degradation.'
  },
  {
    id: 'q2026-inc-4',
    topicSlug: 'incident-response',
    experienceYears: 4,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Chaos Engineering & Game Days',
    question: 'Your team wants to start Chaos Engineering, but leadership fears breaking production. How do you introduce fault injection safely and prove business value?',
    answer: 'Start with a clear steady-state hypothesis measured by real SLIs, and begin in staging with tightly scoped blast radius (single pod kill, AZ blackhole, or injected 200ms dependency latency using LitmusChaos, Chaos Mesh, or AWS FIS). Always configure automated abort conditions tied to error-rate alarms so experiments halt immediately if SLIs degrade. Run structured Game Days with on-call engineers to validate runbooks, alert routing, and failover RTO before graduating low-risk experiments to production.'
  },
  {
    id: 'q2026-inc-5',
    topicSlug: 'incident-response',
    experienceYears: 5,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Error Budgets & Organizational Reliability',
    question: 'A product team burned 100% of their quarterly 99.9% SLO error budget due to buggy releases, but a VP insists on shipping a major marketing launch tomorrow. How do you handle this as a Staff SRE?',
    answer: 'An error budget policy only works when leadership has pre-agreed to it, not as a surprise veto. Bring objective data showing user impact and remaining reliability risk, then propose pragmatic risk-mitigated options rather than a rigid "no": ship behind a dark launch/canary flag to 1% of traffic with automated rollback, or explicitly document a VP-signed exception while allocating dedicated reliability sprints immediately after launch to fix the underlying release testing and observability gaps.'
  },

  // =========================================================================
  // NEW 2026 TOPIC 10: PLATFORM ENGINEERING & GITOPS (1 Yr -> 5+ Yrs)
  // =========================================================================
  {
    id: 'q2026-plat-1',
    topicSlug: 'platform-engineering',
    experienceYears: 1,
    difficulty: 'Beginner',
    is2026Trend: true,
    kind: 'scenario',
    focusArea: 'Push vs Pull GitOps',
    question: 'What is GitOps, and why is pull-based deployment (Argo CD / Flux) preferred over push-based kubectl apply from CI pipelines?',
    answer: 'GitOps uses Git as the single source of truth for declarative infrastructure and application state, with an in-cluster controller continuously reconciling live state to match Git. Unlike push-based CI (which requires giving CI admin cluster credentials and cannot detect manual kubectl drift after a pipeline finishes), pull-based Argo CD or Flux keeps credentials inside the cluster, continuously detects and self-heals configuration drift, and provides instant auditable git-revert rollbacks.'
  },
  {
    id: 'q2026-plat-2',
    topicSlug: 'platform-engineering',
    experienceYears: 1,
    difficulty: 'Beginner',
    is2026Trend: true,
    kind: 'scenario',
    focusArea: 'Helm vs Kustomize',
    question: 'When should a team use Helm versus Kustomize for managing Kubernetes manifests across dev, staging, and production?',
    answer: 'Use Helm when packaging reusable third-party charts or complex applications that need versioned releases, templating logic, and lifecycle hooks. Use Kustomize when managing your own internal microservice manifests cleanly via base + environment overlays (patches) without messy Go template syntax. In GitOps repos, a very common 2026 pattern is rendering upstream Helm charts cleanly inside Kustomize or Argo CD multi-source applications.'
  },
  {
    id: 'q2026-plat-3',
    topicSlug: 'platform-engineering',
    experienceYears: 2,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'scenario',
    focusArea: 'External Secrets Operator & cert-manager',
    question: 'A developer asks how their Kubernetes Deployment should securely get an RDS password and an automated TLS certificate in a GitOps workflow. Walk through the standard setup.',
    answer: 'Never commit base64 Kubernetes Secrets to Git. Store the RDS credential in AWS Secrets Manager or Vault, and deploy an ExternalSecret manifest managed by External Secrets Operator (ESO), which uses EKS Pod Identity to fetch and refresh the Kubernetes Secret automatically. For TLS, install cert-manager with a ClusterIssuer (Let\'s Encrypt ACME or private PKI) so Certificates are requested, mounted, and renewed automatically before expiry.'
  },
  {
    id: 'q2026-plat-4',
    topicSlug: 'platform-engineering',
    experienceYears: 2,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'troubleshooting',
    focusArea: 'Argo CD OutOfSync Loops',
    question: 'An Argo CD Application stays permanently OutOfSync even right after syncing, triggering noisy alerts. What are the most common causes and fixes?',
    answer: 'Usually another controller mutates fields that Git also declares—for example, an HPA or KEDA changing spec.replicas while Deployment YAML hardcodes replicas: 2, or a mutating webhook injecting default fields/annotations. Remove spec.replicas from the Git manifest when using HPA, or configure ignoreDifferences (and RespectIgnoreDifferences=true) in the Argo CD Application spec so Argo ignores controller-owned runtime fields.'
  },
  {
    id: 'q2026-plat-5',
    topicSlug: 'platform-engineering',
    experienceYears: 3,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Internal Developer Platform & Golden Paths',
    question: 'What is an Internal Developer Platform (IDP), and how does a "Golden Path" differ from locking developers into a rigid cage?',
    answer: 'An IDP is a self-service product built by a platform team that combines paved workflows (Backstage templates, CI/CD, GitOps, observability, security guardrails) so product engineers can ship a production-ready service in minutes without filing Jira tickets. A Golden Path is the well-supported, opinionated default that solves 85% of use cases effortlessly, while still providing documented escape hatches for specialized workloads—making the secure, compliant path the easiest path.'
  },
  {
    id: 'q2026-plat-6',
    topicSlug: 'platform-engineering',
    experienceYears: 3,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Argo CD ApplicationSets & Multi-Cluster',
    question: 'Managing 120 microservices across 6 clusters with individual Argo CD Application YAMLs has become unmaintainable. How do you scale GitOps cleanly?',
    answer: 'Replace manual Application manifests with Argo CD ApplicationSets using Git directory/file generators or Cluster generators paired with cluster labels (env=prod, region=us-east-1). Combine this with Progressive Syncs (rollingSync) so changes roll out to dev -> staging -> canary-prod -> remaining prod clusters automatically, and keep the repo structure clean using environment branches or explicit folder promotion rather than fragile branch merges.'
  },
  {
    id: 'q2026-plat-7',
    topicSlug: 'platform-engineering',
    experienceYears: 4,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Crossplane XRDs & Control Planes',
    question: 'Explain how Crossplane turns Kubernetes into a universal cloud control plane using Managed Resources, Compositions, and Composite Resource Definitions (XRDs).',
    answer: 'Crossplane providers expose low-level cloud primitives as Kubernetes Managed Resources (like an AWS RDSInstance, SecurityGroup, and KMS Key). Platform engineers author an XRD defining a simple developer-facing API schema (for example, AppDatabase with size: small|medium and ha: true) and a Composition that maps that schema into compliant underlying cloud resources. Developers commit one 15-line Claim in GitOps and Crossplane continuously provisions and drift-corrects the entire cloud stack.'
  },
  {
    id: 'q2026-plat-8',
    topicSlug: 'platform-engineering',
    experienceYears: 4,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'scenario',
    focusArea: 'Backstage Software Templates & Catalog Governance',
    question: 'Your company installed Backstage six months ago, but developers stopped using it because catalog data went stale and templates broke. How do you revive and govern an IDP?',
    answer: 'Treat the IDP as an internal product with developer interviews and ownership: auto-discover and validate catalog-info.yaml via CI checks instead of manual registration, keep software templates modular and tested in nightly CI pipelines, and focus first on the top 2 highest-friction pain points (like ephemeral PR preview environments or self-service DB provisioning) rather than dumping 30 unused plugins into Backstage.'
  },
  {
    id: 'q2026-plat-9',
    topicSlug: 'platform-engineering',
    experienceYears: 5,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Ephemeral Preview Environments at Scale',
    question: 'How would you architect on-demand ephemeral preview environments for every Pull Request across 40 microservices without exploding AWS/Kubernetes costs?',
    answer: 'Avoid spinning up a full copy of all 40 services per PR. Use a shared baseline staging cluster with request-level traffic routing (via Gateway API / Istio header routing or Mirrord/Signadot sandboxes) so a PR only deploys the 1 changed microservice and routes matching PR-header requests to it while sharing unchanged dependencies. For isolated full-stack previews, use Argo CD Pull Request generators with vCluster + Karpenter Spot nodes and automatic TTL teardown when the PR closes.'
  },
  {
    id: 'q2026-plat-10',
    topicSlug: 'platform-engineering',
    experienceYears: 5,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Platform ROI & Organizational Topology',
    question: 'Executives question why the company funds a 6-person Platform Engineering team instead of embedding DevOps engineers in every product squad. How do you justify and structure the platform org?',
    answer: 'Use Team Topologies framing: embedded DevOps engineers in silos reinvent CI/CD, Terraform modules, and K8s security inconsistently—creating duplicated toil and compliance gaps. A dedicated Platform team builds reusable self-service capabilities ("X-as-a-Service") with clear product metrics: onboarding time for a new service dropping from 2 weeks to 15 minutes, 90% golden-path adoption, faster DORA lead time, and consistent SOC2/ISO security controls by default.'
  },

  // =========================================================================
  // NEW 2026 TOPIC 11: DEVSECOPS & SUPPLY CHAIN (1 Yr -> 5+ Yrs)
  // =========================================================================
  {
    id: 'q2026-sec-1',
    topicSlug: 'devsecops',
    experienceYears: 1,
    difficulty: 'Beginner',
    is2026Trend: true,
    kind: 'scenario',
    focusArea: 'Secrets Scanning & Leak Response',
    question: 'A developer accidentally pushed an AWS secret key to a public or internal Git repository 5 minutes ago. What are your immediate steps and long-term guardrails?',
    answer: 'Step 1 is assume the secret is already compromised—immediately revoke and rotate the credential in AWS IAM, then audit CloudTrail for unauthorized usage. Scrubbing Git history with git filter-repo alone is never sufficient once pushed. Long-term, enable GitHub Push Protection and pre-commit hooks with Gitleaks or TruffleHog, and eliminate static keys altogether via OIDC federation and IAM roles.'
  },
  {
    id: 'q2026-sec-2',
    topicSlug: 'devsecops',
    experienceYears: 1,
    difficulty: 'Beginner',
    is2026Trend: true,
    kind: 'scenario',
    focusArea: 'SAST, SCA, DAST & Container Scanning',
    question: 'Explain the difference between SAST, SCA, DAST, and container image scanning, and where each belongs in a CI/CD pipeline.',
    answer: 'SAST (e.g., Semgrep, SonarQube) analyzes your own source code for vulnerabilities like SQL injection on every PR. SCA (e.g., Dependabot, Snyk, Trivy fs) checks third-party open-source dependencies and lockfiles for known CVEs. Container scanning (Trivy/Grype) inspects OS packages and app layers right after docker build. DAST (e.g., OWASP ZAP) tests a running staging app from the outside for runtime misconfigurations and auth flaws—run asynchronously or nightly so it does not stall PR velocity.'
  },
  {
    id: 'q2026-sec-3',
    topicSlug: 'devsecops',
    experienceYears: 2,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'scenario',
    focusArea: 'IaC Security & Policy as Code',
    question: 'How do you prevent engineers from accidentally deploying public S3 buckets, 0.0.0.0/0 SSH security groups, or unencrypted RDS instances via Terraform?',
    answer: 'Layer preventive controls in three places: run Checkov, Trivy config, or tfsec directly on Pull Requests so developers get immediate line-level feedback before merge; enforce OPA/Conftest policies against the generated terraform plan JSON in CI; and maintain AWS SCPs and Config/Security Hub guardrails in the cloud account itself as a backstop against manual console changes.'
  },
  {
    id: 'q2026-sec-4',
    topicSlug: 'devsecops',
    experienceYears: 2,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'scenario',
    focusArea: 'Kubernetes Pod Security & RBAC',
    question: 'A security audit flags that your Kubernetes pods run with default ServiceAccount tokens mounted and overly broad cluster-admin bindings. How do you harden cluster workloads?',
    answer: 'Enforce Kubernetes Pod Security Standards (Restricted profile) at the namespace level, set automountServiceAccountToken: false on pods that do not call the Kubernetes API, create dedicated least-privilege Roles/RoleBindings per namespace rather than ClusterRoleBindings, and audit RBAC permissions regularly using kubectl auth can-i --list or rbac-tool.'
  },
  {
    id: 'q2026-sec-5',
    topicSlug: 'devsecops',
    experienceYears: 3,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Kyverno & OPA Gatekeeper Admission Control',
    question: 'How do Kubernetes admission controllers like Kyverno or OPA Gatekeeper work, and what are 4 must-have policies for a production cluster?',
    answer: 'Admission controllers intercept API server create/update requests via Validating or Mutating Admission Webhooks before objects persist to etcd. Four essential production policies: (1) disallow privileged containers and root UIDs, (2) require container images to come only from approved internal registries with immutable digests (no :latest), (3) require CPU/memory requests and limits, and (4) verify Cosign image signatures before scheduling.'
  },
  {
    id: 'q2026-sec-6',
    topicSlug: 'devsecops',
    experienceYears: 3,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'HashiCorp Vault Dynamic Secrets',
    question: 'Why are HashiCorp Vault dynamic database secrets dramatically safer than static credentials stored in an encrypted secret store?',
    answer: 'With static secrets, all pods share one long-lived username and password that is painful to rotate and hard to attribute in audit logs. Vault dynamic secrets generate a unique, short-lived database user and password per pod lease (for example, 1-hour TTL), automatically renew while the pod is alive, and revoke the credential immediately when the lease expires or a suspected compromise occurs.'
  },
  {
    id: 'q2026-sec-7',
    topicSlug: 'devsecops',
    experienceYears: 4,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'SBOM, Cosign & Admission Verification',
    question: 'A zero-day library vulnerability like Log4Shell or XZ Utils drops on Friday afternoon. How does an SBOM + Cosign supply-chain pipeline let you answer "are we impacted?" in 2 minutes?',
    answer: 'During CI builds, generate an SPDX or CycloneDX SBOM using Syft, attach it as an OCI artifact alongside the image, and sign both the image digest and SBOM attestation with Sigstore Cosign keyless OIDC. Index SBOMs centrally (e.g., Dependency-Track or registry metadata). When a zero-day hits, query the SBOM inventory across all deployed production digests to list every affected service immediately, while Kyverno blocks any unsigned or unpatched artifact from entering production.'
  },
  {
    id: 'q2026-sec-8',
    topicSlug: 'devsecops',
    experienceYears: 4,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'troubleshooting',
    focusArea: 'Falco & Tetragon Runtime Security',
    question: 'An attacker exploits an application RCE bug inside a running container and tries to spawn /bin/sh, read /etc/shadow, or curl a crypto-miner. How do you detect and block this at runtime?',
    answer: 'Static image scanning cannot catch zero-day RCEs at runtime. Deploy an eBPF-based runtime security agent like Falco or Cilium Tetragon on every node to monitor kernel syscalls in real time. Alert (or actively kill the offending process with Tetragon TracingPolicy) on unexpected shell spawns inside distroless/app containers, sensitive file reads, unexpected outbound C2 connections, or privilege escalation—and route high-confidence alerts via Falcosidekick to PagerDuty and SIEM.'
  },
  {
    id: 'q2026-sec-9',
    topicSlug: 'devsecops',
    experienceYears: 5,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Zero-Friction DevSecOps Governance',
    question: 'How do you design a DevSecOps program for 300 engineers that passes SOC2/PCI audits without turning security into a bottleneck that slows deployments?',
    answer: 'Embed security invisibly into the Golden Path: provide hardened, auto-rebuilt base images and Terraform modules that are compliant by default; automate evidence collection directly from GitOps commits, OIDC CI provenance, and admission audit logs instead of manual screenshots; gate builds strictly on high-signal exploitable issues (Critical/High fixable CVEs, leaked secrets) while tracking lower-severity debt with SLA dashboards; and run blameless security office hours.'
  },

  // =========================================================================
  // NEW 2026 TOPIC 12: AI INFRA, MLOPS & FINOPS (1 Yr -> 5+ Yrs)
  // =========================================================================
  {
    id: 'q2026-ai-1',
    topicSlug: 'ai-infra-finops',
    experienceYears: 1,
    difficulty: 'Beginner',
    is2026Trend: true,
    kind: 'scenario',
    focusArea: 'FinOps Tagging & Quick Wins',
    question: 'Your manager asks you to find quick, low-risk AWS cloud cost savings this week without touching production architecture. Where do you look first?',
    answer: 'Run an immediate hygiene sweep for zero-risk waste: delete unattached EBS volumes and obsolete snapshots, release unused Elastic IPs, migrate gp2 volumes to cheaper/faster gp3, add S3 Intelligent-Tiering or lifecycle expiration policies on old logs/artifacts, schedule non-production dev/staging EC2/EKS clusters to scale down overnight and on weekends, and enforce mandatory Cost Allocation Tags (team, service, env) via Terraform.'
  },
  {
    id: 'q2026-ai-2',
    topicSlug: 'ai-infra-finops',
    experienceYears: 2,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'scenario',
    focusArea: 'Kubernetes Cost Allocation & Right-Sizing',
    question: 'In a shared multi-tenant EKS cluster, finance asks which product team is driving 70% of the compute bill, and why cluster CPU utilization is only 18%. How do you investigate and fix it?',
    answer: 'Deploy OpenCost or Kubecost integrated with cloud billing CUR data to attribute pod CPU, memory, PV, and idle/unallocated overhead by namespace and team label. Low 18% actual utilization almost always means teams dramatically over-requested CPU/RAM in Deployments (allocating nodes based on requests, not usage). Use Vertical Pod Autoscaler (VPA) in recommendation mode (or Goldilocks) to right-size requests, and let Karpenter consolidation pack pods onto fewer, cheaper nodes.'
  },
  {
    id: 'q2026-ai-3',
    topicSlug: 'ai-infra-finops',
    experienceYears: 3,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Running GPU Workloads on Kubernetes',
    question: 'Your team is deploying its first self-hosted LLM/embedding service on Kubernetes with NVIDIA GPUs. What Kubernetes components and scheduling rules do you need?',
    answer: 'Install the NVIDIA GPU Operator (managing drivers, container toolkit, device plugin, and DCGM exporter for Prometheus GPU metrics). Isolate expensive GPU nodes using dedicated taints (nvidia.com/gpu=true:NoSchedule) and matching Pod tolerations + nodeAffinity so regular CPU pods never land on GPU nodes. Pre-cache large model weights on local NVMe/FSx or fast PVC snapshots so pod cold starts take seconds instead of downloading 40 GB from Hugging Face on every scale-out.'
  },
  {
    id: 'q2026-ai-4',
    topicSlug: 'ai-infra-finops',
    experienceYears: 3,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'scenario',
    focusArea: 'AIOps & Safe LLM Automation',
    question: 'Leadership wants to plug an LLM agent into PagerDuty and Kubernetes to automatically fix production incidents. What guardrails would you insist on before deploying AIOps?',
    answer: 'Never give an autonomous AI agent unbounded write/delete access to production clusters. Start in read-only Copilot mode: let the agent gather correlated logs, recent Git commits, Prometheus anomalies, and past postmortems to post a ranked triage summary in Slack within 60 seconds. If enabling remediation actions later, restrict it strictly to idempotent, pre-approved runbooks (like pod restart or HPA floor bump) gated by human approval, full audit logging, and strict RBAC.'
  },
  {
    id: 'q2026-ai-5',
    topicSlug: 'ai-infra-finops',
    experienceYears: 4,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'GPU Sharing (MIG, Time-Slicing & DRA)',
    question: 'An A100/H100 GPU node costs thousands per month, but small inference models only use 15% of a GPU each. How do you safely share GPUs across pods in Kubernetes?',
    answer: 'Compare three options by isolation requirement: (1) NVIDIA MIG (Multi-Instance GPU) physically partitions an A100/H100 into hardware-isolated slices with dedicated VRAM and fault isolation—best for production multi-tenant inference. (2) GPU Time-Slicing shares one GPU logically across pods with no memory isolation—great for dev/notebook clusters where cost matters more than noisy-neighbor isolation. (3) Kubernetes Dynamic Resource Allocation (DRA) enables rich structured GPU scheduling (model type, VRAM, NVLink topology) beyond simple integer nvidia.com/gpu counts.'
  },
  {
    id: 'q2026-ai-6',
    topicSlug: 'ai-infra-finops',
    experienceYears: 4,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'troubleshooting',
    focusArea: 'LLM Inference Autoscaling & Gateway Routing',
    question: 'Self-hosted vLLM pods suffer huge Time-To-First-Token (TTFT) latency spikes during bursts, and standard round-robin load balancing makes one pod OOM while another is idle. How do you fix this?',
    answer: 'Standard round-robin ignores variable prompt lengths and KV-cache prefix locality. Put an LLM-aware inference router (such as Kubernetes Gateway API Inference Extension or vLLM router) in front of pods to route requests based on live KV-cache utilization, active queue depth, and prefix-cache affinity. Scale replicas via KEDA on vllm:num_requests_waiting and vllm:gpu_cache_usage_perc rather than CPU, and keep a warm pool or fast model-streaming storage to cut cold-start latency.'
  },
  {
    id: 'q2026-ai-7',
    topicSlug: 'ai-infra-finops',
    experienceYears: 5,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'FinOps Unit Economics & Architectural Cost Governance',
    question: 'As a Principal DevOps/FinOps engineer, how do you build sustainable FinOps governance across 15 product teams instead of one-off panicked cost-cutting quarters?',
    answer: 'Shift from raw cloud bill shaming to unit economics—measure and publish cost per 1M API requests, per active tenant, or per 1M LLM tokens alongside reliability SLOs. Embed shift-left cost visibility with Infracost PR comments on Terraform changes, automate 70%+ of savings at the platform layer (Karpenter consolidation, Graviton defaults, Commitment/Savings Plan portfolio coverage, S3 lifecycle rules), and establish real-time anomaly alerts so runaway loops or misconfigured NAT/GPU pools are caught within hours, not at month-end.'
  },
  {
    id: 'q2026-ai-8',
    topicSlug: 'ai-infra-finops',
    experienceYears: 5,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'troubleshooting',
    focusArea: 'GPU Cluster Reliability & XID Failures',
    question: 'A distributed GPU training or high-throughput inference cluster experiences silent job hangs and sudden node failures. How do you automate GPU hardware health checks in Kubernetes?',
    answer: 'GPUs fail far more frequently than CPU nodes via ECC double-bit memory errors, NVLink degradation, or NVIDIA XID kernel errors. Run Node Problem Detector paired with NVIDIA DCGM active/passive health checks to watch XID error codes and thermal/memory faults. Automatically taint and cordon unhealthy GPU nodes, trigger graceful checkpointing/draining for running pods, and integrate with cloud node auto-repair (e.g., AWS EKS Node Health Monitoring / Karpenter replacement) so defective hardware is swapped without manual on-call intervention.'
  },
  // =========================================================================
  // EXPANDED 2026 AI INFRA, MLOPS & FINOPS BANK (+26 Q&As -> 34 total)
  // =========================================================================
  {
    id: 'q2026-ai-9',
    topicSlug: 'ai-infra-finops',
    experienceYears: 3,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'vLLM & PagedAttention',
    question: 'Why did vLLM replace naive Hugging Face Transformers serving for production LLM inference, and how does PagedAttention cut VRAM waste?',
    answer: 'Naive serving pre-allocates contiguous KV-cache memory for each request at its maximum sequence length, wasting 60%–80% of GPU VRAM to internal fragmentation. vLLM introduces PagedAttention, which breaks the KV cache into fixed-size non-contiguous blocks mapped via a virtual block table—just like OS virtual memory paging. Paired with continuous iteration-level batching, it lets you serve 2x–4x higher concurrent throughput on the same GPU fleet without OOM crashes.'
  },
  {
    id: 'q2026-ai-10',
    topicSlug: 'ai-infra-finops',
    experienceYears: 4,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'SGLang & RadixAttention',
    question: 'When would you choose SGLang over vLLM in a multi-turn chat, RAG, or agentic workflow?',
    answer: 'SGLang excels when requests share long common prefixes—such as system prompts, few-shot examples, tool schemas, or multi-turn agent histories. Its RadixAttention stores KV-cache blocks in a radix tree across requests so repeated prefixes hit GPU memory directly instead of recomputing prefill tokens, cutting TTFT dramatically. It also provides faster constrained JSON/regex decoding via compressed finite-state machines. Run head-to-head benchmarks on your real prompt-prefix ratio and output-length distribution before standardizing.'
  },
  {
    id: 'q2026-ai-11',
    topicSlug: 'ai-infra-finops',
    experienceYears: 4,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Kueue Gang Scheduling',
    question: 'Standard kube-scheduler causes deadlocks when running multi-node GPU training jobs on a shared cluster. How does Kueue fix this?',
    answer: 'If a 4-node distributed PyTorch job needs 32 GPUs simultaneously, kube-scheduler can place 2 pods and leave the other 2 pending while another job grabs the remaining GPUs—starving both jobs indefinitely. Kueue adds job-level queueing with all-or-nothing gang scheduling, fair-share ClusterQueues, borrowing/lending quotas across teams, and preemption policies. A job waits in the queue until the full quota is reserved, then admits all pods atomically so expensive GPUs never sit idle waiting on peers.'
  },
  {
    id: 'q2026-ai-12',
    topicSlug: 'ai-infra-finops',
    experienceYears: 4,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Kubernetes DRA',
    question: 'What limitations of Kubernetes Device Plugins does Dynamic Resource Allocation (DRA) solve for GPU and accelerator scheduling?',
    answer: 'Legacy Device Plugins only expose opaque integer counts like `nvidia.com/gpu: 2`, so the scheduler cannot express VRAM minimums, GPU interconnect topology (NVLink vs PCIe), driver versions, or sharing parameters. DRA uses ResourceClaims, ResourceClaimTemplates, and CEL-based DeviceClasses so workloads declaratively request exact accelerator capabilities and share devices safely across containers. The kube-scheduler validates structured hardware topology before binding pods, preventing suboptimal cross-NUMA placements.'
  },
  {
    id: 'q2026-ai-13',
    topicSlug: 'ai-infra-finops',
    experienceYears: 4,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'troubleshooting',
    focusArea: 'KV-Cache Bottlenecks',
    question: 'Your vLLM service shows high `gpu_cache_usage_perc` and sudden latency spikes during long-context requests even with low tokens/sec. What is happening and how do you fix it?',
    answer: 'Long prompts fill the KV cache faster than requests finish, forcing vLLM to preempt and swap/recompute active requests—causing sharp tail-latency spikes. Check `vllm:num_preemptions_total` and prompt-length p99 distributions. Fix it by capping `max_model_len`, enabling FP8 KV-cache quantization to halve VRAM footprint, routing long-context requests to a dedicated pool, or adding disaggregated prefill/decode workers with prefix-cache-aware routing.'
  },
  {
    id: 'q2026-ai-14',
    topicSlug: 'ai-infra-finops',
    experienceYears: 5,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Disaggregated Prefill & Decode',
    question: 'Why do high-scale LLM platforms split prefill and decode onto separate GPU pools?',
    answer: 'Prefill (processing the input prompt) is compute-bound, whereas decode (generating output tokens autoregressively) is memory-bandwidth-bound. Colocating both lets a huge prefill burst stall inter-token latency (ITL) for every streaming user sharing that GPU. Disaggregating them lets you size prefill workers for peak FLOPs and decode workers for peak HBM bandwidth, transferring the KV cache over high-speed RDMA/InfiniBand or NVLink while hitting strict TTFT and ITL SLOs independently.'
  },
  {
    id: 'q2026-ai-15',
    topicSlug: 'ai-infra-finops',
    experienceYears: 4,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Gateway API Inference Extension',
    question: 'How does the Kubernetes Gateway API Inference Extension improve LLM serving compared to a regular Envoy HTTPRoute?',
    answer: 'A standard HTTPRoute sees only HTTP path, headers, and active connections, so it cannot tell whether a GPU pod has a warm prefix cache or an overflowing KV cache. The Inference Extension adds InferencePool, InferenceModel, and an Endpoint Picker (EPP) sidecar that reads live vLLM/SGLang metrics—queue depth, KV-cache usage, loaded LoRA adapter, and prompt prefix affinity—plus request criticality tiers so interactive chat preempts batch summarization.'
  },
  {
    id: 'q2026-ai-16',
    topicSlug: 'ai-infra-finops',
    experienceYears: 3,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'FOCUS Billing & OpenCost AI',
    question: 'Finance runs AWS, GCP, and external LLM token APIs and wants one unified AI spend dashboard. How do you model it with OpenCost and FOCUS?',
    answer: 'Adopt the FinOps Open Cost and Usage Specification (FOCUS) to normalize heterogeneous cloud bills (AWS CUR, GCP BigQuery export, Azure Cost Management) into a single schema with consistent billing columns. Pair it with OpenCost for in-cluster Kubernetes GPU/CPU/PV allocation tagged by tenant, model, and environment, and ingest third-party LLM gateway logs (input/output token counts) so executives see unified cost per feature and cost per 1,000 successful tasks.'
  },
  {
    id: 'q2026-ai-17',
    topicSlug: 'ai-infra-finops',
    experienceYears: 4,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'MCP & Agent Sandboxing',
    question: 'Your platform runs AI coding and tool-use agents powered by MCP servers that execute shell commands or Python code. How do you sandbox them in Kubernetes?',
    answer: 'Never execute untrusted agent-generated code inside standard shared-kernel runc containers. Run agent tool sandboxes inside microVM or userspace-kernel runtimes such as Kata Containers, Firecracker, or gVisor via Kubernetes RuntimeClass. Pair isolation with default-deny NetworkPolicies (allowing egress only to an explicit allowlist proxy), read-only root filesystems, ephemeral tmpfs with strict size/CPU/PID cgroup limits, short-lived scoped tokens instead of ambient node IAM roles, and automatic pod teardown after each session.'
  },
  {
    id: 'q2026-ai-18',
    topicSlug: 'ai-infra-finops',
    experienceYears: 3,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'AI Gateway & Token Rate Limiting',
    question: 'One runaway client loop burns $12,000 in LLM API credits overnight. How do you prevent this at the platform layer?',
    answer: 'Place a centralized AI Gateway (such as LiteLLM, Envoy AI Gateway, or Kong AI Gateway) in front of every internal and external model call. Enforce per-tenant token-per-minute (TPM) and daily dollar-budget rate limits using Redis counters, hard circuit breakers, and semantic response caching. Require every caller to authenticate with a virtual key tied to a cost center, and trigger real-time burn-rate alerts when spend crosses 2x the hourly baseline.'
  },
  {
    id: 'q2026-ai-19',
    topicSlug: 'ai-infra-finops',
    experienceYears: 3,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Model Weight Cold Starts',
    question: 'Autoscaling a 70B LLM pod takes 11 minutes because it downloads 140 GB of weights from object storage. How do you cut startup to under 60 seconds?',
    answer: 'Eliminate WAN downloads on the hot scale-out path by caching model weights on node-local NVMe SSDs, high-throughput parallel filesystems (AWS FSx for Lustre / GCP Hyperdisk), or OCI image streaming via SOCI/Stargz and Run:ai Model Streamer. Keep weights in Safetensors format for zero-copy mmap loading, pre-warm a small standby buffer during peak windows, and use Karpenter instance selection pinned to NVMe-backed GPU families.'
  },
  {
    id: 'q2026-ai-20',
    topicSlug: 'ai-infra-finops',
    experienceYears: 4,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Quantization & Quality Trade-offs',
    question: 'A team wants to cut GPU bills in half by quantizing their 70B FP16 model to FP8 or INT4 AWQ. What deployment and validation steps do you require?',
    answer: 'Quantization halves VRAM (often letting a 70B model fit on fewer or cheaper GPUs) and boosts decode throughput, but can subtly degrade reasoning, tool-calling accuracy, or JSON adherence. Gate promotion in CI/CD by running automated golden-set evals measuring task accuracy, hallucination rate, and schema compliance alongside latency/throughput benchmarks (TTFT, TPOT, tokens/sec). Roll out via shadow traffic or 5% canary through your AI Gateway before decommissioning FP16 capacity.'
  },
  {
    id: 'q2026-ai-21',
    topicSlug: 'ai-infra-finops',
    experienceYears: 3,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Multi-LoRA Serving',
    question: 'You have 40 fine-tuned customer LoRA adapters built on the same base model. How do you avoid deploying 40 separate GPU replicas?',
    answer: 'Run a single pool of base-model workers with dynamic multi-LoRA serving (supported natively in vLLM and SGLang via `--enable-lora`). Keep the shared base weights pinned in GPU VRAM, cache hot LoRA adapters in VRAM/CPU RAM with LRU eviction, and use adapter-aware routing at the Gateway API Inference Extension so requests for the same adapter land on a pod that already has it loaded.'
  },
  {
    id: 'q2026-ai-22',
    topicSlug: 'ai-infra-finops',
    experienceYears: 3,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'OpenTelemetry GenAI Observability',
    question: 'What telemetry signals should you emit to debug latency, cost, and quality regressions in production LLM pipelines?',
    answer: 'Adopt OpenTelemetry GenAI semantic conventions so spans across RAG retrieval, prompt rendering, tool calls, and model invocations correlate end-to-end. Capture model name, prompt/completion token counts, TTFT, inter-token latency, cache hit status, finish reason, and tool error codes—while scrubbing or redacting raw PII prompts before export. Aggregate SLO dashboards on p95 TTFT, error/timeout rate, token cost per tenant, and fallback-model trigger rate.'
  },
  {
    id: 'q2026-ai-23',
    topicSlug: 'ai-infra-finops',
    experienceYears: 2,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Spot GPUs & Checkpointing',
    question: 'How do you safely run LLM fine-tuning or batch inference on Spot GPU instances to save 60%–70% without losing days of work?',
    answer: 'Treat Spot preemption as guaranteed: listen for cloud termination notices (e.g., EC2 IMDSv2 2-minute warning via AWS Node Termination Handler) and flush model optimizer states asynchronously to fast durable object storage (S3/GCS). Use small checkpoint intervals with PyTorch Distributed Checkpoint (DCP) or Ray Train, configure multi-AZ / multi-instance-family fallback pools in Karpenter, and keep low-latency interactive serving on Reserved/On-Demand capacity.'
  },
  {
    id: 'q2026-ai-24',
    topicSlug: 'ai-infra-finops',
    experienceYears: 4,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Speculative Decoding',
    question: 'Explain how speculative decoding accelerates LLM decode latency without changing the output distribution.',
    answer: 'Autoregressive decode generates one token per GPU forward pass, leaving Tensor Cores underutilized. Speculative decoding pairs a large target model with a tiny draft model (or Eagle/MTP heads) that quickly proposes K candidate tokens; the target model verifies all K tokens in a single parallel forward pass and accepts the matching prefix. Mathematically it preserves exact target-model output probabilities, yielding 1.5x–3x lower inter-token latency on predictable outputs like code or JSON.'
  },
  {
    id: 'q2026-ai-25',
    topicSlug: 'ai-infra-finops',
    experienceYears: 5,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'GPU Interconnects & RDMA/EFA',
    question: 'Why does distributed LLM training stall on standard TCP VPC networking, and what networking primitives fix it?',
    answer: 'All-reduce gradient synchronization across dozens of GPUs saturates standard kernel-space TCP stacks with CPU overhead, tail latency, and jitter. Production training uses GPUDirect RDMA over InfiniBand, RoCEv2, or AWS EFA so GPU HBM reads/writes directly across nodes bypassing the host CPU and OS kernel. Pair it with topology-aware Kubernetes scheduling (keeping tightly coupled pods inside the same spine/leaf fabric block) and NCCL timeout/tuning flags to detect slow straggler links quickly.'
  },
  {
    id: 'q2026-ai-26',
    topicSlug: 'ai-infra-finops',
    experienceYears: 3,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Model Supply Chain Security',
    question: 'An ML engineer pulls a `.pkl` model file directly from a public hub into a production pod. What supply-chain risks does that introduce, and how do you secure it?',
    answer: 'Python pickle deserialization can execute arbitrary remote code the instant the model loads. Ban `.pkl`/`.pt` pickle weights in production and require safe tensor formats (`safetensors`). Mirror approved models through an internal artifact registry with license/malware scanning, sign model artifacts and manifests with Sigstore Cosign, enforce immutable SHA digests via Kyverno admission policies, and block direct egress from production GPU pods to public model hubs.'
  },
  {
    id: 'q2026-ai-27',
    topicSlug: 'ai-infra-finops',
    experienceYears: 4,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Prompt Injection & AI Guardrails',
    question: 'Where should you enforce prompt-injection filtering, PII redaction, and egress DLP for enterprise LLM applications?',
    answer: 'Enforce defense-in-depth at the AI Gateway rather than relying solely on system-prompt wording. Run fast streaming guardrails before upstream inference to redact secrets/PII, block known jailbreak patterns, and verify tenant ACLs on retrieved RAG chunks BEFORE injecting context into the prompt (document-level authorization). On tool execution, enforce least-privilege RBAC and human-in-the-loop confirmation for destructive mutations so even a successful prompt injection cannot exfiltrate data or drop resources.'
  },
  {
    id: 'q2026-ai-28',
    topicSlug: 'ai-infra-finops',
    experienceYears: 5,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Build vs Buy LLM Inference',
    question: 'As a Staff Platform Engineer, how do you decide between managed token APIs (Bedrock/Vertex/OpenAI) and self-hosted vLLM on Kubernetes GPUs?',
    answer: 'Model total cost of ownership including GPU idle headroom, reserved capacity commitments, engineering on-call overhead, and compliance requirements. Managed APIs almost always win under moderate, spiky traffic or when frontier model quality matters most. Self-hosting breaks even when sustained utilization stays high (>50%–60% 24x7), when data residency/air-gapped compliance forbids external APIs, when custom LoRA/quantized models deliver better latency/cost per token, or when you can arbitrage committed GPU blocks.'
  },
  {
    id: 'q2026-ai-29',
    topicSlug: 'ai-infra-finops',
    experienceYears: 2,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'scenario',
    focusArea: 'RAG Vector DB Operations',
    question: 'Your RAG pipeline retrieves stale or deleted documents and p99 vector search latency jumped 5x after ingesting 10M embeddings. How do you fix it?',
    answer: 'Run an incremental CDC/sync ingestion job keyed by document checksum and tenant ID so deletions and ACL updates propagate idempotently instead of leaving orphan vectors. For latency, inspect HNSW index memory fit (if vectors spill out of RAM onto disk, p99 collapses), tune `ef_search`/`M` recall-latency trade-offs, pre-filter by metadata/tenant partition instead of scanning the full index, and track recall@k alongside query latency.'
  },
  {
    id: 'q2026-ai-30',
    topicSlug: 'ai-infra-finops',
    experienceYears: 3,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'scenario',
    focusArea: 'AI Gateway Fallbacks & Resilience',
    question: 'Your primary LLM API provider hits a regional 429 rate-limit outage during peak hours. How do you keep user-facing AI features online gracefully?',
    answer: 'Configure automated multi-region and multi-provider fallback routing inside your AI Gateway with exponential backoff, jitter, and per-region circuit breakers. Map each workload tier to an approved fallback model (e.g., primary region -> secondary region -> backup provider or smaller self-hosted model), test failover quarterly via chaos drills, and degrade non-critical features (like background summaries) first so interactive user traffic retains quota.'
  },
  {
    id: 'q2026-ai-31',
    topicSlug: 'ai-infra-finops',
    experienceYears: 4,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Semantic Caching Trade-offs',
    question: 'When does semantic caching reduce LLM spend significantly, and when can it create severe correctness or security bugs?',
    answer: 'Semantic caching embeds incoming queries and returns cached answers when cosine similarity exceeds a high threshold—great for repetitive FAQ/docs bots or public search queries. It breaks dangerously on personalized, time-sensitive, or tenant-scoped prompts where two nearly identical strings mean different things (e.g., "show Q1 revenue" vs "show Q2 revenue" or cross-tenant data leaks). Always partition cache keys by tenant ID + ACL scope + prompt version, and prefer exact prefix caching for multi-tenant apps.'
  },
  {
    id: 'q2026-ai-32',
    topicSlug: 'ai-infra-finops',
    experienceYears: 5,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Multi-Region GPU Capacity Planning',
    question: 'GPU instances like H100/B200 regularly hit cloud stockouts during traffic spikes. How do you design resilient GPU capacity across regions and providers?',
    answer: 'Never tie mission-critical inference to a single AZ, instance family, or on-demand pool. Combine Capacity Reservations / Savings Plans for baseline steady load with multi-family fallback lists (e.g., L40S, A100, H100 with matching quantized containers validated in CI), maintain pre-staged model artifacts in secondary regions, and run capacity-block scheduling or multi-cloud burst pools behind your AI Gateway with latency-aware global routing.'
  },
  {
    id: 'q2026-ai-33',
    topicSlug: 'ai-infra-finops',
    experienceYears: 2,
    difficulty: 'Beginner',
    is2026Trend: true,
    kind: 'scenario',
    focusArea: 'Non-Production Cost Hygiene',
    question: 'Dev, staging, and preview GPU/EKS environments run 24x7 even though engineers only work 50 hours a week. How do you automate ~65% savings safely?',
    answer: 'Tag non-prod clusters and namespaces with owner and schedule labels, then run automated off-hours scale-to-zero using Karpenter consolidation, Kube-downscaler, or EventBridge/CronJobs that pause dev databases and scale node groups to zero nights and weekends. Pair with ephemeral PR preview environments that carry a hard TTL (e.g., auto-delete 24h after inactivity or immediately on PR close) and expose a self-service Slack/Backstage button to wake an environment on demand.'
  },
  {
    id: 'q2026-ai-34',
    topicSlug: 'ai-infra-finops',
    experienceYears: 5,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Agentic CI/CD & Safe Guardrails',
    question: 'Engineering teams want to deploy AI agents that open Terraform PRs, modify Helm values, and triage alerts automatically. What guardrails govern agentic DevOps?',
    answer: 'Treat AI agents like untrusted junior contributors with stricter identity boundaries: give them dedicated short-lived GitHub App/OIDC tokens that can only open draft PRs, never merge directly to `main` or hold cloud apply permissions. Require deterministic policy gates (OPA/Kyverno, Terraform plan review, Infracost diff, SAST) plus mandatory human code-owner approval for production changes, and log full prompt/tool-call transcripts for security auditing and rollback.'
  },
  // =========================================================================
  // EXPANDED SENIOR / STAFF (5+ YRS) ARCHITECTURE & SRE BANK (+24 Q&As)
  // =========================================================================
  {
    id: 'q2026-sr-1',
    topicSlug: 'kubernetes',
    experienceYears: 5,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'etcd Compaction & Scale Ceilings',
    question: 'A 1,200-node Kubernetes cluster suffers slow API writes, leader elections, and `etcdserver: mvcc: database space exceeded`. How do you recover and prevent recurrence?',
    answer: 'Immediately compact to the latest revision, defragment members ONE at a time (starting with followers, then transferring leadership and defragging the old leader) to reclaim disk space without losing quorum, and run `etcdctl alarm disarm`. Long term, raise `--quota-backend-bytes` only cautiously (default 2 GB, max ~8 GB), isolate etcd onto dedicated low-latency NVMe disks (<10ms fsync p99), aggressively prune bloated CRDs/Events/Helm release Secrets, enable API Priority & Fairness, and shard tenants into smaller clusters before hitting 5,000-node/high-watch-fanout ceilings.'
  },
  {
    id: 'q2026-sr-2',
    topicSlug: 'kubernetes',
    experienceYears: 5,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'scenario',
    focusArea: 'Zero-Downtime Fleet K8s Upgrades',
    question: 'You must upgrade 40 production EKS/GKE clusters across 3 minor versions with strict 99.99% SLOs and teams running misconfigured PDBs. What is your fleet rollout playbook?',
    answer: 'Start with automated pre-flight checks in CI/admission using Pluto or Kubent to block deprecated API versions, and audit overly strict PodDisruptionBudgets (`minAvailable: 100%` or `maxUnavailable: 0`) that hang drains. Upgrade in rings: Sandbox -> Canary prod -> Regional waves -> Tier-0 prod, keeping a bake window between rings. Use blue/green node pools via Karpenter drift or managed surge upgrades with automated rollback hooks, and ensure kubelet/CNI/CoreDNS/add-on compatibility matrices are validated as a single versioned bundle in GitOps.'
  },
  {
    id: 'q2026-sr-3',
    topicSlug: 'kubernetes',
    experienceYears: 5,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Multi-Cluster vs Multi-Tenant',
    question: 'When should a Staff Platform team split workloads into multiple single-purpose clusters instead of scaling one giant multi-tenant cluster?',
    answer: 'One big cluster lowers control-plane overhead and simplifies networking, while many smaller clusters drastically shrink blast radius from bad RBAC, buggy admission webhooks, etcd overload, or CNI upgrades. Split clusters along hard fault-domain, compliance/PCI, regional latency, or environment boundaries (prod vs non-prod, GPU/AI vs stateless web). Manage fleet parity via GitOps Cluster API / Argo CD ApplicationSets and standardized Golden Add-on packs so 30 clusters require roughly the same toil as 3.'
  },
  {
    id: 'q2026-sr-4',
    topicSlug: 'kubernetes',
    experienceYears: 5,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'troubleshooting',
    focusArea: 'Control Plane Watch Storms',
    question: 'After deploying a new internal operator across 500 namespaces, kube-apiserver CPU hits 100% and `kubectl` times out for everyone. How do you stop the bleeding and fix the design?',
    answer: 'Use Kubernetes API Priority and Fairness (`FlowSchema` + `PriorityLevelConfiguration`) to throttle the runaway operator service account immediately while preserving bandwidth for kubelet heartbeats and SRE emergency access. Then inspect `apiserver_request_total` and `apiserver_watch_events_total` to find the culprit list/watch loop. Fix the operator to use shared Informer caches with field/label selectors, bookmark/resourceVersion resumption, exponential backoff with jitter, and paginated list calls instead of unindexed full-cluster polls.'
  },
  {
    id: 'q2026-sr-5',
    topicSlug: 'aws',
    experienceYears: 5,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Cell-Based Multi-Region Failover',
    question: 'How does cell-based architecture reduce blast radius compared to a traditional active-active multi-region deployment?',
    answer: 'A classic active-active deployment can still suffer a global poison pill—one bad config push, schema migration, or retry storm cascades across both regions simultaneously. Cell-based architecture partitions customers into isolated, fixed-size cells (each with its own compute, database shard, queue, and routing slice) behind a thin, rock-solid cell router. Deployments and config changes roll out cell-by-cell; a catastrophic bug damages at most 1%–5% of users, and automated cell evacuation shifts traffic without risking neighboring healthy cells.'
  },
  {
    id: 'q2026-sr-6',
    topicSlug: 'aws',
    experienceYears: 5,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Data-Plane vs Control-Plane Independence',
    question: 'During a major cloud regional event, the AWS control plane (EC2/ASG/RDS APIs) degrades while existing instances stay healthy. How do you design systems to survive?',
    answer: 'Follow the rule of static stability: never require a control-plane mutation (launching new nodes, calling IAM policy updates, or DNS record writes) on the failover path. Pre-provision multi-AZ/multi-region headroom so existing instances absorb single-AZ loss automatically, use Route 53 Application Recovery Controller (ARC) data-plane routing controls instead of control-plane DNS updates, and bake runtime dependencies locally so app pods boot without calling external SaaS control planes.'
  },
  {
    id: 'q2026-sr-7',
    topicSlug: 'aws',
    experienceYears: 5,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Multi-Account Landing Zone Scale',
    question: 'How do you structure AWS Organizations, SCPs, and IAM boundaries when scaling from 10 accounts to 250+ accounts across regulated business units?',
    answer: 'Use Control Tower / Account Factory for Terraform (AFT) with strict OU separation (Security, Infrastructure/Shared Services, Workloads/Prod, Workloads/Non-Prod, Sandbox, Suspended). Enforce preventive guardrails with Service Control Policies (block root usage, disabling CloudTrail, unapproved regions, public S3 ACLs) and VPC endpoint policies, delegate detective governance to AWS Config + Security Hub, and keep blast radius tight with one account per service-environment pair plus federated AWS IAM Identity Center SSO.'
  },
  {
    id: 'q2026-sr-8',
    topicSlug: 'platform-engineering',
    experienceYears: 5,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Org-Wide Golden Paths & Backstage',
    question: 'Half the engineering org bypassed your Backstage Internal Developer Platform and still maintains copy-pasted Terraform. How do you drive real adoption without mandates?',
    answer: 'Treat internal developers as customers and diagnose why the paved road has more friction than copy-pasting. Typically Golden Paths fail because they are either too rigid (blocking legitimate escape hatches) or outdated. Interview the top 3 dissenting teams, simplify the onboarding path to under 15 minutes from idea to canary URL, expose clean composable escape hatches via versioned templates, and embed visible perks (automatic SOC2 compliance, OTel dashboards, preview URLs, and on-call runbooks) so the paved road becomes the easiest path by default.'
  },
  {
    id: 'q2026-sr-9',
    topicSlug: 'platform-engineering',
    experienceYears: 5,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Platform-as-a-Product Governance',
    question: 'How do you decide what belongs inside the central Platform Team vs owned directly by stream-aligned product teams?',
    answer: 'Use the Team Topologies cognitive-load lens: centralize undifferentiated heavy lifting that carries high security/compliance blast radius or benefits from shared leverage (cluster lifecycle, identity/OIDC, observability ingestion, CI/CD runners, golden service templates). Keep domain-specific business routing, SLO tuning, database schema ownership, and application alert thresholds inside product teams—supported by self-service abstractions and clear ownership contracts so the platform team never becomes a ticket-queue bottleneck.'
  },
  {
    id: 'q2026-sr-10',
    topicSlug: 'platform-engineering',
    experienceYears: 5,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Crossplane vs Terraform at Org Scale',
    question: 'When migrating an enterprise from Terraform to Crossplane (or running both), where do you draw the architectural line?',
    answer: 'Keep Terraform/OpenTofu for foundational, infrequently mutated Day-0 infrastructure—VPCs, transit gateways, AWS Organizations, KMS root keys, and Kubernetes clusters themselves—where explicit plan/review/apply workflows shine. Use Crossplane for Day-1/Day-2 application-adjacent resources requested continuously by developers (RDS instances, SQS queues, S3 buckets, IAM roles) so Kubernetes continuously detects and heals drift via standard XRDs and RBAC without giving devs raw Terraform state access.'
  },
  {
    id: 'q2026-sr-11',
    topicSlug: 'incident-response',
    experienceYears: 5,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'scenario',
    focusArea: 'SEV-1 Incident Command Trade-offs',
    question: 'You are Incident Commander during a SEV-1 checkout outage: 50 engineers flood the Zoom, leadership demands an ETA every 5 minutes, and two senior engineers argue over rollback vs hotfix. How do you run the room?',
    answer: 'Restore order first: enforce strict IC roles (IC never touches the keyboard), assign a dedicated Communications Lead to post structured updates every 15 minutes on a status page/executive thread so leadership stays out of the debugging channel, and silence non-essential chat. Apply the mitigation-first bias: if the blast radius started after a deploy/flag change, execute the reversible rollback immediately instead of gambling on an untested forward hotfix; investigate root cause only after service SLOs recover.'
  },
  {
    id: 'q2026-sr-12',
    topicSlug: 'incident-response',
    experienceYears: 5,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Retry Storms & Metastable Failures',
    question: 'A brief 4-second database blip triggers a 45-minute total site outage long after the database recovered. Explain the metastable failure loop and how you break it.',
    answer: 'When latency rises, client timeouts fire and aggressive retries multiply incoming traffic 3x–10x while queued work saturates connection pools and GC—keeping the system stuck in a degraded state even after the original trigger vanishes (a metastable failure). Break the loop with retry budgets (cap retries at ~10% of requests), exponential backoff with jitter, adaptive concurrency limits, LIFO/load-shedding queues at the edge, and explicit kill switches to drop non-critical traffic immediately.'
  },
  {
    id: 'q2026-sr-13',
    topicSlug: 'incident-response',
    experienceYears: 5,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Blameless Postmortem Culture',
    question: 'After three similar SEV-1s in two months, executives ask to "hold someone accountable" and stop deploys permanently. How do you respond as Staff SRE?',
    answer: 'Reframe accountability from blaming individuals to fixing missing systemic guardrails—punishing honest mistakes makes engineers hide signals and slows future triage. Present objective incident data showing the shared contributing factor (e.g., lack of automated canary gates or missing load-shedding), propose time-boxed error-budget policy enforcement (freezing only risky feature deploys until the top 3 reliability actions ship), and track corrective items with owners, due dates, and measurable regression tests.'
  },
  {
    id: 'q2026-sr-14',
    topicSlug: 'terraform',
    experienceYears: 5,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'State Blast-Radius Decomposition',
    question: 'A single 4,000-resource Terraform state takes 18 minutes to plan and one typo locked out 30 engineers. How do you decompose it with zero downtime?',
    answer: 'Split state along blast-radius and change-cadence boundaries: bootstrap/IAM, networking, data stores, clusters, and per-service app stacks. Use declarative `moved` and `import` blocks (plus `removed { lifecycle { destroy = false } }` on the source root) to migrate live cloud resources between states without deleting or recreating production infrastructure. Orchestrate dependencies cleanly with remote outputs/SSM parameters and enforce per-folder PR plans via Atlantis, Spacelift, or GitHub Actions path filters.'
  },
  {
    id: 'q2026-sr-15',
    topicSlug: 'terraform',
    experienceYears: 5,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'OpenTofu State Encryption & Governance',
    question: 'An auditor flags that Terraform state files contain plaintext database passwords and KMS keys even though S3 encryption-at-rest is enabled. How do you fix this?',
    answer: 'S3 SSE encrypts disks against physical theft, not IAM principals who have `s3:GetObject` on the state bucket. First eliminate plaintext secrets from IaC wherever possible by referencing AWS Secrets Manager / Vault dynamically at runtime rather than generating them into state. Second, migrate to OpenTofu client-side state/plan encryption (AES-GCM keyed via KMS/PBKDF2) or locked-down dedicated state backends with strict least-privilege IAM, short-lived OIDC CI roles, and CloudTrail access alerts.'
  },
  {
    id: 'q2026-sr-16',
    topicSlug: 'ci-cd',
    experienceYears: 5,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Monorepo CI at Enterprise Scale',
    question: 'Your engineering org grew to 400 developers in a monorepo and CI queue times jumped to 55 minutes with 30% flaky failures. How do you architect sub-10-minute CI?',
    answer: 'Combine five levers: (1) affected-graph target detection (Bazel/Nx/Turborepo) so PRs only build and test impacted packages, (2) remote content-addressed build and test caching across runners, (3) ephemeral autoscaled runners (ARC on K8s / Firecracker) with warm Docker layer caches, (4) merge queues with speculative batching so `main` stays green without thrashing, and (5) automated flake quarantine with SLO tracking so unreliable tests never train teams to blindly hit "re-run".'
  },
  {
    id: 'q2026-sr-17',
    topicSlug: 'ci-cd',
    experienceYears: 5,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Progressive Delivery & Schema Migrations',
    question: 'How do you guarantee zero-downtime canary rollbacks when a release includes a breaking database schema change?',
    answer: 'Decouple schema changes from code rollouts using the Expand-and-Contract pattern across separate deploys: (1) Expand—add the new nullable column/index non-blockingly and dual-write from old/new code, (2) Backfill—migrate historical data asynchronously in throttled batches with verification checks, (3) Switch—cut reads to the new column behind a feature flag while retaining rollback safety, and (4) Contract—drop the legacy column only in a later release after zero reads remain.'
  },
  {
    id: 'q2026-sr-18',
    topicSlug: 'monitoring',
    experienceYears: 5,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Observability Cardinality & Cost Control',
    question: 'Your Prometheus/Datadog bill tripled in one quarter because developers added `user_id` and `request_id` as metric labels. How do you enforce cardinality hygiene at scale?',
    answer: 'Metrics are for low-cardinality bounded dimensions (service, region, status class, route template); high-cardinality debugging attributes belong in distributed traces and structured logs. Drop runaway label explosions immediately at the OpenTelemetry Collector via transform/filter processors before ingestion. Put CI linters and per-team series budgets with automated alerts on `scrape_samples_scraped` spikes, use recording rules for heavy dashboards, and adopt tail-based trace sampling (keep 100% of errors/slow traces, 1%–5% of healthy traffic).'
  },
  {
    id: 'q2026-sr-19',
    topicSlug: 'monitoring',
    experienceYears: 5,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Multi-Window Multi-Burn-Rate SLOs',
    question: 'Why do static threshold alerts ("CPU > 85%" or "5xx > 1%") cause paging fatigue, and how do Google SRE multi-window burn-rate alerts fix it?',
    answer: 'Static thresholds fire loudly on harmless spikes (CPU 90% with fast latency) and miss silent partial brownouts. Multi-window burn-rate alerts page only when error budget is draining dangerously fast across BOTH a short and long window—for example, 14.4x burn (2% of a 30-day budget lost in 1 hour) confirmed over both 5m and 1h windows to eliminate flapping and speed recovery. Slower burns (e.g., 3x over 6h) create tickets instead of waking on-call engineers.'
  },
  {
    id: 'q2026-sr-20',
    topicSlug: 'devsecops',
    experienceYears: 5,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'SPIFFE/SPIRE Workload Identity',
    question: 'You operate workloads across AWS EKS, GCP GKE, and on-prem bare metal that need mutual zero-trust authentication without static API keys. How do you architect it?',
    answer: 'Deploy SPIFFE/SPIRE as a universal cryptographic workload identity plane. Each cluster runs SPIRE Agents that attest local pods via platform metadata (K8s ServiceAccount tokens, AWS IID, TPM) and issue short-lived X.509 SVID certificates encoded with SPIFFE IDs (rotating hourly). Connect clusters via SPIFFE Federation bundles so Envoy/Istio/Cilium mTLS and cloud IAM bridges verify workload identity cryptographically across clouds with zero static secrets or IP-allowlist fragility.'
  },
  {
    id: 'q2026-sr-21',
    topicSlug: 'devsecops',
    experienceYears: 5,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'SLSA Level 3 & Hermetic Builds',
    question: 'What concrete controls separate SLSA Level 3 from basic container signing, and how do you enforce them without paralyzing developer velocity?',
    answer: 'Basic signing proves *who* pushed a tag; SLSA L3 proves *how* the artifact was built inside a hardened, isolated, ephemeral CI environment that cannot tamper with source or provenance. Run builds in ephemeral non-persistent runners with pinned digest base images, locked vendored dependencies, OIDC-issued Sigstore Cosign keyless signing + non-forgeable provenance attestations logged in Rekor, and Kyverno/Admission checks validating provenance on prod clusters—while supplying shared reusable GitHub Actions workflows so teams inherit compliance automatically.'
  },
  {
    id: 'q2026-sr-22',
    topicSlug: 'networking',
    experienceYears: 5,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Zero-Downtime CNI Migration to Cilium',
    question: 'How do you migrate a live 500-node production cluster from legacy iptables/kube-proxy CNI to Cilium eBPF with zero packet loss?',
    answer: 'Never rip-and-replace a CNI in place on live traffic nodes. Use Cilium Hybrid/Node-pool migration: validate network policies, HostNetwork pods, and kernel compatibility (5.10+ for modern eBPF features) in staging with Hubble observability enabled. Bring up a parallel green node pool running Cilium eBPF (kube-proxy replacement + native routing), test cross-pool pod-to-pod and Service routing, cordon/drain workloads progressively using PDBs, monitor TCP retransmits and DNS latency, and keep rollback capacity until 100% of nodes cut over.'
  },
  {
    id: 'q2026-sr-23',
    topicSlug: 'docker',
    experienceYears: 5,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Fleet-Wide Supply-Chain Base Images',
    question: 'Your company runs 300 microservices across Python, Go, and Node. When a critical OpenSSL/glibc zero-day drops, how do you patch and redeploy the fleet in under 4 hours?',
    answer: 'Maintain centrally built, minimal golden base images (Chainguard/Distroless/hardened Alpine) stored in a single private registry, indexed by SBOMs (Syft) in a searchable catalog. When a CVE drops, query SBOMs instantly to identify exact impacted digests (avoiding guessing from Git repos), trigger automated rebuild pipelines for base images, cascade rebuilds/image bumps via Renovate or Argo CD Image Updater to canary -> prod waves, and block unpatched digests from deploying via Kyverno.'
  },
  {
    id: 'q2026-sr-24',
    topicSlug: 'behavioral',
    experienceYears: 5,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'scenario',
    focusArea: 'Executive Risk & Trade-off Communication',
    question: 'The VP of Product wants to skip load testing and multi-AZ failover work to hit a major launch date. How do you negotiate the trade-off as a Staff Engineer?',
    answer: 'Never argue purely with engineering dogma ("that is bad practice"). Translate technical risk into concrete business outcomes: quantify likely downtime cost, SLA penalty exposure, blast radius (% of users impacted), and exact recovery time with vs without the work. Offer crisp options—e.g., Option A: launch on date with a controlled 10% invite rollout + kill switch + 2-week fast-follow for multi-AZ; Option B: delay 2 weeks for full HA—document the agreed risk acceptance transparently in an ADR, and execute cleanly.'
  }
];
