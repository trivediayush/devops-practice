import type { QuestionItem } from '../types/qa';

/**
 * Additional hands-on scenarios sourced from Prepare.sh's public DevOps question bank.
 * Answers are original interview-style runbooks; values and commands should be adapted
 * to the target distribution, service manager, and production change controls.
 */
const linuxScenarios: Array<{
  id: string; title: string; company: string; difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  scenario: string; answer: string;
}> = [
  {
    id: 'prep-linux-01', title: 'Managing High I/O Processes', company: 'Revolut', difficulty: 'Beginner',
    scenario: 'Users report slow file access and disk utilization is high. Identify the top I/O consumers and reduce the priority of non-critical work without starving databases or application services.',
    answer: 'I would first observe per-process I/O rather than guessing: run `sudo iotop -oPa` (or `pidstat -d 1`) and correlate the process with its command line using `ps -fp <PID>`. Check device saturation and latency with `iostat -xz 1`. For a non-critical backup or batch process, lower its I/O scheduling priority with `sudo ionice -c3 -p <PID>` (idle class); for a newly launched job use `ionice -c3 command`. Do not demote database writers, queues, or latency-sensitive services without owner approval. Recheck throughput and application latency, record the PID/command and before-after metrics, and fix the workload cause (unbounded backup concurrency, scans, or noisy logging). The idle class only receives I/O when the device has no competing I/O, and effectiveness depends on the scheduler/device stack.'
  },
  {
    id: 'prep-linux-02', title: 'Tracing Log File Writes', company: 'Bloomberg', difficulty: 'Beginner',
    scenario: 'The /var/log/messages file grows rapidly and threatens to fill the filesystem. Identify the process writing to it in real time and save process details plus the last 50 log lines.',
    answer: 'I would inspect growth and filesystem headroom with `stat /var/log/messages`, `watch -n1 ls -lh /var/log/messages`, and `df -h /var/log`. Attribute writers using `sudo lsof /var/log/messages` and, where available, `sudo auditctl -w /var/log/messages -p wa -k messages-write` followed by `ausearch -k messages-write`; `iotop -oPa` and `pidstat -d 1` help correlate active writes. Capture the process safely with `ps -fp <PID>` and recent context with `tail -n 50 /var/log/messages`, writing both to the requested report. On systems using rsyslog, rsyslogd may own the file while the noisy application is the source, so inspect journal entries and rsyslog rules rather than assuming the logger is the root cause. Fix the emitting service and verify logrotate policy; never simply delete an active log.'
  },
  {
    id: 'prep-linux-03', title: 'Port Conflict Resolution', company: 'Datadog', difficulty: 'Beginner',
    scenario: 'An application at /home/interview/server.sh fails to start because its required listening port may already be occupied.',
    answer: 'Read the exact startup error and determine the intended bind address/port from the script or config. Find the listener with `sudo ss -ltnp` or `sudo lsof -nP -iTCP:<PORT> -sTCP:LISTEN`, then inspect its owner using `ps -fp <PID>` and `systemctl status <unit>`. If it is a stale instance of the same app, stop it through its service manager; if it is a legitimate service, do not kill it—coordinate a port change or reverse-proxy mapping. Confirm the port is free with `ss`, run the script, and verify the expected socket and health endpoint. Avoid blind `kill -9`: it bypasses graceful cleanup and can corrupt state.'
  },
  {
    id: 'prep-linux-04', title: 'Diagnose Nginx CPU Bottleneck', company: 'Palantir', difficulty: 'Beginner',
    scenario: 'Nginx is sluggish and one worker consumes disproportionate CPU. Identify the highest-consuming nginx-owned PID and record it.',
    answer: 'Use `ps -u nginx -o pid,ppid,%cpu,%mem,stat,etime,cmd --sort=-%cpu` (adapt the service account if it is www-data) and confirm the top worker over multiple samples with `pidstat -u -p <PID> 1` or `top -H -p <PID>`. Save the selected PID exactly as required. Then inspect access/error logs, request rates, slow upstreams, worker_connections, and recent config changes; use `stub_status` or metrics to distinguish a hot request pattern from a stuck worker. Do not restart or kill a worker solely because it is busy. Validate Nginx configuration with `nginx -t` before any controlled reload and compare CPU, p95 latency, and 5xx rate afterward.'
  },
  {
    id: 'prep-linux-05', title: 'Handling Large Log Archives', company: 'Splunk', difficulty: 'Beginner',
    scenario: 'A multi-gigabyte access log cannot be comfortably opened or processed as one file. Split it into 100-line chunks in /tmp/log_parts without changing the original.',
    answer: 'Create the destination and split by line count with `mkdir -p /tmp/log_parts && split -l 100 -d -a 3 /var/log/app/access.log /tmp/log_parts/access_part_`. If the required naming convention is alphabetic, use `split -l 100 -a 2 /var/log/app/access.log /tmp/log_parts/access_part_` (GNU split defaults to alphabetic suffixes). Verify counts using `wc -l /tmp/log_parts/access_part_*` and compare the sum with `wc -l < /var/log/app/access.log`. For integrity, concatenate in lexical order and compare checksums when appropriate. Keep the source untouched; ensure enough free space and use a separate output directory to avoid overwriting previous analysis.'
  },
  {
    id: 'prep-linux-06', title: 'Validating DNS Consistency', company: 'SAP', difficulty: 'Beginner',
    scenario: 'Monitoring suggests inconsistent local name resolution. Add IPv4 and IPv6 host entries for example.local.',
    answer: 'First confirm whether the task is intentionally a local hosts override: inspect `getent hosts example.local`, `grep -n example.local /etc/hosts`, and `getent ahosts example.local`. Back up the file, then add one mapping per line: `198.51.100.42 example.local` and `2001:db8:85a3::8a2e:370:7334 example.local`. Avoid duplicate conflicting entries and preserve the existing hosts-file format. Validate with `getent ahostsv4 example.local` and `getent ahostsv6 example.local`. Explain that /etc/hosts affects only that machine and normally precedes DNS via the Name Service Switch configuration; it does not repair authoritative DNS or other hosts.'
  },
  {
    id: 'prep-linux-07', title: 'Temporary Route Configuration', company: 'Spotify', difficulty: 'Beginner',
    scenario: 'Reach 10.20.0.0/16 via 192.168.1.1 on veth0 temporarily, without persistent network configuration.',
    answer: 'Inspect routes and link state first: `ip route`, `ip addr show dev veth0`, and `ip route get 10.20.1.1`. Confirm the gateway is reachable on that interface, then add the volatile route with `sudo ip route add 10.20.0.0/16 via 192.168.1.1 dev veth0`. Verify using `ip route get 10.20.1.1` and a controlled connectivity test. If the route already exists, inspect it and use `ip route replace` only when replacement is intended. Linux `ip route` changes are runtime-only and generally disappear on reboot or network-manager reconfiguration; use the platform network configuration for a permanent route. Remove the temporary route with `ip route del 10.20.0.0/16` when no longer needed.'
  },
  {
    id: 'prep-linux-08', title: 'Analyzing Log Partition Usage', company: 'RedHat', difficulty: 'Intermediate',
    scenario: 'Log rotation appears broken and /var/log may be a separate constrained filesystem. Record its device, mount point, type, size, and utilization.',
    answer: 'Use `findmnt -T /var/log -o SOURCE,TARGET,FSTYPE,OPTIONS` to identify the filesystem actually backing the path, then `df -hT /var/log` for human-readable capacity and utilization. Compare with `df -hT /` to determine whether /var/log is separate. Check mount persistence and options in `/etc/fstab` (do not edit blindly), then inspect `sudo logrotate -d /etc/logrotate.conf` and the relevant file under /etc/logrotate.d. A separate small /var/log filesystem can fill while root has free space. Fix the retention/rotation or capacity issue, confirm services reopen rotated logs, and alert on both bytes and inode utilization.'
  },
  {
    id: 'prep-linux-09', title: 'Using Unmounted Partitions', company: 'RedHat', difficulty: 'Intermediate',
    scenario: 'Find a genuinely unused partition, format it ext4 with label data_extra, mount it at /mnt/test, and verify access.',
    answer: 'Treat formatting as destructive. Inventory devices with `lsblk -f`, `blkid`, `findmnt`, and `swapon --show`; exclude root, boot, EFI, swap, LVM/RAID members, encrypted devices, and anything with valuable signatures. Confirm ownership with the system owner and inspect the candidate device before proceeding. Only then run `sudo mkfs.ext4 -L data_extra /dev/<verified-partition>`, create `/mnt/test`, and mount by label using `sudo mount LABEL=data_extra /mnt/test`. Verify with `findmnt /mnt/test`, `df -hT /mnt/test`, and a write/read test. For persistence, add a UUID-based /etc/fstab entry only after validating it with `mount -a`; do not assume an arbitrary unmounted partition is safe to erase.'
  },
  {
    id: 'prep-linux-10', title: 'Debug SSH Lockout', company: 'TCS', difficulty: 'Intermediate',
    scenario: 'The dev account is locked out after reaching sshd authentication limits. Count today’s failures and set MaxAuthTries above that count.',
    answer: 'Confirm the host timezone and date first, then inspect the appropriate auth source: `journalctl -u sshd --since today` or `grep` the distro-specific /var/log/auth.log or /var/log/secure. Filter for failed authentication for the exact account and count only the current day; distinguish password failures from public-key failures and repeated log lines. Back up sshd_config, set a defensible `MaxAuthTries` value above the measured count in the correct effective configuration (including drop-ins), and validate with `sshd -t`. Keep the current admin session open, test a second SSH session, then reload sshd. Increasing this limit is not a substitute for fixing bad automation, credential stuffing, or PAM account lockout policy; apply rate limiting and key-based auth as appropriate.'
  },
  {
    id: 'prep-linux-11', title: 'Monitoring Process Ownership', company: 'HashiCorp', difficulty: 'Intermediate',
    scenario: 'Several teams share a host. Identify the username owning the largest number of processes, independent of CPU or memory.',
    answer: 'Count process owners rather than sorting resource metrics: `ps -eo user= | sort | uniq -c | sort -nr`. The first row is the highest process count; write only its username to the requested file, for example `ps -eo user= | sort | uniq -c | sort -nr | head -1 | awk \'{print $2}\' > /home/devops/solution.txt`. Validate the file contains one account. Explain that threads are not counted as separate processes by this command; if the requirement means tasks/threads, use `ps -eLf` and define the counting semantics first. Investigate unexpected process growth with cgroup/systemd unit ownership and per-user limits rather than terminating processes based only on count.'
  },
  {
    id: 'prep-linux-12', title: 'Detect Memory Leak by Monitoring RSS', company: 'New Relic', difficulty: 'Intermediate',
    scenario: 'A long-running Node.js process gradually consumes memory while CPU and disk I/O remain normal. Identify the leaking process using RSS trends and stop it as directed.',
    answer: 'Sample RSS over time rather than trusting one snapshot: `ps -C node -o pid,etimes,rss,%mem,cmd --sort=-rss` (RSS is KiB) and repeat with `watch` or `pidstat -r -p <PID> 60`. Correlate PID with its systemd unit/container and inspect heap/GC metrics or a heap profile if available. Check cgroup limits and OOM events as well. If the exercise explicitly requires termination, use `kill -TERM <PID>`, wait for graceful shutdown, and use SIGKILL only after a timeout and authorization. In production, drain traffic, capture diagnostics, restart under supervision, and fix the leak; monitor RSS slope and restart/OOM frequency to verify.'
  },
  {
    id: 'prep-linux-13', title: 'Fix Inode Exhaustion Issue', company: 'DeutscheBank', difficulty: 'Intermediate',
    scenario: 'File creation fails with ENOSPC although df -h shows free bytes. Save inode usage, locate the directory containing excessive small files, clean safely, and verify.',
    answer: 'Check inode capacity with `df -i`; 100% IUse% with free blocks indicates inode exhaustion. Locate the hot filesystem and count files by directory, for example `sudo find /var -xdev -printf \'%h\\n\' | sort | uniq -c | sort -nr | head`. Save the inode report and the selected directory path as requested. Inspect file age, owner, and application purpose before deletion; do not bulk-delete unknown spool, cache, or session files. Clean only disposable files using the owning application’s retention procedure, then verify `df -i` and test file creation. Add retention limits and inode alerts to prevent recurrence.'
  },
  {
    id: 'prep-linux-14', title: 'Real-Time Log Timestamping', company: 'Adobe', difficulty: 'Intermediate',
    scenario: 'Create an executable pipeline utility that appends a timestamp to each input line as it arrives.',
    answer: 'A portable Bash implementation is: `#!/usr/bin/env bash\nwhile IFS= read -r line || [[ -n "$line" ]]; do printf \'%s - %s\\n\' "$line" "$(date \'%Y-%m-%d %H:%M:%S\')"; done`. Save it as /usr/local/bin/timestamp.sh, set ownership appropriately, and run `sudo chmod 0755 /usr/local/bin/timestamp.sh`. Test with `printf \'one\\ntwo\\n\' | timestamp.sh` and verify one timestamp per line. Use `IFS= read -r` to preserve leading/trailing whitespace and backslashes; the final condition handles a last line without a newline. If strict sub-second ordering is required, use an ISO-8601 timestamp with timezone and higher precision.'
  },
  {
    id: 'prep-linux-15', title: 'Update Cloud Configs', company: 'Stripe', difficulty: 'Intermediate',
    scenario: 'Update all nested .conf files under /etc/app/envs: set multi_az=true and availability_zone to us-east-1a,us-east-1b while preserving unrelated settings.',
    answer: 'Inventory matching files first with `find /etc/app/envs -type f -name \'*.conf\' -print` and back them up or use version control. Apply targeted substitutions rather than rewriting whole files: `find ... -exec sed -i -E \'s/^[[:space:]]*multi_az[[:space:]]*=[[:space:]]*false/multi_az = true/; s/^[[:space:]]*availability_zone[[:space:]]*=.*/availability_zone = "us-east-1a,us-east-1b"/\' {} +`. Validate each file with the application’s config parser and review the diff. This assumes the keys occur once and the format is simple key/value; use a proper HCL/TOML/YAML parser if syntax or comments/duplicate keys matter. Roll out through the normal config deployment path and confirm both zones are valid for the selected region.'
  },
  {
    id: 'prep-linux-16', title: 'Upload-Safe File Partitioning', company: 'GoDaddy', difficulty: 'Intermediate',
    scenario: 'Find files larger than 1 MiB under /tmp/app and create 1 MiB chunks beside each original, preserving the originals.',
    answer: 'Use byte units explicitly: `find /tmp/app -type f -size +1M -print0` and process each path safely (NUL delimiters handle spaces/newlines). For each file, run GNU `split -b 1M -a 2 --numeric-suffixes=0 --additional-suffix=.part <file> <file>.part_` or the requested alphabetic suffix variant; confirm the generated parts are no larger than 1 MiB with `stat`. Keep the source untouched and avoid recursively splitting the newly generated chunks by building the input list before writing. Verify reconstruction by concatenating parts in suffix order and comparing `sha256sum` with the original. Note that 1 MB decimal and 1 MiB binary differ; follow the platform’s exact limit.'
  },
  {
    id: 'prep-linux-17', title: 'Fix Port Exhaustion for High-Speed Scraper', company: 'X', difficulty: 'Intermediate',
    scenario: 'A systemd web-scraper reports connection failures despite working network connectivity. Determine the exhausted kernel networking resource and tune it appropriately.',
    answer: 'Start with `systemctl status web-scraper`, `journalctl -u web-scraper`, and socket-state counts via `ss -s` and `ss -tan state time-wait | wc -l`. Inspect ephemeral port range (`sysctl net.ipv4.ip_local_port_range`), TIME_WAIT accumulation, file descriptor limits, and conntrack capacity if NAT/firewall tracking is involved. Confirm the actual failure (EADDRNOTAVAIL, EMFILE, or conntrack table full) before changing a kernel parameter. For ephemeral-port pressure, consider connection pooling/keep-alive and a carefully sized local port range; do not blindly enable tcp_tw_reuse or alter TIME_WAIT semantics. Persist approved sysctl changes under /etc/sysctl.d/, apply with sysctl --system, then validate connection success and monitor socket states.'
  },
  {
    id: 'prep-linux-18', title: 'Forward Traffic Between Ports', company: 'DigitalOcean', difficulty: 'Intermediate',
    scenario: 'A service listens only on 127.0.0.1:8080. Make TCP port 8081 redirect to 8080 for both inbound and local-origin traffic without restarting the app.',
    answer: 'Verify the listener using `ss -ltnp | grep 8080`. Because it binds loopback only, external traffic redirected to 127.0.0.1 can reach it only if the NAT rules and host routing permit the path. Add a NAT PREROUTING redirect for inbound traffic and an OUTPUT redirect for local clients: `iptables -t nat -A PREROUTING -p tcp --dport 8081 -j REDIRECT --to-ports 8080` and `iptables -t nat -A OUTPUT -p tcp -d 127.0.0.1 --dport 8081 -j REDIRECT --to-ports 8080`. Ensure filter rules allow the translated flow, test from localhost and a remote host, and inspect counters with `iptables -t nat -vnL`. Persist using the distro’s iptables-persistent/firewall mechanism; `iptables-save` prints rules but does not by itself guarantee reboot persistence. Also note REDIRECT sends traffic to the local host, not to an arbitrary remote destination.'
  },
  {
    id: 'prep-linux-19', title: 'Rapid Disk Growth on /var', company: 'Ebay', difficulty: 'Advanced',
    scenario: '/var is at 92% and growing. Produce the ten largest files, identify processes holding them open, and check logrotate coverage.',
    answer: 'Confirm the mount and trend with `df -hT /var` and `du -xhd1 /var | sort -h`. List large regular files without crossing filesystem boundaries: `sudo find /var -xdev -type f -printf \'%s %p\\n\' | sort -nr | head -10`, then format sizes with `numfmt --to=iec`. Check open handles using `sudo lsof <path>` or `sudo lsof +L1` for deleted-but-open files. Inspect applicable logrotate stanzas with `grep -R <log-path> /etc/logrotate.conf /etc/logrotate.d` and dry-run using `logrotate -d`. Save each report as requested. Never truncate database files or active logs blindly; coordinate application log reopen or safe rotation, reclaim package/cache space only by supported tools, and validate free space after remediation.'
  },
  {
    id: 'prep-linux-20', title: 'Manage Service Failure Recovery', company: 'Apple', difficulty: 'Advanced',
    scenario: 'Create check_app.service for a failing script, restart after failure every five seconds, and stop after three restarts within sixty seconds.',
    answer: 'Create a systemd unit with `Type=oneshot` only if the script is a finite job, or `Type=simple` if it is a long-running process. For a process expected to remain active, set `ExecStart=/usr/local/bin/check_app.sh`, `Restart=on-failure`, `RestartSec=5s`, `StartLimitIntervalSec=60s`, and `StartLimitBurst=3` (the exact start-limit directives belong in the [Unit] section on current systemd). Run `systemd-analyze verify /etc/systemd/system/check_app.service`, then `systemctl daemon-reload`, `systemctl enable --now check_app.service`, and inspect `systemctl status` plus `journalctl -u check_app.service`. Start-limit semantics count starts in the configured interval, so verify the intended number of attempts in the target systemd version. Reset a tripped limit with `systemctl reset-failed` after fixing the cause.'
  },
  {
    id: 'prep-linux-21', title: 'Nginx Rate Limit Calculation', company: 'Cloudflare', difficulty: 'Advanced',
    scenario: 'Count requests by client IP in the Nginx access log, calculate (sum of top three counts / 3) * 0.8, configure limit_req_zone, and validate.',
    answer: 'Parse the client address field from the configured log format rather than assuming every log begins with $remote_addr. For the standard combined format, use `awk \'{print $1}\' /var/log/nginx/access.log | sort | uniq -c | sort -nr | head -3`. Sum those three counts and apply the specified formula; round to a valid positive integer rate because Nginx rate syntax expects a rate such as `7896r/s` or `100r/m`. Add `limit_req_zone $binary_remote_addr zone=app_limit:10m rate=<calculated>r/s;` in the http context, then apply `limit_req zone=app_limit burst=<measured-burst> nodelay;` in the relevant server/location block. Run `nginx -t` before reload. A total-log count is not inherently a per-second rate; explain the measurement window and treat this exercise formula as a requested heuristic, not a production-safe rate without time-normalized traffic analysis.'
  },
  {
    id: 'prep-linux-22', title: 'Automated Archive and Retention', company: 'Microsoft', difficulty: 'Advanced',
    scenario: 'Build /usr/local/bin/backup_etc.sh accepting a destination, archive /etc daily as etc-backup-YYYY-MM-DD.tar.gz, delete backups older than seven days, and schedule 02:00.',
    answer: 'Use strict shell handling and validate the argument: `#!/usr/bin/env bash\nset -euo pipefail\n[[ $# -eq 1 && -n "$1" ]] || { echo "Usage: $0 BACKUP_DIR" >&2; exit 2; }\ndest=$1; install -d -m 0750 "$dest"\narchive="$dest/etc-backup-$(date +%F).tar.gz"\ntar -C / -czf "$archive" etc\nfind "$dest" -maxdepth 1 -type f -name \'etc-backup-*.tar.gz\' -mtime +7 -delete`. Make it executable and test archive contents with `tar -tzf`. Schedule with root’s crontab: `0 2 * * * /usr/local/bin/backup_etc.sh /backups/etc/ >>/var/log/backup-etc.log 2>&1`. Consider same-day overwrite behavior, disk capacity, backup encryption/off-host replication, and restore testing; local retention is not a disaster-recovery strategy.'
  },
  {
    id: 'prep-linux-23', title: 'Trace Process Service Ownership', company: 'NVIDIA', difficulty: 'Advanced',
    scenario: 'Create /home/devops/trace_service.sh that accepts a PID and reports its owning systemd unit, full service status, and last twenty journal entries.',
    answer: 'Validate the PID argument and existence first. Resolve the unit with `systemctl status <PID> --no-pager` or inspect the cgroup path under `/proc/<PID>/cgroup`; systemd versions expose PID-to-unit lookup through `systemctl status PID`. Extract the unit carefully (do not parse localized human output if a machine-readable property is available), then run `systemctl status "$unit" --no-pager` and `journalctl -u "$unit" -n 20 --no-pager`. Handle unmanaged processes, transient scopes, containers, and permission errors explicitly. The script should quote variables, reject non-numeric PIDs, and avoid assuming that every process belongs to a persistent .service unit. Verify with a known systemd-managed PID and compare the result to `systemctl status <PID>`.'
  }
];

export const PREPARE_SH_QUESTIONS: QuestionItem[] = linuxScenarios.map((item, index) => ({
  id: item.id,
  topicSlug: 'linux',
  question: `[${item.company}] ${item.title} — ${item.scenario}`,
  answer: item.answer,
  experienceYears: item.difficulty === 'Beginner' ? 1 : item.difficulty === 'Intermediate' ? 2 : 4,
  difficulty: item.difficulty,
  is2026Trend: false,
  kind: item.difficulty === 'Advanced' ? 'troubleshooting' : 'scenario',
  focusArea: `Prepare.sh · Linux · ${item.company} · ${item.title}`,
  followUps: [
    { question: 'How would you verify the fix and prove it did not introduce a regression?', answer: 'Capture a baseline, run the exact validation command, compare service health and user-facing metrics, and monitor the relevant resource over a representative interval. Record the change and rollback path.' },
    { question: 'What would you change before applying this procedure on a production host?', answer: 'Confirm ownership and blast radius, take a backup or snapshot where appropriate, test in staging, use the service manager and approved change process, preserve an active recovery session, and define rollback criteria.' }
  ]
}));
