# Project Blueprint: Rice Yield Estimator (CS 105 ML Final Project)

Read this file first in every chat or IDE session. It holds decisions and rules, not implementation details. If this file is silent on something, ask instead of assuming. Everything here applies to every model that reads it.

## 1. Snapshot

- Project: a machine learning model deployed inside a web app. Deadline: December 7, 2026. Presentations: December 8 to 11, 2026.
- Dataset: S2 Rice Yield, Western Visayas (instructor-provided, synthetic). 2,000 rows, 15 columns. File: `data/S2_rice_yield_western_visayas.csv`.
- Task: regression. Target: `yield_tons_per_ha`.
- Inputs (13): `province`, `season`, `farm_area_ha`, `rice_variety`, `irrigation`, `rainfall_mm`, `avg_temp_c`, `fertilizer_kg_per_ha`, `soil_ph`, `pest_damage_index`, `typhoons_in_season`, `farmer_experience_yrs`, `mechanized`. `farm_id` is only an identifier and is dropped.
- Data notes: `fertilizer_kg_per_ha` and `soil_ph` each have 60 missing values. All other columns are complete. Guimaras (93 rows) and Traditional rice (272 rows) are thin groups, to be mentioned in the bias discussion.
- Framing: a "what-if" yield estimator. Users enter expected conditions and receive an estimated yield in tons per hectare. It is not a true forecast, because several inputs are only known after the season.
- Users: primary are agriculture technicians and extension workers. Secondary are farmers and cooperatives.
- Planned algorithms: Linear Regression (baseline), Random Forest, Gradient Boosting. The final model is chosen by validation results only.
- Stack: React and Tailwind CSS frontend, Python API backend, and a saved model file produced by the notebook.

## 2. Decision status

Decided: dataset, regression task, what-if framing, web platform, React with Tailwind CSS, Python backend, strict MSC, the coding rules in sections 8 and 9, and the database deferred until the core app works.

Open (do not treat as decided):

- Whether `fertilizer_kg_per_ha` and `soil_ph` are optional in the form, with typical values filled in by the model.
- Backend framework (FastAPI is the suggestion).
- Frontend build tool (Vite is the suggestion).
- Exact language and library versions, to be recorded in section 12 during Phase 1.
- Hosting providers.

## 3. Non-negotiable requirements

- The app shows a visible educational-use notice: predictions are not for real agricultural, academic, disaster, financial, or medical decisions.
- No data leakage. The test set is held out and used once for final evaluation.
- At least 3 algorithms, one of them a simple baseline. Use k-fold cross-validation with k of at least 5, or a train/validation/test split.
- Report on the test set: MAE, RMSE, R-squared, and a predicted-vs-actual plot.
- At least 5 EDA visualizations with interpretation. Handle missing values, outliers, encoding, and scaling.
- Provide feature importance and a per-prediction explanation.
- Save the model together with its preprocessing pipeline so the app applies identical transformations.
- App minimum: input form with validation (ranges, required fields, types), a plain-language result, an explanation of the prediction, an About the Model page (algorithm, dataset source, test performance), friendly error handling with no raw stack traces, and a live public link.
- AI use is disclosed in an AI Use Statement in the report, including the prompts used. Every member must be able to explain all code.
- Discuss ethics, bias, and privacy. Do not collect personal data without consent (RA 10173).

## 4. Scope

Required: everything in section 3. Bonus, only after the core app works: database-backed prediction history, user accounts, CSV batch prediction, dashboard charts, a retraining module, dark mode and accessibility features.

## 5. Architecture

- Notebook (`notebooks/`): EDA through final evaluation. Exports the saved pipeline and a metadata file.
- Artifacts (`backend/artifacts/`): the saved pipeline plus metadata (feature names, allowed ranges, test metrics, feature importance). The backend never retrains.
- Backend: loads the artifacts once at startup, exposes a prediction endpoint and a model-info endpoint, and validates all input again.
- Frontend: form, result, explanation, About page, loading states, and error states.
- Flow: form, JSON request, controller, service, pipeline, JSON response, result page.

## 6. Folder structure (high level)

```
project-root/
  AGENTS.md
  data/
  notebooks/
  docs/
  backend/
    artifacts/
    controllers/
    services/
    models/
    requirements.txt
  frontend/
    src/
      pages/
      components/
      hooks/
      services/
      utils/
      config/
```

## 7. Notebook-to-backend contract

To be written in Phase 7. Fixed now: JSON field names are snake_case and identical to the dataset column names. Allowed ranges come from the metadata file, never hard-coded. The response carries the estimate, a typical error range, and the explanation.

## 8. Agent working rules

- Provide code only as separate markdown artifacts that the user copies manually.
- Never modify, create, rename, or delete project files. Viewing files is allowed.
- Never act beyond the scope of the instruction. If something outside the scope looks wrong, report it and do not fix it.
- Never run terminal commands or executables without asking permission first, and say what the command does.
- When asked to write or update files, give a clear step-by-step guide that assumes no prior knowledge.
- Every artifact states the exact file path and whether the file is new or replaced. Prefer whole-file replacements over fragments.
- Never handle errors silently.
- If this blueprint is silent or unclear, ask instead of assuming.

## 9. Coding standards

All code:

- No comments in any form, including docstrings. Express meaning through clear names and small single-purpose functions.
- Modern, stable versions only, pinned exactly and recorded in section 12. Never upgrade silently.
- Configuration through environment variables. No hard-coded URLs or secrets.
- One responsibility per function and per file.
- Errors are never silent. No empty catch or except blocks, and no handling that only logs. Every failure gives the user a clear, friendly message that says what happened: which field is wrong and why for validation, an unreachable-server message for network faults, and a generic message with a retry option for server faults. Show a loading state during requests. Technical details are logged on the server only. If the model artifact is missing, the server refuses to start with a clear message.
- Git: small commits with clear messages, with every member's work visible in the history.

Python (backend and notebook):

- snake_case for functions, variables, files, and modules. PascalCase for classes. UPPER_SNAKE_CASE for constants.
- Type hints on every function.
- Strict MSC with one responsibility per layer and no layer skipping:
  - Controllers handle HTTP only: parse the request, call a service, return the response, and translate errors into status codes.
  - Services hold the prediction and explanation logic, kept as separate services. They have no HTTP knowledge and no direct file access.
  - Models hold the input and output schemas and the loader for the saved artifacts.
- Error handling is centralized in one place.
- Notebook: fixed random seed, split the data before fitting anything, preprocessing built as a pipeline fitted on training data only, explanations written in markdown cells.

JavaScript and React (frontend only):

- ES modules. Named exports only, except tool config files that require a default export.
- Arrow functions with `const` for everything, components included. `async` and `await` only, with no `.then()` chains.
- camelCase for variables, functions, and non-component files. PascalCase for components and component files (a React requirement). UPPER_SNAKE_CASE for constants.
- One component, hook, or service per file. The file name matches its export.
- No barrel files. Import directly from the file. The alias `@` points to `src`.
- Imports flow one way: pages use components and hooks, hooks use services, services use utils and config. No circular imports.
- API calls live only in `services/`, never inside components. One place converts between API snake_case and frontend camelCase.
- Tailwind CSS for styling.

## 10. Phases and status

Current phase: 1.

- [ ] 1. Foundation: repo, folders, pinned environment. Done when it installs cleanly on a fresh setup.
- [ ] 2. Proposal: drafted. Done when finalized and submitted.
- [ ] 3. EDA: at least 5 visualizations with interpretation. Done when findings and preprocessing decisions are written down.
- [ ] 4. Split and preprocessing: test set set aside first. Done when the pipeline learns only from training data.
- [ ] 5. Modeling: baseline plus two more, cross-validated and tuned. Done when there is a comparison table and a justified final choice.
- [ ] 6. Final evaluation: test set used once, with required metrics, feature importance, and error analysis.
- [ ] 7. Export: pipeline plus metadata saved, and the contract in section 7 written. Done when a fresh environment can load it.
- [ ] 8. Backend: prediction and model-info endpoints, validation, centralized errors.
- [ ] 9. Frontend: form, result, explanation, About page, loading and error states.
- [ ] 10. Deployment: backend first, then frontend. Done when the live link works from another device. Deploy a tiny working version early to catch hosting problems.
- [ ] 11. Documentation: README, IMRaD report, AI Use Statement, presentation. Runs alongside all other phases.

## 11. AI-use log

Keep a running record of the prompts used, in `docs/ai_use_log.md`, for the report's AI Use Statement.

## 12. Open decisions, versions, and change log

Versions: not yet recorded.

Change log: none yet.
