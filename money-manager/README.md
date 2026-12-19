# MoneyManager — pilotage financier personnel (Maroc, MAD)

Application web **locale** (aucune donnée envoyée sur Internet) : Next.js 16 · React 19 · TypeScript · Tailwind 4 · Recharts · Zustand · IndexedDB · Vitest.

## Lancer
```bash
npm install
npm run dev        # http://localhost:3000
npm test           # 25 tests (crédits, impôt, placements, trésorerie, scénarios, import)
npm run build      # export statique dans out/  →  npm start
```

## Pages
Tableau de bord · Salaire & revenus · Budget mensuel · Épargne & placements · Projet Moubina · Projet Boreal · Crédits & endettement · Planificateur · Hypothèses · Données & sauvegarde.

## Architecture
```
src/lib/finance/      ← cœur de calcul pur (sans React), testé
  types.ts            modèle de données unique (AppData)
  defaults.ts         données initiales (modifiables dans l'app)
  tax.ts              CNSS/AMO/CIMR, frais pro, barème IR par année, net depuis brut
  loan.ts             mensualité, échéancier, CRD, coût total, TEG, remboursement anticipé
  placements.ts       DAT / carnet / OPCVM : intérêts bruts, retenue, net
  treasury.ts         moteur de projection mensuelle (poches, crédits, échéances, alertes)
  scenarios.ts        scénarios de crédit A/B/C/D + règle du scénario le plus prudent
src/store/useStore.ts état Zustand, persistance IndexedDB, historique annulable (40 entrées)
src/lib/io.ts         import CSV/Excel validé (zod), export Excel/PDF, sauvegarde JSON chiffrable (AES-GCM)
src/app/*             une page par module ; toutes lisent/écrivent le même AppData
```
Principes : une seule source de vérité (les versements d'épargne ne sont saisis que dans le budget ; le « reste disponible » est calculé), hypothèses centralisées (page Hypothèses), chaque simulation affiche ses formules, statuts réel / estimé / prévisionnel cliquables.

## Hypothèses à vérifier (non officielles)
Barème IR 2026 (6 tranches, 37 % max, déduction 27 400), frais pro 25 % plafonnés à 35 000 DH/an, retenue sur intérêts 30 %, plafond d'endettement 40 %, assurance et frais de crédit : **valeurs par défaut prudentes à confirmer** (DGI, loi de finances, Attijariwafa Bank). La réforme IR 2027 annoncée n'est pas intégrée : modifiez le barème 2027 si elle est votée.
