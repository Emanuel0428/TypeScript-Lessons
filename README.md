# Express TypeScript Examples

25 ejemplos prácticos de Express.js con TypeScript para demos de 2-3 minutos.

## Inicio Rápido

```bash
cd 01-express-supabase
npm install
npm run dev
```

## Ejemplos

**Fundamentos (1-10)**
- `01-express-supabase` - Integración con BaaS
- `02-websocket` - Comunicación bidireccional
- `03-middleware` - Interceptores personalizados
- `04-jwt-auth` - Autenticación con tokens
- `05-file-upload` - Subida de archivos
- `06-rate-limit` - Protección contra abuso
- `07-zod-validation` - Validación tipada
- `08-prisma-sqlite` - ORM y base de datos
- `09-cors` - Política de origen cruzado
- `10-error-handler` - Manejo de errores

**Intermedios (11-15)**
- `11-sessions` - Manejo de sesiones
- `12-cookies` - Gestión de cookies
- `13-helmet` - Headers de seguridad
- `14-compression` - Optimización de respuestas
- `15-logging` - Logging profesional

**Avanzados (16-25)**
- `16-graphql` - API GraphQL
- `17-swagger` - Documentación automática
- `18-testing` - Testing completo
- `19-redis` - Sistema de caché
- `20-socketio` - Chat en tiempo real
- `21-passport` - OAuth y autenticación
- `22-nodemailer` - Envío de emails
- `23-scheduler` - Programación de tareas
- `24-monitoring` - Monitoreo en tiempo real
- `25-docker` - Containerización

## Estructura

Cada ejemplo incluye:
- `src/index.ts` - Código con steps comentados
- `package.json` - Dependencias específicas  
- `tsconfig.json` - Configuración TypeScript
- Puerto 4000 por defecto

## Dependencias Externas

| Ejemplo | Requiere |
|---------|----------|
| `01-express-supabase` | Variables Supabase |
| `19-redis` | Redis server |
| `21-passport` | Google OAuth keys |
| `22-nodemailer` | SMTP config |

## Testing & Docker

```bash
# Testing completo
cd 18-testing && npm test

# Docker deployment  
cd 25-docker && docker build -t express-docker .
```
