import type { QuestionItem, TopicDefinition } from '../types/qa';

export const EXPANDED_REPO_TOPICS: TopicDefinition[] = [
  {
    slug: 'behavioral',
    name: 'Behavioral & Leadership (STAR)',
    shortName: 'Behavioral (STAR)',
    blurb: 'Structured STAR-method behavioral interview Q&As covering conflict resolution, ownership, failure recovery, leadership, and team collaboration.',
    icon: 'behavioral',
    accent: '#2558d9',
    isNew2026: false,
    followUps: [
      {
        keywords: ['conflict', 'disagree', 'manager', 'teammate', 'stakeholder'],
        question: 'Looking back, what would you do differently if that same disagreement happened again today?',
        answer: 'State one concrete process improvement—such as writing a short RFC with objective latency/cost benchmarks earlier so the decision stays anchored in data rather than opinions—while preserving psychological safety.',
      },
      {
        keywords: ['fail', 'mistake', 'bug', 'outage', 'pressure', 'deadline'],
        question: 'How did you make sure that failure could not repeat across the rest of the engineering team?',
        answer: 'Explain the systemic guardrail you introduced—such as automated CI gates, canary rollouts, pre-flight runbook checks, or blameless postmortem action items tracked to completion.',
      },
      {
        keywords: ['lead', 'team', 'mentor', 'project', 'priority'],
        question: 'How did you measure whether your approach actually succeeded?',
        answer: 'Close with concrete before-and-after metrics: deployment lead time, MTTR reduction, error-rate drop, cloud cost savings, or delivery milestone hit ahead of schedule.',
      },
    ],
  },
  {
    slug: 'multi-cloud',
    name: 'Azure & GCP Cloud',
    shortName: 'Azure & GCP',
    blurb: 'Multi-cloud interview bank covering Microsoft Azure (AKS, Key Vault, Pipelines, VNets, Entra ID) and Google Cloud (GKE, IAM, Cloud Run, VPC, BigQuery).',
    icon: 'multi-cloud',
    accent: '#0284c7',
    isNew2026: false,
    followUps: [
      {
        keywords: ['azure', 'aks', 'key vault', 'vnet', 'entra'],
        question: 'How do you connect an AKS workload or Azure SQL database to Azure Key Vault without exposing traffic to the public internet?',
        answer: 'Enable Azure Private Endpoint (Private Link) on Key Vault inside the target VNet, disable public network access, configure Private DNS Zone `privatelink.vaultcore.azure.net`, and authenticate via AKS Workload Identity (OIDC) instead of static client secrets.',
      },
      {
        keywords: ['gcp', 'gke', 'iam', 'vpc', 'cloud run'],
        question: 'How does GCP Workload Identity Federation eliminate long-lived service account JSON keys?',
        answer: 'Workload Identity Federation exchanges short-lived OIDC tokens from GitHub Actions, AWS, or GKE Kubernetes ServiceAccounts for ephemeral Google Cloud STS access tokens bound to least-privilege IAM roles, removing static key files entirely.',
      },
    ],
  },
  {
    slug: 'config-management',
    name: 'Ansible, Puppet, Chef & Salt',
    shortName: 'Config Mgmt',
    blurb: 'Configuration management and fleet automation Q&As covering Ansible playbooks & Vault, Puppet manifests, Chef cookbooks, and SaltStack orchestration.',
    icon: 'config-mgmt',
    accent: '#7c3aed',
    isNew2026: false,
    followUps: [
      {
        keywords: ['ansible', 'playbook', 'role', 'vault', 'idempotent'],
        question: 'How do you keep Ansible playbooks idempotent and fast across thousands of hosts?',
        answer: 'Use declarative modules instead of raw `shell`/`command` tasks (or guard them with `creates`/`changed_when`), enable SSH pipelining and ControlPersist, tune `forks` and `strategy: free`, cache facts in Redis/JSON, and encrypt secrets with `ansible-vault` or dynamic Vault lookups.',
      },
      {
        keywords: ['puppet', 'chef', 'salt', 'drift', 'agent'],
        question: 'When should you use immutable image baking (Packer + Terraform) instead of agent-based configuration management?',
        answer: 'Use immutable AMIs or containers for stateless cloud workloads so drift cannot accumulate and autoscaling boots fast; retain Ansible, Puppet, Chef, or Salt for long-lived bare-metal fleets, on-prem appliances, and compliance patching.',
      },
    ],
  },
  {
    slug: 'messaging-search',
    name: 'Kafka & Elasticsearch (ELK)',
    shortName: 'Kafka & ELK',
    blurb: 'Distributed streaming and centralized search/logging Q&As covering Apache Kafka brokers, partitions, consumer groups, KRaft, Elasticsearch shards, and ELK pipelines.',
    icon: 'messaging',
    accent: '#c2410c',
    isNew2026: false,
    followUps: [
      {
        keywords: ['kafka', 'partition', 'consumer', 'offset', 'lag', 'isr'],
        question: 'Consumer lag is growing rapidly on a Kafka topic during a traffic spike. How do you diagnose and fix it safely?',
        answer: 'Check whether lag is concentrated on one hot partition (key skew) or all partitions. Scale consumer replicas up to the topic partition count, inspect downstream DB/API slowdowns and GC pauses, tune `max.poll.records` and `fetch.min.bytes`, and avoid blindly increasing partitions if strict key ordering is required.',
      },
      {
        keywords: ['elasticsearch', 'shard', 'elk', 'logstash', 'index', 'heap'],
        question: 'An Elasticsearch cluster flips to Yellow or Red health. What are your first diagnostic commands?',
        answer: 'Query `GET /_cluster/health` and `GET /_cluster/allocation/explain` to see why primary (Red) or replica (Yellow) shards are unassigned. Common culprits are disk watermark thresholds (85%/90%), insufficient data nodes for replicas, JVM heap pressure, or shard-per-node limits.',
      },
    ],
  },
];

/**
 * Curated real-world scenario questions sourced from DevOps-Interview-Guide
 * (Amazon, Accenture, Akamai, AMEX, Cisco, Capgemini, Deloitte, IBM, JPMorgan,
 * Morgan Stanley, Oracle, SAP, and Wipro) with complete production-grade answers,
 * CLI/code snippets, and architectural diagrams.
 */
export const COMPANY_INTERVIEW_QUESTIONS: QuestionItem[] = [
  {
    id: 'co-amzn-1',
    topicSlug: 'aws',
    experienceYears: 4,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'troubleshooting',
    focusArea: 'Real Interview · Amazon',
    question: 'You have AdministratorAccess IAM permissions in AWS, yet access to a specific S3 bucket is denied. What are all the possible causes?',
    answer: 'Explicit Deny always overrides any Allow in AWS IAM evaluation. Check five layers in order: an IAM Permissions Boundary attached to your user or role that omits `s3:*` actions, an AWS Organizations Service Control Policy (SCP) restricting the account or region, an S3 Bucket Policy with an explicit `Deny` (such as enforcing `aws:SecureTransport` or restricting `aws:SourceVpce`), an S3 Access Control List or Block Public Access setting, or a KMS Key Policy that does not grant `kms:Decrypt` for SSE-KMS encrypted objects.',
  },
  {
    id: 'co-amzn-2',
    topicSlug: 'aws',
    experienceYears: 3,
    difficulty: 'Intermediate',
    is2026Trend: false,
    kind: 'architecture',
    focusArea: 'Real Interview · Amazon',
    question: 'Can you place an AWS NAT Gateway inside a private subnet, and how should private subnets reach the internet securely?',
    answer: 'A public NAT Gateway must be placed inside a public subnet whose route table sends `0.0.0.0/0` to an Internet Gateway (IGW), because it requires an Elastic IP and a direct route to the IGW to translate outbound traffic. Placing a public NAT Gateway in a private subnet breaks internet egress. Private subnets instead point their default route (`0.0.0.0/0`) to the NAT Gateway in the public subnet (one per AZ for high availability), while AWS-to-AWS traffic to S3 or DynamoDB should bypass NAT entirely using Gateway VPC Endpoints.',
    visuals: [
      {
        type: 'svg-diagram',
        title: 'AWS VPC Public & Private Subnet Architecture',
        diagramKey: 'aws-vpc-subnets',
        caption: 'NAT Gateways live in public subnets with an IGW route; private subnets route 0.0.0.0/0 through NAT.',
      },
    ],
  },
  {
    id: 'co-amzn-3',
    topicSlug: 'aws',
    experienceYears: 4,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Real Interview · Amazon',
    question: 'You must connect to a database running in a private AWS subnet without using a NAT Gateway, NAT instance, or public bastion host. What are your options?',
    answer: 'Use AWS Systems Manager (SSM) Session Manager with port forwarding (`AWS-StartPortForwardingSessionToRemoteHost`) through an SSM-managed private instance connected via Interface VPC Endpoints (`ssm`, `ssmmessages`, `ec2messages`) so zero inbound ports or public IPs are required. Other enterprise options include AWS Client VPN, Site-to-Site VPN or AWS Direct Connect from your corporate network, AWS PrivateLink / VPC Lattice for cross-VPC access, or RDS Proxy combined with IAM database authentication inside the same VPC.',
  },
  {
    id: 'co-amzn-4',
    topicSlug: 'aws',
    experienceYears: 4,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Real Interview · Amazon',
    question: 'You must deploy and manage 200 EC2 instances across 10 AWS accounts (20 per account) without opening SSH port 22 or distributing PEM keys. How do you architect this?',
    answer: 'Provision the infrastructure consistently across all 10 accounts using Terraform with AWS Organizations / IAM AssumeRole (or CloudFormation StackSets) and assign each instance an IAM Instance Profile with `AmazonSSMManagedInstanceCore`. Use AWS Systems Manager (SSM) Fleet Manager, Session Manager, and Run Command to connect, patch, and execute scripts across all 200 instances centrally with IAM RBAC and CloudTrail/S3 session audit logging—eliminating bastion hosts, SSH keys, and inbound port 22 rules.',
  },
  {
    id: 'co-amzn-5',
    topicSlug: 'aws',
    experienceYears: 3,
    difficulty: 'Intermediate',
    is2026Trend: false,
    kind: 'scenario',
    focusArea: 'Real Interview · Amazon',
    question: 'You have an S3 bucket in `ap-south-1`. Can an EC2 instance in `us-east-1` access it, and what are the security and cost implications?',
    answer: 'Yes—Amazon S3 bucket names are globally unique and accessible from any AWS region over HTTPS provided the IAM role and bucket policy permit it and no SCP or VPC endpoint policy blocks cross-region requests. However, cross-region reads incur AWS inter-region data transfer charges and higher latency, and Gateway VPC Endpoints only work for buckets in the same region. For frequent cross-region reads, enable S3 Cross-Region Replication (CRR) to a local bucket or cache static assets behind Amazon CloudFront.',
  },
  {
    id: 'co-amzn-6',
    topicSlug: 'aws',
    experienceYears: 3,
    difficulty: 'Intermediate',
    is2026Trend: false,
    kind: 'scenario',
    focusArea: 'Real Interview · Amazon',
    question: 'How do you ship application logs from EC2 to S3, monitor EC2 CPU metrics, and trigger automated CloudWatch alarms?',
    answer: 'Attach an IAM Instance Profile to the EC2 instance granting least-privilege permissions for `logs:*`, `cloudwatch:PutMetricData`, and `s3:PutObject`. Install and configure the Amazon CloudWatch Agent (`amazon-cloudwatch-agent`) to stream `/var/log/app/*.log` into CloudWatch Logs and collect system metrics. Export logs to S3 using a Kinesis Data Firehose subscription filter (for near-real-time archival) or periodic export tasks, and create a CloudWatch Metric Alarm on `CPUUtilization` > 80% for 3 consecutive periods notifying an SNS topic connected to Slack, email, or PagerDuty.',
  },
  {
    id: 'co-amzn-7',
    topicSlug: 'aws',
    experienceYears: 3,
    difficulty: 'Intermediate',
    is2026Trend: false,
    kind: 'architecture',
    focusArea: 'Real Interview · Amazon',
    question: 'You are migrating a monolithic application from on-premises to AWS and it depends on a shared local POSIX filesystem across multiple servers. Which AWS storage service do you choose?',
    answer: 'Choose Amazon EFS (Elastic File System) for Linux workloads requiring a fully managed, Multi-AZ, elastic NFSv4 POSIX shared filesystem that multiple EC2 instances or EKS pods can mount simultaneously. If the monolith runs on Windows and requires SMB/Active Directory integration, use Amazon FSx for Windows File Server; for ultra-low-latency HPC scratch workloads, use Amazon FSx for Lustre. Pair it with AWS Systems Manager Parameter Store or Secrets Manager for externalizing legacy local config files.',
  },
  {
    id: 'co-amzn-8',
    topicSlug: 'kubernetes',
    experienceYears: 3,
    difficulty: 'Intermediate',
    is2026Trend: false,
    kind: 'scenario',
    focusArea: 'Real Interview · Amazon',
    question: 'How do you enforce CPU and memory resource limits in Kubernetes at the namespace level rather than relying on individual Deployment manifests?',
    answer: 'Combine two namespace-scoped objects: a `ResourceQuota` to cap the aggregate CPU, memory, pod count, and PVC storage consumed across the entire namespace, and a `LimitRange` to automatically inject default CPU/memory `requests` and `limits` (and min/max bounds) into any container that omits them. Together they guarantee no noisy-neighbor workload can starve other teams even if a developer forgets to set container limits in their Deployment YAML.',
    visuals: [
      {
        type: 'code',
        title: 'Namespace ResourceQuota & LimitRange YAML',
        content: `apiVersion: v1
kind: LimitRange
metadata:
  name: default-limits
  namespace: payments
spec:
  limits:
  - type: Container
    default: { cpu: "500m", memory: "512Mi" }
    defaultRequest: { cpu: "200m", memory: "256Mi" }
---
apiVersion: v1
kind: ResourceQuota
metadata:
  name: team-quota
  namespace: payments
spec:
  hard:
    requests.cpu: "8"
    limits.memory: "16Gi"
    pods: "40"`,
      },
    ],
  },
  {
    id: 'co-amzn-9',
    topicSlug: 'kubernetes',
    experienceYears: 3,
    difficulty: 'Intermediate',
    is2026Trend: false,
    kind: 'scenario',
    focusArea: 'Real Interview · Amazon',
    question: 'If a stateful pod with sticky sessions goes down in Kubernetes, what happens to session data and how should you redesign it?',
    answer: 'In-memory sticky session state stored inside a pod is lost immediately when that pod crashes, scales down, or is evicted during node drains, forcing users to re-authenticate and breaking horizontal load balancing when one pod attracts hot users. Externalize session state into a shared, low-latency distributed store such as Amazon ElastiCache for Redis (or Valkey) with TTLs, or adopt stateless signed JWTs so any healthy pod behind the Service can serve any request without stickiness.',
  },
  {
    id: 'co-amzn-10',
    topicSlug: 'monitoring',
    experienceYears: 3,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Real Interview · Amazon',
    question: 'You are not allowed to install a DaemonSet agent like Filebeat on Kubernetes worker nodes (e.g., AWS Fargate). How do you collect container logs?',
    answer: 'Use a sidecar log-forwarding container (such as Fluent Bit or OpenTelemetry Collector) sharing an `emptyDir` volume with the app container, or on AWS EKS Fargate enable the built-in Fluent Bit log router configured via the `aws-logging` ConfigMap in the `aws-observability` namespace. Alternatively, emit structured JSON logs directly via OTLP over HTTP/gRPC from the application SDK to a centralized OpenTelemetry Collector Gateway.',
  },
  {
    id: 'co-amzn-11',
    topicSlug: 'terraform',
    experienceYears: 4,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Real Interview · Amazon',
    question: 'After provisioning AWS resources with Terraform, how do you prevent manual console edits (click-ops) and automate drift detection?',
    answer: 'Enforce least-privilege IAM policies and AWS Organizations SCPs that restrict human console users to read-only access in production, permitting mutations only via the CI/CD Terraform execution role. For continuous drift detection, schedule a daily CI job running `terraform plan -detailed-exitcode` (exit code 2 indicates drift) that posts a diff alert to Slack or opens a remediation PR, complemented by AWS Config rules and CloudTrail EventBridge alarms on out-of-band IAM/VPC changes.',
    visuals: [
      {
        type: 'svg-diagram',
        title: 'Terraform Execution & Remote State Locking Workflow',
        diagramKey: 'terraform-workflow',
      },
    ],
  },
  {
    id: 'co-amzn-12',
    topicSlug: 'linux',
    experienceYears: 2,
    difficulty: 'Intermediate',
    is2026Trend: false,
    kind: 'scenario',
    focusArea: 'Real Interview · Amazon',
    question: 'Write a Python (`boto3`) script to list all running EC2 instances tagged with `Env=PROD`.',
    answer: 'Use `boto3.client("ec2")` with server-side `Filters` on both `instance-state-name: ["running"]` and `tag:Env: ["PROD"]` and iterate through `get_paginator("describe_instances")` so large accounts with hundreds of instances are never truncated at a single API page.',
    visuals: [
      {
        type: 'code',
        title: 'Python boto3 Script — List Running PROD EC2 Instances',
        content: `import boto3

ec2 = boto3.client("ec2")
paginator = ec2.get_paginator("describe_instances")

pages = paginator.paginate(
    Filters=[
        {"Name": "instance-state-name", "Values": ["running"]},
        {"Name": "tag:Env", "Values": ["PROD"]},
    ]
)

for page in pages:
    for res in page["Reservations"]:
        for inst in res["Instances"]:
            name = next((t["Value"] for t in inst.get("Tags", []) if t["Key"] == "Name"), "unnamed")
            print(inst["InstanceId"], name, inst.get("PrivateIpAddress"))`,
      },
    ],
  },
  {
    id: 'co-acc-1',
    topicSlug: 'kubernetes',
    experienceYears: 4,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Real Interview · Accenture',
    question: 'You have an IAM user or role in AWS and RBAC roles configured in Amazon EKS. How do you bind the IAM identity to the EKS RBAC role?',
    answer: 'In modern EKS (2024–2026), use EKS Access Entries (`aws eks create-access-entry` and `associate-access-policy`) instead of hand-editing the legacy `aws-auth` ConfigMap. Map the IAM principal ARN either directly to an EKS Access Policy (like `AmazonEKSClusterAdminPolicy` or `AmazonEKSViewPolicy` scoped to specific namespaces) or map it to a Kubernetes group name (`kubernetesGroups`) and bind that group to a custom Kubernetes `Role`/`ClusterRole` using a `RoleBinding` or `ClusterRoleBinding`.',
  },
  {
    id: 'co-acc-2',
    topicSlug: 'aws',
    experienceYears: 4,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Real Interview · Accenture',
    question: 'Assume you manage 10 AWS accounts and static IAM access keys are forbidden. How do engineers and CI/CD pipelines securely authenticate to all 10 accounts?',
    answer: 'For human engineers, enable AWS IAM Identity Center (SSO) federated with your corporate IdP (Okta/Entra ID), assigning permission sets per account and using `aws sso login` for short-lived temporary credentials. For CI/CD pipelines (GitHub Actions, GitLab CI), configure OIDC Identity Providers in each account so workflows call `sts:AssumeRoleWithWebIdentity` to receive ephemeral tokens scoped to specific repositories and branches with zero static secrets.',
  },
  {
    id: 'co-acc-3',
    topicSlug: 'terraform',
    experienceYears: 3,
    difficulty: 'Intermediate',
    is2026Trend: false,
    kind: 'scenario',
    focusArea: 'Real Interview · Accenture',
    question: 'You define three AWS provider blocks (`region1`, `region2`, `region3`) in Terraform and create an `aws_instance` without specifying a `provider` meta-argument. Which region gets the EC2 instance?',
    answer: 'Terraform deploys the resource using the single default (unaliased) `provider "aws"` block. Secondary region providers must declare an `alias` (e.g., `alias = "eu_west"`) and are only used when a resource or module explicitly passes `provider = aws.eu_west` (or `providers = { aws = aws.eu_west }`). If you declare two unaliased `provider "aws"` blocks in the same module, `terraform validate` fails with a duplicate provider configuration error.',
    visuals: [
      {
        type: 'code',
        title: 'Multi-Region Terraform Provider Aliases',
        content: `provider "aws" {
  region = "us-east-1" # Default provider
}

provider "aws" {
  alias  = "eu_west"
  region = "eu-west-1"
}

resource "aws_instance" "eu_app" {
  provider      = aws.eu_west
  ami           = "ami-0abc123456789def0"
  instance_type = "t3.micro"
}`,
      },
    ],
  },
  {
    id: 'co-acc-4',
    topicSlug: 'aws',
    experienceYears: 3,
    difficulty: 'Intermediate',
    is2026Trend: false,
    kind: 'architecture',
    focusArea: 'Real Interview · Accenture',
    question: 'If your frontend, backend, and database all live in private subnets, how can external internet users securely access the application?',
    answer: 'Place an internet-facing Application Load Balancer (ALB) inside public subnets across at least two Availability Zones, optionally fronted by Amazon CloudFront and AWS WAF for DDoS protection and TLS termination. Configure the ALB Security Group to allow inbound HTTPS (443) from the internet, and allow the private frontend instances/pods Security Group to accept traffic ONLY from the ALB Security Group, chaining least-privilege Security Group references down to the backend and RDS database.',
    visuals: [
      {
        type: 'svg-diagram',
        title: 'AWS VPC Public & Private Subnet Architecture',
        diagramKey: 'aws-vpc-subnets',
      },
    ],
  },
  {
    id: 'co-acc-5',
    topicSlug: 'devsecops',
    experienceYears: 3,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Real Interview · Accenture',
    question: 'Secrets are stored in AWS Secrets Manager. How do you securely consume them inside Amazon EKS pods?',
    answer: 'Use either the External Secrets Operator (ESO) or the AWS Secrets Store CSI Driver backed by EKS Pod Identity (or IRSA) so the pod gets temporary least-privilege IAM permissions to call `secretsmanager:GetSecretValue`. ESO syncs Secrets Manager entries into native Kubernetes `Secret` objects on a refresh interval (supporting automatic rotation), while the CSI Driver mounts secrets directly into pod memory (`tmpfs`) without writing them into etcd unless syncing is explicitly enabled.',
  },
  {
    id: 'co-akam-1',
    topicSlug: 'linux',
    experienceYears: 2,
    difficulty: 'Beginner',
    is2026Trend: false,
    kind: 'scenario',
    focusArea: 'Real Interview · Akamai',
    question: 'What Unix commands find all files larger than 1 GB and search for the keyword `ERROR` case-insensitively inside a log file?',
    answer: 'Run `find / -type f -size +1G -exec ls -lh {} + 2>/dev/null` to locate all files strictly larger than 1 GB with human-readable sizes while suppressing permission errors. To search for `ERROR` case-insensitively with line numbers, run `grep -in "error" app.log` (or `grep -rin "error" /var/log/app/` recursively across a directory).',
  },
  {
    id: 'co-akam-2',
    topicSlug: 'networking',
    experienceYears: 2,
    difficulty: 'Intermediate',
    is2026Trend: false,
    kind: 'architecture',
    focusArea: 'Real Interview · Akamai',
    question: 'What is the difference between an AWS Route 53 Public Hosted Zone and a Private Hosted Zone?',
    answer: 'A Public Hosted Zone stores DNS records that resolve over the public internet for your registered domain name (such as `api.example.com`). A Private Hosted Zone is associated with one or more Amazon VPCs and resolves internal domain names (such as `db.internal.corp`) exclusively inside those VPCs (requiring `enableDnsHostnames` and `enableDnsSupport`), allowing split-horizon DNS where internal services hit private IPs while external users resolve public endpoints.',
    visuals: [
      {
        type: 'svg-diagram',
        title: 'Recursive DNS Resolution Sequence',
        diagramKey: 'networking-dns-resolution',
      },
    ],
  },
  {
    id: 'co-amex-1',
    topicSlug: 'monitoring',
    experienceYears: 4,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Real Interview · AMEX',
    question: 'Suppose you operate 100 microservices in production. How do you design centralized log analysis without drowning in cost or noise?',
    answer: 'Standardize all 100 services on structured JSON logs emitted to stdout/stderr containing mandatory correlation fields (`trace_id`, `service`, `env`, `level`, `request_id`). Deploy lightweight DaemonSet shippers (Fluent Bit or OpenTelemetry Collector) to enrich logs with Kubernetes metadata, drop noisy debug/healthcheck lines at the edge, and route into Elasticsearch/OpenSearch or Grafana Loki with index lifecycle policies (hot SSD for 7 days, warm/S3 cold archive for 90+ days). Link logs directly to traces and Prometheus alerts via `trace_id` so responders jump straight from an alert spike to exact failing requests.',
    visuals: [
      {
        type: 'svg-diagram',
        title: 'ELK / OpenSearch Centralized Logging Pipeline',
        diagramKey: 'elk-architecture',
      },
    ],
  },
  {
    id: 'co-amex-2',
    topicSlug: 'incident-response',
    experienceYears: 3,
    difficulty: 'Intermediate',
    is2026Trend: false,
    kind: 'architecture',
    focusArea: 'Real Interview · AMEX',
    question: 'What is the practical difference between DevOps and SRE, and how do SLIs, SLOs, and SLAs fit together?',
    answer: 'DevOps is a cultural and engineering philosophy bridging development and operations to ship faster via automation and CI/CD, whereas Site Reliability Engineering (SRE) is a prescriptive implementation of DevOps using software engineering to enforce measurable reliability targets. An SLI (Service Level Indicator) is the actual metric measured (e.g., % of HTTP requests under 200ms), an SLO (Service Level Objective) is your internal target (e.g., 99.9% over 30 days, yielding a 43.2-minute error budget), and an SLA (Service Level Agreement) is the external customer contract with financial credits if breached.',
    visuals: [
      {
        type: 'svg-diagram',
        title: 'SRE 30-Day Error Budget & Burn-Rate Alerting Graph',
        diagramKey: 'sre-error-budget',
      },
    ],
  },
  {
    id: 'co-cisco-1',
    topicSlug: 'terraform',
    experienceYears: 4,
    difficulty: 'Advanced',
    is2026Trend: false,
    kind: 'troubleshooting',
    focusArea: 'Real Interview · Cisco',
    question: 'How do you migrate a Terraform backend from local state to S3 with state locking, and how do you recover if the remote state file gets corrupted or lost?',
    answer: 'To migrate, add the `backend "s3"` block (with `encrypt = true` and `use_lockfile = true` or `dynamodb_table`) and run `terraform init -migrate-state`, confirming the prompt to upload `terraform.tfstate` cleanly. If remote state becomes corrupted or deleted, first restore the previous good object version from S3 Bucket Versioning (`aws s3api list-object-versions` / `get-object --version-id`). If versioning was absent and state is permanently lost, rebuild it safely without recreating infrastructure using Terraform `import` blocks (or `terraform import`) and verify zero destructive diffs via `terraform plan`.',
    visuals: [
      {
        type: 'svg-diagram',
        title: 'Terraform Execution & Remote State Locking Workflow',
        diagramKey: 'terraform-workflow',
      },
    ],
  },
  {
    id: 'co-cisco-2',
    topicSlug: 'config-management',
    experienceYears: 2,
    difficulty: 'Intermediate',
    is2026Trend: false,
    kind: 'scenario',
    focusArea: 'Real Interview · Cisco',
    question: 'Write an idempotent Ansible playbook to install Nginx, ensure the service is started and enabled on boot, and explain how you manage secrets safely in Ansible.',
    answer: 'Use the declarative `ansible.builtin.package` (or `apt`/`dnf`) and `ansible.builtin.service` modules with handlers so Nginx reloads only when its config template changes. Store sensitive credentials encrypted at rest using `ansible-vault encrypt_string` (or `vault.yml`) decrypted at runtime via CI secret variables, or better yet fetch ephemeral secrets dynamically during playbook execution via HashiCorp Vault or AWS Secrets Manager lookup plugins with `no_log: true` on sensitive tasks.',
    visuals: [
      {
        type: 'code',
        title: 'Idempotent Nginx Ansible Playbook',
        content: `- name: Provision and start Nginx
  hosts: webservers
  become: true
  tasks:
    - name: Install Nginx package
      ansible.builtin.package:
        name: nginx
        state: present

    - name: Ensure Nginx is started and enabled on boot
      ansible.builtin.service:
        name: nginx
        state: started
        enabled: true`,
      },
    ],
  },
  {
    id: 'co-cisco-3',
    topicSlug: 'ci-cd',
    experienceYears: 3,
    difficulty: 'Intermediate',
    is2026Trend: false,
    kind: 'scenario',
    focusArea: 'Real Interview · Cisco',
    question: 'How do you implement dynamic conditional stages in a Jenkinsfile based on environment variables or Git branches?',
    answer: 'Use Declarative Pipeline `when` blocks (`branch`, `environment`, `expression`, or `changeset`) inside each `stage` so stages like Security Scan, Staging Deploy, or Production Approval run only when criteria match. For truly dynamic parallel fan-out (such as building a variable list of microservices), construct a map of stage closures inside a `script` block and pass it to `parallel(stagesMap)`.',
    visuals: [
      {
        type: 'code',
        title: 'Declarative Jenkinsfile with Conditional Stages',
        content: `pipeline {
  agent any
  stages {
    stage('Build & Test') {
      steps { sh 'npm ci && npm test' }
    }
    stage('Deploy Production') {
      when {
        allOf {
          branch 'main'
          environment name: 'DEPLOY_ENV', value: 'prod'
        }
      }
      steps { sh './scripts/deploy.sh prod' }
    }
  }
}`,
      },
    ],
  },
  {
    id: 'co-capg-1',
    topicSlug: 'ci-cd',
    experienceYears: 3,
    difficulty: 'Intermediate',
    is2026Trend: false,
    kind: 'architecture',
    focusArea: 'Real Interview · Capgemini',
    question: 'What actually happens under the hood in the `.git` database when you run `git add <file>`?',
    answer: 'Git reads the file contents, prepends a header (`blob <size>\\0`), computes its SHA-1 (or SHA-256) hash, compresses the payload with zlib, and writes it as a loose object under `.git/objects/<first-2-chars>/<remaining-38-chars>`. Git then updates the binary staging file `.git/index` with the file path, stat metadata (mtime, size, inode), permissions, and the new blob hash so `git status` and the next `git commit` know the exact snapshot staged for the tree object.',
  },
  {
    id: 'co-capg-2',
    topicSlug: 'multi-cloud',
    experienceYears: 4,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Real Interview · Capgemini',
    question: 'How do you configure an application or MySQL workload in Azure to read secrets from Azure Key Vault strictly over private networking with zero public internet traversal?',
    answer: 'Deploy Azure Key Vault with Public Network Access disabled and create an Azure Private Endpoint inside a dedicated subnet of your VNet linked to the Private DNS Zone `privatelink.vaultcore.azure.net`. Place Azure Database for MySQL Flexible Server (VNet-integrated) and your application compute (AKS/App Service with VNet integration) inside the same or peered VNet, and authenticate using an Azure Managed Identity granted least-privilege RBAC (`Key Vault Secrets User`) so both DNS resolution and TLS secret retrieval remain entirely on the Microsoft private backbone.',
  },
  {
    id: 'co-del-1',
    topicSlug: 'aws',
    experienceYears: 3,
    difficulty: 'Intermediate',
    is2026Trend: false,
    kind: 'architecture',
    focusArea: 'Real Interview · Deloitte',
    question: 'What is the difference between an AWS Gateway VPC Endpoint and an Interface VPC Endpoint (PrivateLink)?',
    answer: 'A Gateway VPC Endpoint is a free route-table target supported exclusively for Amazon S3 and DynamoDB; traffic matches a prefix list entry added to your private subnet route table. An Interface VPC Endpoint (powered by AWS PrivateLink) provisions Elastic Network Interfaces (ENIs) with private IP addresses and Security Groups inside your subnets, supporting dozens of AWS services (ECR, Secrets Manager, STS, SSM, CloudWatch) as well as custom SaaS endpoints, and is also reachable from on-premises over VPN or Direct Connect.',
    visuals: [
      {
        type: 'table',
        title: 'Gateway Endpoint vs Interface Endpoint (PrivateLink)',
        table: {
          headers: ['Feature', 'Gateway Endpoint', 'Interface Endpoint (PrivateLink)'],
          rows: [
            ['Supported Services', 'Amazon S3 & DynamoDB only', '100+ AWS services & custom services'],
            ['Mechanism', 'VPC Route Table target (prefix list)', 'ENI with Private IP inside subnet'],
            ['Security Control', 'Endpoint Policy only', 'Security Groups + Endpoint Policy'],
            ['On-Prem Access (VPN/DX)', 'Not directly reachable', 'Reachable via Private DNS / Route 53'],
            ['Pricing', 'Free (no hourly/data fee)', 'Hourly ENI fee + per-GB processing'],
          ],
        },
      },
    ],
  },
  {
    id: 'co-del-2',
    topicSlug: 'aws',
    experienceYears: 2,
    difficulty: 'Intermediate',
    is2026Trend: false,
    kind: 'architecture',
    focusArea: 'Real Interview · Deloitte',
    question: 'What is the difference between AWS CloudTrail and AWS Config?',
    answer: 'AWS CloudTrail is an API activity audit log answering "Who did what, when, and from where?" (e.g., which IAM user called `AuthorizeSecurityGroupIngress` at 14:02 UTC). AWS Config is a continuous resource configuration recorder and compliance evaluator answering "What did this resource look like at any point in time, and does it violate security rules?" (e.g., flagging S3 buckets without encryption or security groups open to `0.0.0.0/0` on port 22). Production governance uses both together.',
  },
  {
    id: 'co-ibm-1',
    topicSlug: 'terraform',
    experienceYears: 2,
    difficulty: 'Intermediate',
    is2026Trend: false,
    kind: 'scenario',
    focusArea: 'Real Interview · IBM',
    question: 'Another engineer manually modified an EC2 instance in the AWS Console. What happens if you run `terraform plan`, and what if you run `terraform apply` directly without planning first?',
    answer: 'During `terraform plan`, Terraform refreshes state against the live AWS API, detects the manual drift (showing `~` in-place update or `-/+` destroy-and-recreate), and proposes reverting the instance back to match your HCL configuration. If you run `terraform apply` directly without a prior saved plan, Terraform still executes an implicit refresh and plan phase first, displays the exact diff, and pauses for interactive `yes` confirmation (unless `-auto-approve` is passed)—it does not error out, it overwrites the manual change to reconcile desired state.',
  },
  {
    id: 'co-jpm-1',
    topicSlug: 'devsecops',
    experienceYears: 4,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Real Interview · JPMorgan',
    question: 'How do you secure internal east-west communication between microservices in a regulated financial environment?',
    answer: 'Enforce mutual TLS (mTLS) with automatic short-lived X.509 certificate rotation using a service mesh (Istio Ambient Mesh, Linkerd, or Cilium with SPIFFE/SPIRE identities) so every pod proves cryptographic identity rather than trusting pod IPs. Pair mTLS with default-deny Kubernetes `NetworkPolicy` (L3/L4) and L7 authorization policies restricting exact HTTP methods and paths between caller and callee services, and propagate OAuth2/JWT end-user claims validated at each service boundary.',
    visuals: [
      {
        type: 'svg-diagram',
        title: 'Keyless Supply Chain Signing & Admission Verification',
        diagramKey: 'zero-trust-supply-chain',
      },
    ],
  },
  {
    id: 'co-ms-1',
    topicSlug: 'linux',
    experienceYears: 3,
    difficulty: 'Intermediate',
    is2026Trend: false,
    kind: 'troubleshooting',
    focusArea: 'Real Interview · Morgan Stanley',
    question: 'Your production service fails with `Too many open files` (`EMFILE`). How do you diagnose and fix it permanently on Linux?',
    answer: 'Check the running process current limit via `cat /proc/<pid>/limits` and count open descriptors with `ls /proc/<pid>/fd | wc -l` or `lsof -p <pid>` to determine whether the app has a file/socket descriptor leak or genuinely needs a higher ceiling. Raise the soft/hard `nofile` limit permanently in `/etc/security/limits.conf` for interactive logins and via `LimitNOFILE=65536` inside the service systemd unit file (`/etc/systemd/system/<svc>.service.d/override.conf`), plus verify kernel-wide `fs.file-max` with `sysctl fs.file-max`.',
  },
  {
    id: 'co-ms-2',
    topicSlug: 'linux',
    experienceYears: 2,
    difficulty: 'Intermediate',
    is2026Trend: false,
    kind: 'troubleshooting',
    focusArea: 'Real Interview · Morgan Stanley',
    question: 'A Linux VM system clock has drifted behind the current time, breaking TLS validation and JWT tokens. How do you diagnose and fix it?',
    answer: 'Inspect sync status using `timedatectl status` and `chronyc tracking` (or `ntpq -p`). Verify that `chronyd` or `systemd-timesyncd` is active (`systemctl status chronyd`) and that UDP port 123 outbound is allowed to authoritative NTP servers (such as AWS Time Sync Service `169.254.169.123` on EC2). Force an immediate step correction with `sudo chronyc makestep`, enable `chronyd` on boot, and alert on `node_timex_offset_seconds` in Prometheus to catch drift before auth fails.',
  },
  {
    id: 'co-ora-1',
    topicSlug: 'kubernetes',
    experienceYears: 3,
    difficulty: 'Intermediate',
    is2026Trend: false,
    kind: 'architecture',
    focusArea: 'Real Interview · Oracle',
    question: 'What is the purpose of a PodDisruptionBudget (PDB) in Kubernetes, and how can a misconfigured PDB block cluster upgrades?',
    answer: 'A PodDisruptionBudget defines the minimum available (`minAvailable`) or maximum unavailable (`maxUnavailable`) healthy pods during voluntary disruptions such as `kubectl drain`, node upgrades, or cluster autoscaler consolidation. If a team sets `minAvailable: 100%` or `maxUnavailable: 0` (or sets `minAvailable: 1` on a single-replica Deployment), the Eviction API rejects every drain request and hangs node upgrades indefinitely. Always run at least 2 replicas for critical workloads and set `maxUnavailable: 1` or `minAvailable: 50%`.',
  },
  {
    id: 'co-sap-1',
    topicSlug: 'kubernetes',
    experienceYears: 4,
    difficulty: 'Advanced',
    is2026Trend: true,
    kind: 'troubleshooting',
    focusArea: 'Real Interview · SAP',
    question: 'Right after rolling out a new Deployment, both the new pods AND existing unrelated pods on the cluster suddenly crash or get evicted. What caused it and how do you prevent it?',
    answer: 'The new Deployment was deployed without memory `limits` (or had a memory leak / runaway disk write into `/tmp`), triggering node-level memory pressure (`MemoryPressure`) or ephemeral-storage pressure (`DiskPressure`). When a node runs out of memory, kubelet evicts BestEffort and Burstable pods regardless of which Deployment they belong to, cascading outages across co-located services. Prevent this with namespace `LimitRange` + `ResourceQuota`, Guaranteed QoS (`requests == limits`) for critical services, ephemeral-storage limits, and Kyverno admission policies blocking pods without resource limits.',
  },
  {
    id: 'co-sap-2',
    topicSlug: 'platform-engineering',
    experienceYears: 3,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Real Interview · SAP',
    question: 'Why do modern platform teams prefer Argo CD for Continuous Delivery instead of running `kubectl apply` directly from Jenkins?',
    answer: 'Jenkins is a push-based CI runner that requires storing high-privilege cluster credentials in CI, cannot detect or self-heal manual cluster drift after a pipeline finishes, and couples build pipelines to deployment targets. Argo CD runs inside the cluster using a pull-based GitOps reconciliation loop: cluster credentials never leave the cluster, Git is the auditable single source of truth, out-of-band drift is flagged and auto-reverted, and progressive Canary/Blue-Green rollouts plus instant Git rollbacks work uniformly across multi-cluster fleets.',
    visuals: [
      {
        type: 'svg-diagram',
        title: 'End-to-End CI/CD & Pull-Based GitOps Flow',
        diagramKey: 'cicd-pipeline-flow',
      },
    ],
  },
  {
    id: 'co-sap-3',
    topicSlug: 'kubernetes',
    experienceYears: 3,
    difficulty: 'Intermediate',
    is2026Trend: true,
    kind: 'architecture',
    focusArea: 'Real Interview · SAP',
    question: 'You ran a Canary deployment in Kubernetes. Which KPIs must you verify before promoting traffic to 100% and deleting the old version pods?',
    answer: 'Compare the Canary cohort against the Stable baseline across the Four Golden Signals over a meaningful traffic window: HTTP 5xx/4xx error rate delta, p95 and p99 latency regression, saturation metrics (CPU throttling, memory working set growth, DB connection pool usage), and business KPIs (checkout/login success rate). Only promote automatically via Argo Rollouts `AnalysisTemplate` (querying Prometheus/Datadog) once all SLO thresholds hold steady, and keep old ReplicaSet history (`revisionHistoryLimit`) briefly for instant rollback.',
    visuals: [
      {
        type: 'svg-diagram',
        title: 'Zero-Downtime Deployment Strategies Comparison Graph',
        diagramKey: 'k8s-deployment-strategies',
      },
    ],
  },
  {
    id: 'co-sap-4',
    topicSlug: 'kubernetes',
    experienceYears: 3,
    difficulty: 'Intermediate',
    is2026Trend: false,
    kind: 'architecture',
    focusArea: 'Real Interview · SAP',
    question: 'Can you perform a Blue-Green deployment inside the same Kubernetes namespace, and how do you execute and validate the cutover?',
    answer: 'Yes—run two separate Deployments in the same namespace (`app-blue` with label `slot: blue` and `app-green` with `slot: green`), plus a preview Service targeting `slot: green` for smoke tests and synthetic checks before live traffic hits it. Once `app-green` pods pass readiness probes and preview tests, patch the production Service selector from `slot: blue` to `slot: green` (or let Argo Rollouts manage `activeService` and `previewService` automatically), monitor error rates and latency, and keep `app-blue` warm briefly for instant one-command rollback.',
  },
  {
    id: 'co-wipro-1',
    topicSlug: 'incident-response',
    experienceYears: 4,
    difficulty: 'Advanced',
    is2026Trend: false,
    kind: 'troubleshooting',
    focusArea: 'Real Interview · Wipro',
    question: 'A HashiCorp Vault pod inside Kubernetes goes down and application pods cannot fetch secrets. How do you troubleshoot and prevent total outage?',
    answer: 'First verify Vault pod health (`kubectl describe pod`, `kubectl logs`), check whether Vault is sealed (`vault status` — unseal automatically via AWS KMS / Azure Key Vault Auto-Unseal rather than manual Shamir keys), and inspect Raft peer quorum and PVC storage health. Existing pods keep running if secrets are cached locally via Vault Agent Injector or synced to Kubernetes Secrets by External Secrets Operator (ESO), so always run Vault in a 3- or 5-node HA Raft cluster across AZs with KMS Auto-Unseal and PDBs.',
  },
  {
    id: 'co-wipro-2',
    topicSlug: 'docker',
    experienceYears: 2,
    difficulty: 'Intermediate',
    is2026Trend: false,
    kind: 'architecture',
    focusArea: 'Real Interview · Wipro',
    question: 'What concrete production problems are caused by oversized Docker images, and how do you shrink them systematically?',
    answer: 'Oversized container images slow down Kubernetes autoscaling and incident recovery (multi-minute node image pulls), inflate registry storage/egress costs, exhaust worker node ephemeral disks, and ship hundreds of unnecessary OS packages that expand CVE attack surface. Fix this using multi-stage Dockerfiles to separate compilers/SDKs from runtime binaries, switching to minimal Distroless or Alpine base images, adding a strict `.dockerignore`, combining `RUN` commands to clean package caches in the same layer, and inspecting layer bloat with `dive`.',
    visuals: [
      {
        type: 'svg-diagram',
        title: 'Multi-Stage Docker Build Image Footprint Graph',
        diagramKey: 'docker-multistage',
      },
    ],
  },
  {
    id: 'co-cisco-4',
    topicSlug: 'linux',
    experienceYears: 2,
    difficulty: 'Intermediate',
    is2026Trend: false,
    kind: 'scenario',
    focusArea: 'Real Interview · Cisco',
    question: 'Write a reliable shell script to copy `/nobackup` from one Linux VM to a remote server using an SSH key without interactive prompts.',
    answer: 'Prefer `rsync -avz --delete` over plain `scp` because `rsync` transfers only deltas, preserves permissions/timestamps, and resumes cleanly after network drops. Use `BatchMode=yes` so unattended cron/CI jobs fail fast instead of hanging on password prompts, and pre-populate `known_hosts` via `ssh-keyscan` instead of disabling host-key verification in production.',
    visuals: [
      {
        type: 'code',
        title: 'Automated SSH Directory Sync Script',
        content: `#!/usr/bin/env bash
set -euo pipefail

SRC_DIR="/nobackup/"
DEST_HOST="ubuntu@10.0.2.25"
DEST_DIR="/backup/ubuntu1/"
KEY_FILE="$HOME/.ssh/backup_ed25519"

rsync -avz --partial \\
  -e "ssh -i $KEY_FILE -o BatchMode=yes -o ConnectTimeout=10" \\
  "$SRC_DIR" "$DEST_HOST:$DEST_DIR"`,
      },
    ],
  },
];
