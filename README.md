# Clave Cero

Aplicación local para el taller de autenticación passwordless con WebAuthn/FIDO2 y evaluación contextual de acceso.

El reporte académico y sus capturas se entregan por separado; esta aplicación no genera informes.

## Requisitos

- Node.js 24 o posterior (incluye `node:sqlite`).
- pnpm 10 o posterior.
- Navegador compatible con WebAuthn y un autenticador disponible.

## Ejecución

En PowerShell, desde la raíz del proyecto:

```powershell
Copy-Item .env.example .env
pnpm install
pnpm dev
```

Abre `http://localhost:3000`. Para detener el servidor, pulsa `Ctrl+C` en la terminal.

El archivo `.env` debe contener `PORT`, `RP_NAME`, `RP_ID`, `ORIGIN` y `DB_PATH`. La base SQLite se crea en `DB_PATH`. WebAuthn permite el origen local `localhost`; para desplegar en otro dominio, configura un origen HTTPS y el RP ID correspondiente.

Para iniciar el servidor sin modo de desarrollo:

```powershell
pnpm start
```

## Secciones

- Inicio: resumen de seguridad.
- Passkey: registro e inicio de sesión con WebAuthn.
- Contexto: simulación de IP, horario y estado del dispositivo.
- Recurso: acceso protegido y sesión.
- Protocolo: etapas de registro y autenticación.

## Estructura

```text
src/server.js                 Inicio del servidor
src/feats/app.js              Configuración de Express y rutas
src/feats/authRoutes.js       Registro, login, reautenticación y logout
src/feats/protectedRoutes.js  Sesión y recurso protegido
src/feats/webauthn.js         Opciones y verificación WebAuthn
src/feats/policy.js           Evaluación de contexto
src/feats/session.js          Sesión y autorización contextual
src/feats/repository.js       Persistencia de usuarios y sesiones
src/feats/database.js         Esquema SQLite
src/shared/                   Configuración, seguridad, validaciones y HTTP
public/index.html             Inicio
public/passkey.html           Autenticación
public/contexto.html          Contexto
public/recurso.html           Recurso protegido
public/protocolo.html         Protocolo
public/app.js                 Inicialización de funcionalidades
public/feats/                 Funcionalidades de interfaz
public/shared/                Cliente API y shell compartidos
```

## Alcance

Los encabezados de IP y dispositivo sirven para simular cambios de contexto durante el taller; son manipulables y no deben usarse como señales de confianza en producción. WebAuthn vincula la credencial al origen. La aplicación no recopila ni transmite la clave privada ni los datos biométricos del autenticador.
