---
title: Signalements de bug (joueur ↔ équipe)
slug: bug-reports
status: done
updated: 2026-12-02
files:
  - src/routes/bugReports.ts
  - src/lib/security.ts
  - src/app.ts
symbols:
  - src/routes/bugReports.ts:sniffImage
tests:
  - test/integration/bugReports.test.ts
---
## Purpose
Un joueur signale un bug avec des captures ; l'équipe le lit, lui répond, le clôt.

## Business rules
- POST /reports : description 10..4000, contexte libre (personnage, position, écran, navigateur), personnage du compte seulement, 3 images max ; type réel lu sur les octets (JPEG / PNG / WebP, sinon 400), 2 Mo décodés max (413) ; débit 5 / h / compte.
- GET /reports (les siens : statut, images, messages, `unread` = réponses de l'équipe après son dernier passage ; total `unread`), GET /reports/{id} (marque lu), POST /reports/{id}/messages (refusé si clos, débit 20 / 10 min).
- GET /reports/images/:id : binaire, à l'auteur ou à l'équipe seulement (404 sinon) ; `nosniff`.
- Équipe (rôle mod / admin relu en base, 403 sinon) : GET /mod/bugs (ouverts par défaut, nouveaux d'abord ; `?status=closed|all`), GET /mod/bugs/{id} (premier passage → statut « seen », `seen_at`), POST /mod/bugs/{id}/messages, PUT /mod/bugs/{id} {status: seen | closed}.
- Le signalement d'autrui répond 404 (jamais 403 : on ne révèle pas son existence).

## Gotchas
- Images en base64 dans le JSON : nginx (infra, et la pile de test) doit accepter 10 Mo (`client_max_body_size`) ; défaut 1 Mo → 413.

## Tests
`test/integration/bugReports.test.ts`.
