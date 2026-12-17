# DevOps Interview Handbook

Static website, no build step, no database, no server code.
Works on mobile and desktop, supports dark mode, works offline after first visit.

## Test locally (pick one)
**Python (easiest):** `cd` into this folder, then `python3 -m http.server 8080` and open http://localhost:8080
**Node:** `npx serve .` or `npx http-server -p 8080`
**Windows:** double-click `start-windows.bat`. **Mac/Linux:** `./start.sh`
**On your phone:** run the server, find your PC's IP (e.g. 192.168.1.20) and open http://192.168.1.20:8080 on the same Wi-Fi.

Do not open index.html by double-click for the final test; use a server (offline mode needs http).

## Host it
Upload all files and folders to your web root (keep the structure).

**Nginx**
```
server {
  listen 80; server_name interview.yourdomain.com;
  root /var/www/devops-handbook; index index.html;
  location / { try_files $uri $uri/ /index.html; }
  location ~* \.(css|js|svg)$ { expires 7d; }
  location = /sw.js { add_header Cache-Control "no-cache"; }
}
```
Then: `sudo certbot --nginx -d interview.yourdomain.com` for HTTPS (needed for "Add to Home Screen" and offline mode).

**Apache:** copy to /var/www/html/ (or a vhost DocumentRoot). No extra config needed.

## Update content
Questions live in `data/data.js` (JSON assigned to `window.DATA`). Add objects to a topic's `qa` array:
`{"id":999,"cat":"Docker","lvl":"Junior","q":"Question","a":"Answer sentence one. Sentence two."}`
Each sentence becomes a numbered step. After editing, bump `V` in `sw.js` (e.g. v2) so phones get the new data.


## Junior DevOps interview bank (1–2 years)

An additional junior-level bank is maintained in `src/data/juniorCompanyQuestions.ts` and loaded by `src/data/catalog.ts`. It adds practical questions across Jenkins/CI/CD, Docker, Kubernetes, Terraform, AWS, Linux, networking, Git, monitoring and project discussion.

Each question can include:
- `companyTags`: company or anonymous/community attribution from the cited interview report.
- `sources`: clickable public source label and URL.
- `experienceYears` and `difficulty`: expected preparation level.

**Source attribution note:** candidate reports are anecdotal and may be incomplete. Company tags mean that a topic/question family was reported in a public interview source; they do not guarantee identical wording, a current hiring rubric, or an official company answer. Answers in this repository are original study explanations written for practice. Anonymous/community questions are explicitly labelled as such.

The uploaded *DevOps Interview Preparation Guide | 5 Years Experience* was also used as a topic-coverage reference. Its fundamentals and operational scenarios are suitable for junior practice, while senior architecture/leadership expectations should be treated as stretch material rather than a 1–2 year baseline.

## Files
index.html, css/style.css, js/app.js, data/data.js, sw.js, manifest.json, icons/icon.svg
