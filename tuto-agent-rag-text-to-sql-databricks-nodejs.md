# Tutoriel Agent IA Hybride RAG + Text-to-SQL (Databricks NovaRetail + Ollama)

Ce projet montre comment construire un assistant conversationnel Node.js qui décide automatiquement entre :

- **RAG** pour la documentation métier et les définitions indexées
- **Text-to-SQL** pour des chiffres en temps réel sur Databricks
- **Both** lorsque la question nécessite à la fois du contexte et des chiffres
- **None** pour les salutations ou les sujets hors scope

## Structure du projet

- `package.json` : scripts et dépendances
- `.env.example` : configuration Databricks et Ollama
- `src/config.js` : configuration unifiée
- `src/databricks/client.js` : connexion et exécution SQL Databricks
- `src/rag/` : modules RAG (embeddings, retriever, réponse)
- `src/sql/` : pipeline Text-to-SQL et schéma
- `src/agent/` : router, outils et orchestrateur de l'agent
- `src/chat/` : interface CLI et serveur web
- `scripts/` : génération d'index et de schéma
- `data/` : index RAG et schéma SQL générés

## Installation

```powershell
cd "c:\Users\Watti\Desktop\cours\AGENT"
npm install
copy .env.example .env
```

Remplissez `.env` avec votre configuration Databricks et Ollama.

## Génération des données

```powershell
npm run index      # génère data/index.json
npm run schema     # génère data/schema.json
```

Ou pour index local sans Databricks :

```powershell
npm run index:local
```

## Exécution

```powershell
npm run chat   # agent CLI
npm run serve  # interface web sur http://localhost:3002
```

## Notes

- Le routeur utilise Ollama pour choisir entre `rag`, `sql`, `both` et `none`.
- Le module RAG fait une recherche vectorielle locale dans `data/index.json`.
- Le module SQL génère et exécute des requêtes `SELECT` sur Databricks.
- L'orchestrateur fusionne les réponses quand nécessaire.

## Améliorations possibles

- Remplacer le routeur par un tool-calling natif
- Ajouter la correction auto de SQL en cas d'erreur
- Remplacer `sessions` mémoire par Redis/SQLite pour multi-utilisateurs
- Automatiser la régénération de l'index
