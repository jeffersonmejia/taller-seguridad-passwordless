# Taller de autenticación passwordless y Zero Trust

Aplicación didáctica con Node.js, Express, SQLite integrado (`node:sqlite`) y WebAuthn/FIDO2. Frontend y backend separan funcionalidades (`feats`) y utilidades transversales (`shared`).

## Requisitos

- Node.js 24 o posterior (usa `node:sqlite`).
- pnpm 10 o posterior.
- Navegador compatible con WebAuthn y un autenticador disponible.

## Configuración y ejecución

El servidor exige las cinco variables de `.env`; no usa valores alternativos. Copia `.env.example` a `.env`, instala dependencias e inicia el modo desarrollo:

```powershell
Copy-Item .env.example .env
pnpm install
pnpm dev
```

Abre `http://localhost:3000`. La base SQLite se crea en la ruta indicada por `DB_PATH`. Para un origen distinto a localhost configura `ORIGIN`, `RP_ID`, `PORT` y TLS correctamente; WebAuthn exige HTTPS fuera de localhost.

## Estructura

```text
src/server.js                 Punto de entrada del backend
src/feats/app.js              Configuración de Express y montaje de rutas
src/feats/authRoutes.js       Registro, login, reautenticación y logout
src/feats/protectedRoutes.js  Sesión y recurso sensible
src/feats/webauthn.js         Ceremonias y verificación criptográfica
src/feats/policy.js           Evaluación de contexto Zero Trust
src/feats/session.js          Middleware de sesión y autorización contextual
src/feats/repository.js       Acceso a usuarios, credenciales y sesiones
src/feats/database.js         Inicialización del esquema SQLite
src/shared/config.js          Variables obligatorias y cookies seguras
src/shared/                   Configuración, criptografía, validaciones y HTTP
public/index.html             Interfaz del laboratorio
public/app.js                 Punto de entrada que conecta funcionalidades
public/feats/auth.js          Registro y login con passkeys
public/feats/context.js       Estado Zero Trust y simulador contextual
public/feats/session.js       Restauración y cierre de sesión
public/feats/resource.js      Acceso sensible y reautenticación
public/shared/api.js          Cliente HTTP, DOM y utilidades compartidas
public/report.html            Guía y respuestas para el reporte
```

Consulta `/report.html` para el ejercicio, análisis del protocolo y evidencia a capturar.

## Alcance didáctico

Las cabeceras de IP y dispositivo permiten simular cambios de contexto. Son manipulables y no deben usarse como señales de confianza en producción. WebAuthn vincula la credencial al origen; no es una prueba formal de conocimiento cero ni protege de todo ataque de phishing.
