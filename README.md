# Sistema de Reportes para Biblioteca

## Autor
[Tu nombre] - [Tu matrícula]  
Universidad Politécnica de Chiapas  
AWOS y BDA - 5°C

## Descripción
Dashboard de análisis y estadísticas para una biblioteca, implementado con Next.js, TypeScript, PostgreSQL y Docker.

## Tecnologías
- Next.js 16 (App Router)
- TypeScript
- PostgreSQL 16
- Docker Compose
- Tailwind CSS

## Estructura de Base de Datos
5 tablas relacionadas:
- `members`: Socios de la biblioteca
- `books`: Catálogo de libros
- `copies`: Ejemplares físicos
- `loans`: Préstamos
- `fines`: Multas

## VIEWS Implementadas

### 1. vw_most_borrowed_books
Ranking de libros más prestados usando Window Functions (RANK).

### 2. vw_overdue_loans
Préstamos vencidos con CTEs y cálculo de multas con CASE.

### 3. vw_fines_summary
Resumen mensual de multas con GROUP BY + HAVING.

### 4. vw_member_activity
Actividad de socios con clasificación por comportamiento.

### 5. vw_inventory_health
Salud del inventario por categoría con COALESCE.

## Instalación
bash

# Clonar repositorio
git clone [tu-repo]
cd biblioteca-reportes

# Levantar con Docker
docker compose up --build

# Acceder a:
http://localhost:3000


## Seguridad
- Usuario `app_user` con SELECT solo en VIEWS
- Sin acceso directo a tablas base
- Variables de entorno para credenciales

## Optimización
3 índices implementados para mejorar rendimiento de queries.

## Fuentes
- PostgreSQL Documentation (2024)
- Next.js Documentation (2024)
- Claude AI Assistant (2026)