# AI Platform Used

## Tools

| Tool | Role in this assessment |
|------|-------------------------|
| **Grok (xAI)** | Primary pair-programmer for architecture, MERN auth implementation, deployment docs, and Shotkut audit structure |
| ChatGPT / Claude / Copilot | Encouraged by the assignment; same workflow pattern applies |

## How AI was used

1. **Planning** — Break assessment into auth baseline, deploy targets, and QA/SEO report  
2. **Scaffolding** — Express route/controller layout; React pages and AuthContext  
3. **Security design discussion** — access vs refresh storage, httpOnly cookies, rotation  
4. **Debugging guidance** — CORS + cookies cross-origin, Axios interceptors  
5. **Documentation** — README / ARCHITECTURE / audit report drafts  
6. **SEO/QA framing** — How to phrase reproducible bugs without overclaiming  

## What I owned manually

- Final token design choices (memory access token + httpOnly refresh + DB hash + rotation)  
- Project structure on `D:\mern-auth-assessment`  
- Review of all generated code for consistency  
- Env separation (`.env` vs `.env.example`)  
- Audit claims limited to verified HTTP/HTML observations  
- Deploy account setup (Atlas / Render / Vercel) and secrets  

## Prompt transcript

Copy this chat (and any follow-ups) into a **public Google Doc** and submit that link as required:

> **Prompt Transcript (Google Doc):** _paste your public doc link here_

Tip: In the doc, keep headings like:

1. Initial assignment paste  
2. Architecture decisions  
3. Error / fix iterations  
4. SEO audit prompts  
5. Deploy troubleshooting  

Do **not** include secrets (JWT keys, Atlas passwords) in the public transcript.
