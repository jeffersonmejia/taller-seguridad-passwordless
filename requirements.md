# Taller: Implementación de Autenticación Passwordless bajo Arquitectura Zero Trust

## Objetivos del Taller

- Implementar un flujo de autenticación sin contraseña (Passwordless) usando el estándar WebAuthn / FIDO2.
- Aplicar el principio de Zero Trust ("nunca confiar, siempre verificar") mediante políticas de autorización dinámica.
- Analizar los protocolos criptográficos que ocurren detrás (intercambio de claves públicas/privadas).

## Stack Tecnológico Sugerido

Para que sea accesible pero realista, se recomienda usar tecnologías con librerías nativas o de código abierto:

- **Backend:** Node.js (con Express) o Python (con FastAPI/Flask).
- **Librería WebAuthn:** `@simplewebauthn/server` (para Node) o `pywebauthn` (para Python).
- **Frontend:** HTML5 y JavaScript básico (utiliza la API nativa del navegador `navigator.credentials`).
- **Autenticador:** El propio hardware del alumno (Sensor de huella digital de la laptop, Windows Hello, Touch ID o una llave de seguridad física tipo YubiKey).

## Estructura del Taller (Paso a Paso)

### Fase 1: Configuración del Entorno y Conceptos FIDO2

- **Paso 1:** Explicación breve de los flujos de WebAuthn: Registro (creación de par de claves) y Autenticación (firma criptográfica).
- **Paso 2:** Levantar el servidor base con HTTPS (WebAuthn exige un entorno seguro, se puede usar localhost para pruebas).

### Fase 2: Implementación de WebAuthn / FIDO2

- **Paso 3 (Registro):** El servidor genera un "desafío" (challenge). El frontend invoca la API del navegador para que el usuario registre su huella o PIN. El servidor valida la clave pública recibida y la guarda.
- **Paso 4 (Login):** El usuario intenta entrar. El servidor envía otro desafío. El usuario firma con su biométrico y el servidor verifica la firma criptográfica usando la clave pública guardada. ¡Logueado sin contraseñas!

### Fase 3: Integración con el Modelo Zero Trust

- **Paso 5 (Verificación de Contexto):** No basta con la huella. Para cumplir con Zero Trust, el backend evaluará variables del contexto en cada petición:
  - IP de origen (¿está en un rango sospechoso?).
  - Hora de la petición.
  - Estado del dispositivo (simulado mediante un encabezado o token).
- **Paso 6 (Políticas de Acceso Basadas en Atributos - ABAC):** Si el contexto cambia sensiblemente, el sistema revoca el acceso o solicita una re-verificación (re-autenticación FIDO2) antes de mostrar datos sensibles.

### Fase 4: Análisis de Protocolos en Tránsito

- **Paso 7:** Uso de las herramientas de desarrollador del navegador (DevTools) o Wireshark para interceptar los payloads JSON intercambiados.

**Análisis:** Demostrar visualmente que las huellas dactilares o datos privados nunca viajan por la red, cumpliendo el principio criptográfico de conocimiento cero.

## Entregable para Estudiantes

Como resultado del taller, los estudiantes deben entregar:

1. El código fuente de la aplicación funcional.
2. Un breve reporte que responda:
   - ¿Por qué este sistema es inmune a ataques de phishing tradicionales? (Enfoque en la vinculación de origen de FIDO2).
   - Capturas de las pruebas realizadas.

---

## Nota de implementación (adicional al documento original)

Docker no es obligatorio. Se propone Node.js, Express, SQLite, HTML5, JavaScript modular, Tailwind CSS, pnpm y Windows Hello. Para pruebas locales se puede utilizar `http://localhost:3000`; fuera de localhost debe emplearse HTTPS. WebAuthn utiliza firmas criptográficas y vinculación al origen; esto no equivale necesariamente a una prueba formal de conocimiento cero ni implica inmunidad a todo tipo de phishing.