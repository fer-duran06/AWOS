# Sistema de Reportes para Biblioteca

## Información del Proyecto

**Estudiante:** [Fernando Alexis Duran Vazquez]  
**Matrícula:** [243827]  
**Materias:** AWOS y BDA  
**Grupo:** 5°C  
**Fecha:** Febrero 2026

## Descripción

Dashboard de análisis y estadísticas para gestión de biblioteca universitaria desarrollado con arquitectura cliente-servidor moderna.

## Arquitectura

### Backend (API Routes)
- **Ubicación:** `src/app/api/reports/`
- **Tecnología:** Next.js API Routes
- **Función:** Maneja conexiones a PostgreSQL, ejecuta queries, valida datos
- **Seguridad:** Credenciales nunca expuestas al cliente

### Frontend (Client Components)
- **Ubicación:** `src/app/reports/`
- **Tecnología:** React Client Components
- **Función:** Interfaz interactiva, llamadas fetch() a API
- **Características:** Búsqueda en tiempo real, paginación

### Base de Datos
- **Motor:** PostgreSQL 16
- **Características:**
  - 5 tablas normalizadas con relaciones FK
  - 5 VIEWS con SQL avanzado (Window Functions, CTEs, HAVING, CASE)
  - 5 índices optimizados
    - Usuario `app_user` con permisos limitados (SELECT solo en VIEWS)

##  Instalación y Ejecución

### Prerrequisitos
- Docker Desktop
- Git

### Pasos de Instalación

1. **Clonar el repositorio:**
```bash
git clone https://github.com/fer-duran06/AWOS.git
cd AWOS
git checkout evaluacion-practica-c1
```

2. **Configurar variables de entorno:**
```bash
# Copiar plantilla
cp .env.example .env

# Editar si necesitas cambiar credenciales (opcional)
# Las credenciales por defecto funcionan correctamente
```

3. **Levantar con Docker:**
```bash
docker compose up --build
```

4. **Acceder a la aplicación:**
```
http://localhost:3000
```

## Variables de Entorno

El archivo `.env` debe contener:
```env
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=biblioteca
APP_DB_USER=app_user
APP_DB_PASSWORD=secure_password_2024

## Tecnologías Utilizadas

- **Frontend:** Next.js 16, React, TypeScript, Tailwind CSS
- **Backend:** Next.js API Routes, Node.js
- **Base de Datos:** PostgreSQL 16
- **Infraestructura:** Docker, Docker Compose
- **Librerías:** pg (node-postgres)

## Fuentes Consultadas

- PostgreSQL Documentation. (2024). *Window Functions*. https://www.postgresql.org/docs/current/tutorial-window.html
- PostgreSQL Documentation. (2024). *WITH Queries (CTEs)*. https://www.postgresql.org/docs/16/queries-with.html
- Vercel. (2024). *Next.js Documentation: App Router*. https://nextjs.org/docs/app
- Vercel. (2024). *Next.js API Routes*. https://nextjs.org/docs/app/building-your-application/routing/route-handlers
- Docker Inc. (2024). *Docker Compose Documentation*. https://docs.docker.com/compose/
- Node.js Foundation. (2024). *node-postgres*. https://node-postgres.com/
- Anthropic. (2026). *Claude AI Assistant*. https://claude.ai  
  *Nota: Utilizado como herramienta de asistencia para consultas técnicas y estructuración de código.*
