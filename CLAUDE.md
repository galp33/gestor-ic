# GestorIC

Plataforma web de gestión de proyectos para empresa de consultoría de ingeniería civil. Cubre el ciclo de vida completo: pipeline comercial, ejecución, cobranzas y portal del cliente.

## Comandos

- `pnpm dev` — Servidor de desarrollo
- `pnpm build` — Build de producción
- `pnpm lint` — Linter
- `pnpm test` — Tests unitarios/integración (Vitest)
- `pnpm test:e2e` — Tests E2E (Playwright)
- `pnpm prisma migrate dev` — Nueva migración
- `pnpm prisma migrate deploy` — Aplicar migraciones en producción
- `pnpm prisma generate` — Regenerar cliente Prisma
- `pnpm prisma studio` — GUI de base de datos

## Tech Stack

Next.js 16 (App Router) + TypeScript + Tailwind CSS v4 + shadcn/ui + Recharts + TanStack Table + Supabase (PostgreSQL) + Prisma 7 + Clerk + Resend + Vercel

## Arquitectura

### Estructura de Directorios
- `src/app/(auth)/` — Páginas de login/registro (Clerk)
- `src/app/(dashboard)/` — App interna, requiere rol interno
- `src/app/(portal)/` — Portal cliente, requiere rol CLIENTE
- `src/app/api/` — API routes (REST)
- `src/components/` — Componentes organizados por dominio
- `src/lib/` — DB client, auth helpers, alerts logic, email, audit
- `src/types/` — Tipos compartidos
- `prisma/` — Schema y migraciones
- `src/generated/prisma/` — Cliente Prisma generado (no editar)

### Flujo de Datos
Client Component → Server Action o fetch → API Route → Prisma → Supabase PostgreSQL

Para lecturas: Server Component hace query directo con Prisma (no pasa por API route).
Para mutaciones: Server Action o API route con validación de permisos.

### Importar Prisma Client
```typescript
import { PrismaClient } from '@/generated/prisma/client'
```

### Patrones Clave
- Server Components por defecto. Solo "use client" si necesita interactividad (forms, tabs, sliders, polling).
- Todas las queries de DB van a través de `src/lib/db.ts` (singleton Prisma).
- Auth middleware en `middleware.ts` protege `/(dashboard)/*` y `/(portal)/*`.
- Permisos verificados en cada API route con `checkPermission(role, resource, action)` de `src/lib/permissions.ts`.
- Toda mutación crítica llama a `logAction()` de `src/lib/audit.ts`.
- El cron de alertas en `/api/cron/alertas` requiere header `Authorization: Bearer CRON_SECRET`.

## Design System

### Colores (tokens en globals.css)
- Primary: #1E40AF | Primary Light: #3B82F6 | Primary Subtle: #EFF6FF
- Background: #F8FAFC | Surface: #FFFFFF | Border: #E2E8F0
- Text: #0F172A | Text Muted: #64748B
- Success: #16A34A | Warning: #D97706 | Danger: #DC2626

### Tipografía
- Fuente: Inter (Google Fonts)
- Headings: 600-700 weight | Body: 14px/400 | Labels: 12px/500

### Estilo
- Border radius: 6px default, 8px cards
- Sombras: shadow-sm únicamente
- Espaciado base: 4px
- Densidad media-alta — diseño funcional, no decorativo

## Variables de Entorno

| Variable | Descripción |
|----------|-------------|
| `DATABASE_URL` | Supabase connection string (pooled) |
| `DIRECT_URL` | Supabase connection string (direct, para migraciones) |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk clave pública |
| `CLERK_SECRET_KEY` | Clerk clave secreta |
| `CLERK_WEBHOOK_SECRET` | Para verificar webhooks de Clerk |
| `RESEND_API_KEY` | API key de Resend |
| `RESEND_FROM_EMAIL` | Email remitente verificado |
| `CRON_SECRET` | Token para proteger endpoint de cron |

## Roles del Sistema

- GERENTE_GENERAL — Acceso total
- GERENTE_PROYECTO — CRUD proyectos, ver facturas
- COORDINACION — CRUD actividades/tareas, no ve montos
- CONTABILIDAD — Solo facturas/cobranzas
- ESPECIALISTA — Solo actualizar sus tareas
- CLIENTE — Solo portal (% avance de sus proyectos)

## Reglas No Negociables

1. TypeScript strict mode. Sin `any` explícito.
2. Verificar permisos en CADA API route antes de ejecutar la lógica.
3. Registrar en AuditLog TODA mutación de estado de proyecto, actividad o factura.
4. No cargar todos los registros en memoria — siempre paginar (take/skip en Prisma).
5. El endpoint `/api/cron/alertas` DEBE validar el header `CRON_SECRET` antes de ejecutar.
6. Un componente por archivo. Máximo 300 líneas.
7. Server Components por defecto — solo "use client" si es estrictamente necesario.
8. Validar con zod en el borde — todo input pasa por schema zod antes de tocar la DB.
9. Variables de entorno: solo `NEXT_PUBLIC_*` van al cliente.
