# Ashhar's portfolio

## Preview the portfolio and assistant

Use Node 22.12+ and run `npm ci`. Copy `.env.example` to `.env`, fill in `GROQ_API_KEY`, then run `npm run dev`. Open the localhost URL printed by Vite. The robot button appears after the intro on every profile. Restart Vite after changing the environment. Never use a `VITE_` prefix for a secret.

Keep `SEND_EMAIL=false` in development. Set it to `true` in production to email `ashhar.coder@gmail.com` when someone opens the site, including their IP address and approximate location. That flag does not control Groq alerts: a Groq 429 still emails the same address when `RESEND_API_KEY` or `SMTP_HOST`, `SMTP_USER`, and `SMTP_PASS` are set. Gmail needs an app password in `SMTP_PASS`. The same open does not send another visit email for 30 minutes.

## Deploy

Deploy the repository (not just `dist`) to Vercel with the Vite preset. Set `GROQ_API_KEY`, the email provider variables, and `SEND_EMAIL=true` in project environment variables and redeploy. The default model is `qwen/qwen3.8-27b`; optionally set `GROQ_MODEL` to another Groq chat model supporting JSON object responses. `/api/chat` is a Node function; the key is not sent to the browser. The existing GitHub Pages workflow publishes only static files and cannot run chat. `npm run preview` serves the production frontend with the local API for testing.

## How answers work

Each question is independent. Groq receives the question and the closest approved public portfolio passages, and selects up to three passages. Only validated passage IDs can produce answers; visitors never see raw model output. Keyword screening handles obvious unsafe inputs; the model checks scope, safety and relevance for remaining inputs. This reduces risk but does not guarantee perfect classification. The server caps input size, has a timeout, retries a Groq 429 once, and applies a per-instance request limit. Configure a deployment-wide rate limit on `/api/chat` and a provider budget before promoting the site widely. GitHub Pages publishes static files only, so chat and visit emails run on local Vite or Vercel, not on the Pages URL.

Run `node --test` for offline chat tests, `npm run lint` for lint checks, and `npm run build` for the production bundle.

## React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
