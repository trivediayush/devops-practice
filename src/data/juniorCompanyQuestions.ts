import type { QuestionItem } from '../types/qa';

/**
 * Junior DevOps interview bank (1–2 years).
 * Topics are adapted from publicly visible candidate reports and question collections.
 * Answers are original study explanations, not verbatim company answer keys.
 */
const TCS = 'https://www.glassdoor.com/Interview/Tata-Consultancy-Services-Interview-Questions-E13461.htm?filter.jobTitleExact=AWS%2FDevOps+Engineer';
const INFINITE = 'https://www.glassdoor.com/Interview/1-Explain-your-CI-CD-pipeline-design-Which-tools-did-you-use-and-why-2-How-do-you-create-a-Jenkins-pipeline-for-multi-e-QTN_8486947.htm';
const ACCENTURE = 'https://qualitythought.in/wp-content/uploads/2024/04/DevOps-Interview-QuestionS.pdf#page=6';
const REDDIT = 'https://www.reddit.com/r/devops/comments/1r98h8f/juniorr_devops_interview_experience_questions_i/';
const JUNIOR_GLASSDOOR = 'https://www.glassdoor.co.in/Interview/junior-devops-engineer-interview-questions-SRCH_KO0%2C22.htm';
const K8S_GLASSDOOR = 'https://www.glassdoor.com/Interview/devops-engineer-kubernetes-interview-questions-SRCH_KO0%2C26.htm';

const src = {
  tcs: [{ label: 'Glassdoor · TCS AWS/DevOps Engineer candidate questions', url: TCS }],
  infinite: [{ label: 'Glassdoor · Infinite Computer Solutions DevOps Engineer', url: INFINITE }],
  accenture: [{ label: 'Accenture interview-question collection (PDF, page 6)', url: ACCENTURE }],
  reddit: [{ label: 'Reddit · Junior DevOps candidate interview experience', url: REDDIT }],
  junior: [{ label: 'Glassdoor · Junior DevOps Engineer candidate reports', url: JUNIOR_GLASSDOOR }],
  k8s: [{ label: 'Glassdoor · DevOps/Kubernetes candidate reports', url: K8S_GLASSDOOR }],
};

export const JUNIOR_COMPANY_QUESTIONS: QuestionItem[] = [
  {
    id: 'junior-tcs-jenkins-01', topicSlug: 'ci-cd', experienceYears: 1, difficulty: 'Beginner',
    is2026Trend: false, kind: 'scenario', focusArea: 'Jenkins · Build Parameters',
    question: 'What is a parameterized build in Jenkins, and when would you use it?',
    answer: 'A parameterized build accepts values at run time instead of hard-coding them in the job. For example, define an ENVIRONMENT choice (dev, staging), a VERSION string, or a boolean RUN_TESTS parameter. Reference them in a Pipeline with params.ENVIRONMENT. Validate allowed values and never pass secrets as ordinary build parameters; use Jenkins Credentials for sensitive values. This lets one pipeline deploy a selected version to an approved environment while keeping the workflow repeatable.',
    companyTags: ['Tata Consultancy Services'], sources: src.tcs,
  },
  {
    id: 'junior-tcs-webhook-02', topicSlug: 'ci-cd', experienceYears: 1, difficulty: 'Beginner',
    is2026Trend: false, kind: 'scenario', focusArea: 'Git · Webhooks',
    question: 'What is a GitHub webhook, and how does it trigger a Jenkins build?',
    answer: 'A webhook is an HTTP callback sent by GitHub when an event such as a push or pull request occurs. Configure the repository webhook to point to the Jenkins endpoint, enable the matching GitHub integration/trigger in the job, and select the events to listen for. Jenkins receives the event and starts the job. Use HTTPS, a secret/token to validate the payload, restrict inbound access where possible, and avoid exposing an unauthenticated Jenkins controller.',
    companyTags: ['Tata Consultancy Services'], sources: src.tcs,
  },
  {
    id: 'junior-tcs-tfstate-03', topicSlug: 'terraform', experienceYears: 1, difficulty: 'Beginner',
    is2026Trend: false, kind: 'scenario', focusArea: 'Terraform · State',
    question: 'What is the Terraform state file, and why should it not be committed to Git?',
    answer: 'Terraform state maps resource addresses in configuration to real infrastructure objects and stores attributes Terraform needs for planning and updates. It can contain sensitive values, so do not commit it to source control. For a team, use a remote backend with access control, encryption, versioning and state locking (for example, an S3 backend with a supported lock mechanism). Keep credentials out of backend configuration and restrict who can read state.',
    companyTags: ['Tata Consultancy Services'], sources: src.tcs,
  },
  {
    id: 'junior-tcs-dockerfile-04', topicSlug: 'docker', experienceYears: 1, difficulty: 'Beginner',
    is2026Trend: false, kind: 'scenario', focusArea: 'Docker · Fundamentals',
    question: 'What is a Dockerfile? Name the instructions you use most often.',
    answer: 'A Dockerfile is a declarative set of instructions used by docker build to create an image. Common instructions are FROM (base image), WORKDIR (working directory), COPY (copy files), RUN (build-time command), ENV (environment variable), EXPOSE (document a port), USER (runtime identity), and CMD or ENTRYPOINT (container startup). Pin a maintained base-image version, use .dockerignore, avoid copying secrets, and run the application as a non-root user.',
    companyTags: ['Tata Consultancy Services'], sources: src.tcs,
  },
  {
    id: 'junior-tcs-k8s-05', topicSlug: 'kubernetes', experienceYears: 1, difficulty: 'Beginner',
    is2026Trend: false, kind: 'architecture', focusArea: 'Kubernetes · Core Objects',
    question: 'What are the main Kubernetes components, and what happens after you run kubectl apply?',
    answer: 'The control plane includes the API server, etcd, scheduler and controller manager. Worker nodes run kubelet, a container runtime and (depending on the networking implementation) kube-proxy or an equivalent dataplane. kubectl sends the desired object to the API server; admission and validation run, the state is persisted in etcd, controllers create or update dependent objects, the scheduler assigns unscheduled Pods to nodes, and kubelet asks the runtime to start containers.',
    companyTags: ['Tata Consultancy Services'], sources: src.tcs,
  },
  {
    id: 'junior-tcs-k8s-06', topicSlug: 'kubernetes', experienceYears: 1, difficulty: 'Beginner',
    is2026Trend: false, kind: 'architecture', focusArea: 'Kubernetes · Services',
    question: 'What are the common Kubernetes Service types, and when would you use each?',
    answer: 'ClusterIP exposes a stable virtual IP inside the cluster and is the default for internal service-to-service traffic. NodePort opens a port on each node and is mainly useful for simple access or environments without an integrated load balancer. LoadBalancer asks the cloud/provider integration to provision an external load balancer. ExternalName maps a Service name to a DNS name and does not proxy traffic. For HTTP routing by host or path, use an Ingress or Gateway API implementation.',
    companyTags: ['Tata Consultancy Services'], sources: src.tcs,
  },
  {
    id: 'junior-tcs-ingress-07', topicSlug: 'kubernetes', experienceYears: 2, difficulty: 'Intermediate',
    is2026Trend: false, kind: 'scenario', focusArea: 'Kubernetes · Ingress',
    question: 'What is Ingress in Kubernetes, and what else is required before an Ingress resource works?',
    answer: 'Ingress is an API object describing HTTP/HTTPS routing rules, commonly based on hostnames and URL paths. Creating the object alone does not implement routing: the cluster needs a compatible Ingress controller (for example, NGINX or a cloud load-balancer controller). The controller watches Ingress resources and configures the data plane. Also check DNS, the controller Service, TLS Secret/certificate, ingressClassName, and backend Service/port when debugging.',
    companyTags: ['Tata Consultancy Services'], sources: src.tcs,
  },
  {
    id: 'junior-infinite-pipeline-08', topicSlug: 'ci-cd', experienceYears: 1, difficulty: 'Beginner',
    is2026Trend: false, kind: 'architecture', focusArea: 'CI/CD · Pipeline Stages',
    question: 'Walk through a CI/CD pipeline you would build for a small application.',
    answer: 'On a pull request: checkout the commit, install pinned dependencies, run linting and unit tests, build the artifact or container image, scan dependencies/image, and publish test results. After merge, publish an immutable artifact tagged with the commit SHA, deploy automatically to a development environment, run smoke/integration tests, and promote the same artifact to staging and production. Put production behind an approval or change control where required. Keep credentials in the CI secret store and make deployment/rollback steps observable.',
    companyTags: ['Infinite Computer Solutions'], sources: src.infinite,
  },
  {
    id: 'junior-infinite-multienv-09', topicSlug: 'ci-cd', experienceYears: 2, difficulty: 'Intermediate',
    is2026Trend: false, kind: 'scenario', focusArea: 'Jenkins · Multi-environment',
    question: 'How would you deploy the same application to dev, staging and production from Jenkins?',
    answer: 'Use one parameterized Declarative Pipeline and separate environment configuration/credentials. Build and test once, publish an immutable artifact, then promote that exact artifact through dev and staging. Add environment-specific approval gates and restrict production deployment permissions. Do not rebuild a different image for each environment; inject non-secret configuration at deploy time and retrieve secrets from Jenkins Credentials or an approved secret manager. Record the artifact digest, approver and deployment result.',
    companyTags: ['Infinite Computer Solutions'], sources: src.infinite,
  },
  {
    id: 'junior-infinite-freestyle-10', topicSlug: 'ci-cd', experienceYears: 1, difficulty: 'Beginner',
    is2026Trend: false, kind: 'scenario', focusArea: 'Jenkins · Job Types',
    question: 'What is the difference between a Jenkins Freestyle job and a Pipeline job?',
    answer: 'A Freestyle job is configured mainly through the Jenkins UI with build steps and post-build actions. A Pipeline job defines stages and steps as code in a Jenkinsfile, which can be versioned with the application, reviewed, reused and tested. Freestyle can be suitable for a small legacy task; Pipeline is usually preferable for multi-stage CI/CD, approvals, parallel work and repeatable deployments.',
    companyTags: ['Infinite Computer Solutions'], sources: src.infinite,
  },
  {
    id: 'junior-infinite-failure-11', topicSlug: 'ci-cd', experienceYears: 2, difficulty: 'Intermediate',
    is2026Trend: false, kind: 'troubleshooting', focusArea: 'Jenkins · Failed Builds',
    question: 'A Jenkins pipeline that worked yesterday now fails. How do you investigate it?',
    answer: 'Start with the first failing stage and the exact error, not the final “pipeline failed” message. Compare the failing run with the last successful run: commit, agent image, tool versions, plugins, credentials, environment variables and external dependencies. Reproduce the failing command on the same agent where practical. Check agent disk space, permissions, network/DNS and credential expiry. Fix the cause, rerun the affected tests, and add a guard or alert if the failure can recur. Avoid blindly rerunning a deployment stage that may have partially changed production.',
    companyTags: ['Infinite Computer Solutions'], sources: src.infinite,
  },
  {
    id: 'junior-infinite-sonar-12', topicSlug: 'ci-cd', experienceYears: 1, difficulty: 'Beginner',
    is2026Trend: false, kind: 'scenario', focusArea: 'CI/CD · Code Quality',
    question: 'How do you integrate SonarQube into a Jenkins pipeline?',
    answer: 'Configure a SonarQube server and authentication token in Jenkins global tools/credentials, then run the scanner after checkout and build/test so it can analyze the source and coverage reports. Use withSonarQubeEnv in a Jenkinsfile and optionally wait for the Quality Gate result before allowing the pipeline to proceed. Store the token in Credentials, not in the Jenkinsfile. Explain which gate conditions your team uses (for example, new-code bugs, vulnerabilities and coverage) rather than assuming every warning should fail a build.',
    companyTags: ['Infinite Computer Solutions'], sources: src.infinite,
  },
  {
    id: 'junior-infinite-compose-13', topicSlug: 'docker', experienceYears: 1, difficulty: 'Beginner',
    is2026Trend: false, kind: 'scenario', focusArea: 'Docker · Compose',
    question: 'What is Docker Compose, and when would you use it?',
    answer: 'Docker Compose describes and runs a multi-container application from a YAML file. It is useful for local development and integration testing—for example, starting an API, database and cache with one command. Define services, networks, volumes, ports and health checks in compose.yaml, then use docker compose up -d and docker compose down. Compose is not a replacement for Kubernetes in a production cluster; it targets a different operational scale and feature set.',
    companyTags: ['Infinite Computer Solutions'], sources: src.infinite,
  },
  {
    id: 'junior-accenture-docker-14', topicSlug: 'docker', experienceYears: 1, difficulty: 'Beginner',
    is2026Trend: false, kind: 'scenario', focusArea: 'Docker · Runtime',
    question: 'How do you run multiple applications or containers at the same time on one Docker host?',
    answer: 'Run each application as its own container, giving each a unique name and avoiding host-port conflicts. Use separate Docker networks for communication and named volumes for data that must persist. For a repeatable multi-service local stack, define the services in Docker Compose. Check status with docker ps, logs with docker logs, and resource use with docker stats. Do not assume containers are isolated if they share host networking, privileged mode or sensitive mounts.',
    companyTags: ['Accenture'], sources: src.accenture,
  },
  {
    id: 'junior-accenture-jenkins-15', topicSlug: 'ci-cd', experienceYears: 1, difficulty: 'Beginner',
    is2026Trend: false, kind: 'scenario', focusArea: 'Jenkins · Docker Automation',
    question: 'How can Jenkins automate a Docker build and deployment?',
    answer: 'A typical pipeline checks out the source, runs tests, builds an image, tags it with the commit SHA, scans it, authenticates to a registry using stored credentials, and pushes the image. A deployment stage updates the target environment to that immutable image tag/digest and waits for health checks. Use a least-privilege registry identity, avoid embedding credentials in shell commands or logs, and keep production promotion behind the required approval.',
    companyTags: ['Accenture'], sources: src.accenture,
  },
  {
    id: 'junior-reddit-artifacts-16', topicSlug: 'ci-cd', experienceYears: 1, difficulty: 'Beginner',
    is2026Trend: false, kind: 'scenario', focusArea: 'GitLab CI · Artifacts',
    question: 'What are artifacts in GitLab CI/CD, and how are they different from a container image?',
    answer: 'A job artifact is an output file (for example, a test report, compiled package or coverage report) uploaded by a pipeline job so later jobs or users can download it. A container image is a packaged runtime filesystem stored in a container registry and used to start containers. Artifacts are commonly used to pass build outputs between pipeline stages; images are deployable runtime units. Set artifact paths and expiration deliberately, and do not publish secrets as artifacts.',
    companyTags: ['Community-reported · company not disclosed'], sources: src.reddit,
  },
  {
    id: 'junior-reddit-ci-tools-17', topicSlug: 'ci-cd', experienceYears: 1, difficulty: 'Beginner',
    is2026Trend: false, kind: 'scenario', focusArea: 'CI/CD · Tool Comparison',
    question: 'What is the difference between Git, GitHub Actions and GitLab CI/CD?',
    answer: 'Git is a distributed version-control system for tracking source changes. GitHub Actions is an automation/workflow service integrated with GitHub repositories. GitLab CI/CD is the pipeline system integrated with GitLab and commonly configured in .gitlab-ci.yml. Git stores and versions the code; Actions or GitLab CI execute automated workflows in response to events. Choose based on where the source lives, runner requirements, integrations, governance and team familiarity.',
    companyTags: ['Community-reported · company not disclosed'], sources: src.reddit,
  },
  {
    id: 'junior-reddit-proxy-18', topicSlug: 'networking', experienceYears: 1, difficulty: 'Beginner',
    is2026Trend: false, kind: 'scenario', focusArea: 'Networking · Reverse Proxy',
    question: 'What is a reverse proxy? Name a common use case in a DevOps environment.',
    answer: 'A reverse proxy accepts client requests and forwards them to one or more backend services. NGINX, HAProxy and Envoy are common examples. It can terminate TLS, route by hostname/path, load-balance requests, apply basic request limits and hide backend addresses. In an incident, check DNS, listener/port, TLS certificate, proxy routing and upstream health separately so you can identify whether the failure is at the edge or in the application.',
    companyTags: ['Community-reported · company not disclosed'], sources: src.reddit,
  },
  {
    id: 'junior-glassdoor-script-19', topicSlug: 'linux', experienceYears: 2, difficulty: 'Intermediate',
    is2026Trend: false, kind: 'scenario', focusArea: 'Bash · Process Monitoring',
    question: 'Write a Bash command or script to list processes using more than 400 MB of resident memory.',
    answer: 'A readable command is: ps -eo pid,comm,rss --no-headers | awk \'$3 > 400*1024 { printf "%s %s %.1f MiB\\n", $1, $2, $3/1024 }\'. ps reports RSS in KiB on common procps systems, so 400 MiB is 409600 KiB. For a reusable script, add a shebang, quote variables, handle an empty result, and document the unit. Confirm a suspicious process with ps -fp <PID> and pmap -x <PID> before taking action; high memory use alone is not a reason to kill it.',
    companyTags: ['Glassdoor candidate reports · company not individually attributed'], sources: src.k8s,
  },
  {
    id: 'junior-glassdoor-linux-20', topicSlug: 'linux', experienceYears: 1, difficulty: 'Beginner',
    is2026Trend: false, kind: 'troubleshooting', focusArea: 'Linux · Fundamentals',
    question: 'A Linux application is not responding. Which commands would you use first to inspect the host?',
    answer: 'Check service state with systemctl status <service> and recent logs with journalctl -u <service> -n 100 --no-pager. Inspect CPU/processes using top or ps aux --sort=-%cpu | head, memory with free -h, disk space/inodes with df -h and df -i, and listening sockets with ss -lntup. Check recent changes and application logs before restarting. State what each command is testing and use the evidence to narrow the fault.',
    companyTags: ['Junior DevOps candidate reports · companies vary'], sources: src.junior,
  },
  {
    id: 'junior-glassdoor-project-21', topicSlug: 'behavioral', experienceYears: 1, difficulty: 'Beginner',
    is2026Trend: false, kind: 'scenario', focusArea: 'Project Discussion',
    question: 'Explain a DevOps project you worked on. What did you personally build, operate or troubleshoot?',
    answer: 'Use a specific project rather than describing DevOps in general. State the application and deployment problem, your responsibility, the tools and workflow, one technical issue you personally investigated, the commands or evidence you used, the change you made, and how you verified the result. Be clear about what you owned versus what the team owned. If you have not used a tool in production, say so and describe a lab or learning project honestly.',
    companyTags: ['Junior DevOps candidate reports · companies vary'], sources: src.junior,
  },
  {
    id: 'junior-glassdoor-k8s-22', topicSlug: 'kubernetes', experienceYears: 1, difficulty: 'Beginner',
    is2026Trend: false, kind: 'troubleshooting', focusArea: 'Kubernetes · Pod Debugging',
    question: 'A Pod is stuck in CrashLoopBackOff. What commands do you run and what do you check?',
    answer: 'Start with kubectl get pods -n <namespace> and kubectl describe pod <pod> -n <namespace> to inspect status, events and the last termination reason. Read current and previous container output with kubectl logs <pod> -n <namespace> and kubectl logs <pod> -n <namespace> --previous. Check image/tag, command and arguments, environment variables, mounted ConfigMaps/Secrets, probes, permissions and resource limits. Fix the underlying cause, then verify readiness and stable restarts; deleting the Pod without understanding the reason usually only repeats the failure.',
    companyTags: ['DevOps/Kubernetes candidate reports · companies vary'], sources: src.k8s,
  },

  {
    id: 'junior-tcs-alb-23', topicSlug: 'aws', experienceYears: 1, difficulty: 'Beginner',
    is2026Trend: false, kind: 'scenario', focusArea: 'AWS · Load Balancing',
    question: 'What is an AWS load balancer, and when would you choose an Application Load Balancer?',
    answer: 'A load balancer distributes incoming connections or requests across healthy targets so one instance does not handle all traffic. An Application Load Balancer (ALB) operates at Layer 7 and supports HTTP/HTTPS host-based and path-based routing, TLS termination, and target-group health checks. A Network Load Balancer is Layer 4 and suits TCP/UDP/TLS workloads needing very high throughput or static IP addresses. Choose based on protocol, routing needs, performance and architecture; configure targets in multiple Availability Zones for resilience.',
    companyTags: ['Tata Consultancy Services'], sources: src.tcs,
  },
  {
    id: 'junior-tcs-tf-alb-24', topicSlug: 'terraform', experienceYears: 2, difficulty: 'Intermediate',
    is2026Trend: false, kind: 'scenario', focusArea: 'Terraform · AWS ALB',
    question: 'At a high level, how would you create an AWS Application Load Balancer using Terraform?',
    answer: 'Define or reference a VPC and at least two subnets in different Availability Zones, then create an aws_lb with type application and internal=false for a public ALB. Create an aws_lb_target_group with the application port and health-check path, an aws_lb_listener for HTTP or HTTPS, and an aws_lb_listener_rule if path/host routing is needed. Attach targets through aws_lb_target_group_attachment or an Auto Scaling Group. Add security-group rules narrowly, use ACM for TLS, run terraform fmt/validate/plan, review the plan, and apply through the team pipeline. Keep state remote and locked.',
    companyTags: ['Tata Consultancy Services'], sources: src.tcs,
  },
  {
    id: 'junior-tcs-pod-yaml-25', topicSlug: 'kubernetes', experienceYears: 1, difficulty: 'Beginner',
    is2026Trend: false, kind: 'scenario', focusArea: 'Kubernetes · YAML',
    question: 'Write a basic Kubernetes Pod YAML for an NGINX container and explain the important fields.',
    answer: 'A minimal manifest is:\napiVersion: v1\nkind: Pod\nmetadata:\n  name: nginx-demo\n  labels:\n    app: nginx\nspec:\n  containers:\n    - name: nginx\n      image: nginx:1.27\n      ports:\n        - containerPort: 80\n      resources:\n        requests:\n          cpu: 100m\n          memory: 64Mi\n        limits:\n          cpu: 500m\n          memory: 128Mi\nApply it with kubectl apply -f pod.yaml and inspect it with kubectl get pod and kubectl describe pod. apiVersion and kind identify the API object, metadata supplies its name/labels, and spec declares the container. In real applications, normally manage Pods through a Deployment rather than creating standalone Pods.',
    companyTags: ['Tata Consultancy Services'], sources: src.tcs,
  },
  {
    id: 'junior-reddit-ssl-26', topicSlug: 'networking', experienceYears: 2, difficulty: 'Intermediate',
    is2026Trend: false, kind: 'scenario', focusArea: 'TLS · Reverse Proxy',
    question: 'You have a Node.js service running in Docker on an EC2 instance. How would you enable HTTPS?',
    answer: 'A common design is to terminate TLS at an Application Load Balancer using an AWS Certificate Manager certificate, then forward traffic to the service over a private target port. Alternatively, run NGINX or Caddy as a reverse proxy and manage certificates with an approved ACME workflow. Ensure DNS points to the public entry point, allow only required inbound ports (normally 443), redirect HTTP to HTTPS, renew certificates automatically, and keep the application port private. Verify the certificate chain, hostname and expiry with a TLS client.',
    companyTags: ['Community-reported · company not disclosed'], sources: src.reddit,
  },
  {
    id: 'junior-reddit-ec2-lambda-27', topicSlug: 'aws', experienceYears: 1, difficulty: 'Beginner',
    is2026Trend: false, kind: 'scenario', focusArea: 'AWS · Compute',
    question: 'What is the difference between Amazon EC2 and AWS Lambda?',
    answer: 'EC2 provides virtual machines where you manage the operating system, runtime, scaling configuration and patching responsibilities. Lambda runs event-driven functions on a managed platform; AWS handles server provisioning and scales concurrent executions, while you supply code, configuration and permissions. EC2 suits long-running services or workloads needing OS control. Lambda suits short-lived event handlers, scheduled jobs and integrations. Consider execution limits, cold starts, networking, concurrency, cost patterns and operational requirements.',
    companyTags: ['Community-reported · company not disclosed'], sources: src.reddit,
  },
  {
    id: 'junior-reddit-lambda-cold-28', topicSlug: 'aws', experienceYears: 1, difficulty: 'Beginner',
    is2026Trend: false, kind: 'scenario', focusArea: 'AWS · Lambda',
    question: 'What is a cold start in AWS Lambda, and how can you reduce its impact?',
    answer: 'A cold start is the initialization work AWS performs when it creates a new execution environment before invoking a function. It can add latency while the runtime starts and code/dependencies initialize. Reduce it by keeping deployment packages small, avoiding unnecessary initialization, reusing SDK clients outside the handler, choosing an appropriate runtime and memory setting, and using Provisioned Concurrency for latency-sensitive workloads. Measure actual initialization duration before optimizing.',
    companyTags: ['Community-reported · company not disclosed'], sources: src.reddit,
  },
  {
    id: 'junior-reddit-cdn-29', topicSlug: 'networking', experienceYears: 1, difficulty: 'Beginner',
    is2026Trend: false, kind: 'scenario', focusArea: 'Networking · CDN',
    question: 'What is a CDN, and what types of content can it cache?',
    answer: 'A Content Delivery Network serves content from geographically distributed edge locations close to users, reducing latency and origin load. It can cache images, CSS, JavaScript, downloads, video segments and—when cache headers and rules permit—some API responses or HTML. Dynamic or personalized responses usually need careful cache keys and bypass rules to prevent one user receiving another user’s data. Set Cache-Control headers, invalidation/versioning and TTLs deliberately.',
    companyTags: ['Community-reported · company not disclosed'], sources: src.reddit,
  },
  {
    id: 'junior-reddit-git-migration-30', topicSlug: 'ci-cd', experienceYears: 2, difficulty: 'Intermediate',
    is2026Trend: false, kind: 'scenario', focusArea: 'Git · Repository Migration',
    question: 'How would you plan a migration from Bitbucket to a self-hosted GitLab instance?',
    answer: 'Inventory repositories, sizes, branches, tags, LFS objects, permissions, webhooks, deploy keys, CI variables and integrations. Pilot with a low-risk repository, mirror Git history, migrate issues/wiki if in scope, recreate access controls and secrets securely, and update CI runners/webhooks. Communicate a freeze window, take a final sync, validate commit/branch/tag counts and clone/build behavior, then switch developers to the new remote. Keep the old repository read-only for a defined rollback period.',
    companyTags: ['Community-reported · company not disclosed'], sources: src.reddit,
  },
  {
    id: 'junior-reddit-cron-31', topicSlug: 'linux', experienceYears: 1, difficulty: 'Beginner',
    is2026Trend: false, kind: 'scenario', focusArea: 'Linux · Scheduling',
    question: 'How do you schedule a script to run every two hours on Linux?',
    answer: 'Use cron with an entry such as 0 */2 * * * /opt/scripts/cleanup.sh. Edit the correct user crontab with crontab -e, use absolute paths because cron has a limited environment, make the script executable, and redirect output to a managed log or monitoring destination. Check the cron service and system logs if it does not run. Prevent overlapping executions with flock when a job may run longer than its interval, and set timezone expectations explicitly.',
    companyTags: ['Community-reported · company not disclosed'], sources: src.reddit,
  },
  {
    id: 'junior-reddit-artifacts-32', topicSlug: 'ci-cd', experienceYears: 1, difficulty: 'Beginner',
    is2026Trend: false, kind: 'scenario', focusArea: 'CI/CD · Artifacts',
    question: 'What is a build artifact, and why should the same artifact be promoted between environments?',
    answer: 'A build artifact is the output produced by a build, such as a package, binary or container image. Build it once from a specific commit, identify it with an immutable version or digest, test it, and promote that same artifact through dev, staging and production. Rebuilding separately for each environment can introduce differences and makes it harder to prove which code was deployed. Keep environment configuration separate from the artifact and retain provenance and test results.',
    companyTags: ['Community-reported · company not disclosed'], sources: src.reddit,
  },
  {
    id: 'junior-glassdoor-git-33', topicSlug: 'ci-cd', experienceYears: 1, difficulty: 'Beginner',
    is2026Trend: false, kind: 'scenario', focusArea: 'Git · Undo Changes',
    question: 'What is the difference between git revert and git reset?',
    answer: 'git revert creates a new commit that reverses the changes introduced by an earlier commit, so it is generally safe for shared branches. git reset moves the current branch reference and can change the index/working tree depending on --soft, --mixed or --hard. A hard reset can discard local work and rewrite history, so avoid using it on commits already shared with teammates unless the team has explicitly coordinated a history rewrite.',
    companyTags: ['Junior DevOps candidate reports · companies vary'], sources: src.junior,
  },
  {
    id: 'junior-glassdoor-monitor-34', topicSlug: 'monitoring', experienceYears: 1, difficulty: 'Beginner',
    is2026Trend: false, kind: 'scenario', focusArea: 'Monitoring · Metrics',
    question: 'Why do teams use monitoring tools such as Prometheus, Grafana or Zabbix?',
    answer: 'Monitoring collects metrics and health signals so teams can detect failures, understand trends and respond before users are heavily affected. Prometheus scrapes and stores time-series metrics, Grafana visualizes data and dashboards, and Zabbix provides infrastructure monitoring with agents and checks. A useful alert should identify a user-visible symptom, include context and a runbook, and avoid paging on every short-lived metric spike.',
    companyTags: ['Junior DevOps candidate reports · companies vary'], sources: src.junior,
  },
];
