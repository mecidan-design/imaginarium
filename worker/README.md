# Imaginarium AI Spark — Cloudflare Worker

Proxy seguro en Cloudflare Workers para **Mr TeacherDan's Imaginarium Machine**.
Mantiene la clave de Google Gemini (`GEMINI_API_KEY`) oculta en el servidor (nunca en el navegador) y habilita:

- **AI Spark (`POST /api/spark`)**: Mr. Imaginarium sugiere 3 ideas concretas ("¿Qué pasa ahora?") adaptadas al nivel CEFR (`A1`–`B2`), la historia escrita hasta el momento y las cartas que aún faltan usar.
- **AI Evaluation (`POST /api/evaluate`)**: evalúa gramática real, coherencia lógica (*story sense*) y las 7 categorías de medallas con estrellas `1..5`, consejos concretos e ideas de continuación.
- **Health Check (`GET /api/health`)**: verifica que el Worker esté en línea y con la clave configurada.

---

## Guía paso a paso (Español)

### Paso 1: Conseguir tu clave gratuita de Gemini API

1. Entrá a **[Google AI Studio — API Keys](https://aistudio.google.com/apikey)** con tu cuenta de Google.
2. Hacé clic en **"Create API key"** (Crear clave de API).
3. Elegí un proyecto (o creá uno nuevo) y copiá la clave que empieza con `AIza...`.
4. Guardala en un lugar seguro (no la pegues nunca en archivos del repositorio ni en GitHub).

> 💡 El plan gratuito de Gemini 2.5 Flash en Google AI Studio es más que suficiente para uso en el aula y demostraciones.

---

### Paso 2: Instalar y desplegar el Worker en Cloudflare

Necesitás [Node.js](https://nodejs.org/) (v18+) y una cuenta gratuita en [Cloudflare](https://dash.cloudflare.com/sign-up).

Abrí una terminal (PowerShell en Windows o Terminal en Mac) en la carpeta raíz del proyecto y ejecutá estos 5 comandos uno por uno:

```bash
cd worker
npm install
npx wrangler login
npx wrangler secret put GEMINI_API_KEY
npx wrangler deploy
```

Qué hace cada comando:

1. `cd worker` — entra a la carpeta del Worker.
2. `npm install` — instala Wrangler y las definiciones de TypeScript.
3. `npx wrangler login` — abre el navegador para autorizar tu cuenta gratuita de Cloudflare (solo la primera vez).
4. `npx wrangler secret put GEMINI_API_KEY` — te pide pegar tu clave de Google AI Studio y la guarda encriptada en Cloudflare (nunca queda en el código).
5. `npx wrangler deploy` — publica el Worker y al final te muestra su URL pública, por ejemplo:
   ```text
   https://imaginarium-ai-spark.<tu-subdominio>.workers.dev
   ```

#### Verificar que funciona

Abrí en el navegador:

```text
https://imaginarium-ai-spark.<tu-subdominio>.workers.dev/api/health
```

Deberías ver:

```json
{
  "ok": true,
  "service": "imaginarium-ai-spark",
  "model": "gemini-2.5-flash",
  "configured": true
}
```

Si `"configured": true`, ¡el Worker está listo!

---

### Paso 3: Activar la IA en la app (`mecidesign.com/imaginarium`)

Tenés **dos formas** de conectar el Worker (podés usar la primera para pruebas rápidas y la segunda para dejarlo fijo para todos tus alumnos):

#### Opción A — Desde Teacher Mode (al instante, sin reconstruir)
1. Abrí `https://mecidesign.com/imaginarium` (o tu versión local).
2. Entrá a **Teacher Mode**.
3. Pegá la URL de tu Worker en el campo **AI Worker URL**:
   ```text
   https://imaginarium-ai-spark.<tu-subdominio>.workers.dev
   ```
4. Guardá los cambios. ¡Listo!

#### Opción B — En `.env` antes de compilar (para que venga activo para todos los alumnos)
1. En la carpeta raíz del proyecto (no dentro de `worker/`), creá o editá el archivo `.env`:
   ```env
   VITE_AI_WORKER_URL=https://imaginarium-ai-spark.<tu-subdominio>.workers.dev
   ```
2. Compilá y subí la app (`npm run build`) a `mecidesign.com/imaginarium`.

---

## Step-by-Step Guide (English)

### Step 1: Get a Free Gemini API Key

1. Visit **[Google AI Studio — API Keys](https://aistudio.google.com/apikey)** and sign in with your Google account.
2. Click **"Create API key"**.
3. Copy the generated key (`AIza...`). Never commit this key to git or paste it into `wrangler.jsonc`.

### Step 2: Install, Add Secret, and Deploy

From the repository root, run:

```bash
cd worker
npm install
npx wrangler login
npx wrangler secret put GEMINI_API_KEY
npx wrangler deploy
```

When `wrangler deploy` finishes, note your live URL:

```text
https://imaginarium-ai-spark.<subdomain>.workers.dev
```

Confirm it is healthy by opening `https://imaginarium-ai-spark.<subdomain>.workers.dev/api/health` in your browser and verifying `"configured": true`.

### Step 3: Connect the Worker to the Imaginarium App

- **Quick setup (Teacher Mode):** Open **Teacher Mode** in the app, paste `https://imaginarium-ai-spark.<subdomain>.workers.dev` into the **AI Worker URL** setting, and save.
- **Permanent deploy (`mecidesign.com/imaginarium`):** Add the URL to `.env` in the project root before building:
  ```env
  VITE_AI_WORKER_URL=https://imaginarium-ai-spark.<subdomain>.workers.dev
  ```
  Then run `npm run build` and upload the `dist/` bundle.

---

## Local Development / Desarrollo local

To test the Worker locally without deploying:

1. Create `worker/.dev.vars` (git-ignored, never commit):
   ```env
   GEMINI_API_KEY=your-google-ai-studio-key
   ```
2. Start the local Worker server:
   ```bash
   cd worker
   npm run dev
   ```
3. Point Teacher Mode (or `.env`) to `http://localhost:8787`.

Useful commands inside `worker/`:

- `npm run dev` — run locally with Wrangler
- `npm run typecheck` — run strict TypeScript checking (`tsc --noEmit`)
- `npm run deploy` — deploy to Cloudflare Workers
- `npm run tail` — stream live structured JSON logs from production

---

## API Reference

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Returns `{ ok, service, model, configured }` |
| `POST` | `/api/spark` | Returns `{ sparks: [string, string, string], encouragement: string }` |
| `POST` | `/api/evaluate` | Returns `{ categories, grammarIssues, senseSummary, encouragement, nextSparks }` |

### Security & Limits

- **CORS Allowlist:** Configured via `ALLOWED_ORIGINS` in `wrangler.jsonc` (`https://mecidesign.com`, `http://mecidesign.com`, `https://mecidan-design.github.io`, `http://localhost:5173`, `http://localhost:4173`, `http://localhost:3001`, plus `Origin: null` for offline single-file HTML demos). If you host the app on a new domain, add it to `ALLOWED_ORIGINS` and re-run `npx wrangler deploy`.
- **Body Size Limit:** Requests larger than **32 KB** are rejected immediately with `413 Payload Too Large`.
- **Observability:** Workers Logs & Traces are enabled in `wrangler.jsonc` with structured JSON logs and `X-Request-Id` response headers.
