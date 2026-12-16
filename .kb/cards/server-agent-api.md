---
title: API de l'agent du serveur et retours dans l'admin
slug: server-agent-api
status: done
updated: 2026-12-16
files:
  - src/routes/agent.ts
  - src/app.ts
symbols:
  - src/routes/agent.ts:agentAllowed
tests:
  - test/integration/agentApi.test.ts
---
## Purpose
L'agent de maintenance (infra agent/) lit les signalements et dépose ses constats ; l'admin les consulte, voit les demandes les plus fréquentes et suit chaque constat.

## Business rules
- /agent/* : en-tête X-Agent-Token comparé en temps constant à AGENT_TOKEN (32 caractères minimum ; sinon API coupée) ; refus = 404 ; route publique pour le JWT (auth middleware), Nginx la bloque depuis Internet.
- GET /agent/bugs : signalements ouverts (ou mis à jour depuis ?since), fil de messages, pseudo et race, indicateur analysed ; JAMAIS d'email ni d'IP.
- POST /agent/findings, PUT /agent/findings/{id} : l'agent ne change pas le statut (réservé à l'admin) ; thème mis en minuscules.
- /admin/agent/findings (filtre kind, status), /admin/agent/stats (thèmes d'amélioration classés par signalements distincts, constats rejetés exclus), PUT /admin/agent/findings/{id} {status} : middleware admin ; le jeton agent n'ouvre pas l'admin.

## Pitfalls
- Un AGENT_TOKEN de moins de 32 caractères coupe l'API, même si l'en-tête correspond.
