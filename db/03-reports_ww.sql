-- ============================================
-- REPORTES: 5 VIEWS obligatorias
-- Cumple con todos los requisitos de la práctica
-- ============================================

-- ============================================
-- VIEW 1: vw_most_borrowed_books
-- ============================================
-- DESCRIPCIÓN: Ranking de libros más prestados con búsqueda por título/autor
-- GRAIN: Una fila por libro
-- MÉTRICAS: total_prestamos (COUNT), ranking (RANK window function)
-- CARACTERÍSTICAS: Window Function (RANK), búsqueda, paginación
-- 
-- VERIFY:
-- SELECT * FROM vw_most_borrowed_books WHERE title ILIKE '%cien%' LIMIT 10;
-- SELECT * FROM vw_most_borrowed_books ORDER BY ranking LIMIT 5;

CREATE OR REPLACE VIEW vw_most_borrowed_books AS
WITH loan_counts AS (
    SELECT 
        b.id AS book_id,
        b.title AS titulo,
        b.author AS autor,
        b.category AS categoria,
        COUNT(l.id) AS total_prestamos
    FROM books b
    LEFT JOIN copies c ON b.id = c.book_id
    LEFT JOIN loans l ON c.id = l.copy_id
    GROUP BY b.id, b.title, b.author, b.category
)
SELECT 
    book_id,
    titulo,
    autor,
    categoria,
    total_prestamos,
    RANK() OVER (ORDER BY total_prestamos DESC) AS ranking,
    ROUND(total_prestamos * 100.0 / NULLIF(SUM(total_prestamos) OVER (), 0), 2) AS porcentaje_del_total
FROM loan_counts
ORDER BY ranking;

-- ============================================
-- VIEW 2: vw_overdue_loans
-- ============================================
-- DESCRIPCIÓN: Préstamos vencidos con días de atraso y monto sugerido
-- GRAIN: Una fila por préstamo vencido
-- MÉTRICAS: dias_atraso (calculado), monto_multa_sugerido (CASE)
-- CARACTERÍSTICAS: CTE, CASE para cálculo de multas, filtro por días
--
-- VERIFY:
-- SELECT * FROM vw_overdue_loans WHERE dias_atraso > 10 ORDER BY dias_atraso DESC;
-- SELECT * FROM vw_overdue_loans WHERE monto_multa_sugerido > 50 LIMIT 10;

CREATE OR REPLACE VIEW vw_overdue_loans AS
WITH overdue_data AS (
    SELECT 
        l.id AS loan_id,
        m.name AS nombre_socio,
        m.email AS email_socio,
        m.member_type AS tipo_socio,
        b.title AS titulo_libro,
        b.author AS autor_libro,
        c.barcode AS codigo_ejemplar,
        l.loaned_at AS fecha_prestamo,
        l.due_at AS fecha_vencimiento,
        CURRENT_DATE - DATE(l.due_at) AS dias_atraso
    FROM loans l
    JOIN members m ON l.member_id = m.id
    JOIN copies c ON l.copy_id = c.id
    JOIN books b ON c.book_id = b.id
    WHERE l.returned_at IS NULL 
      AND l.due_at < CURRENT_TIMESTAMP
)
SELECT 
    loan_id,
    nombre_socio,
    email_socio,
    tipo_socio,
    titulo_libro,
    autor_libro,
    codigo_ejemplar,
    fecha_prestamo,
    fecha_vencimiento,
    dias_atraso,
    CASE 
        WHEN dias_atraso <= 7 THEN dias_atraso * 10.0
        WHEN dias_atraso <= 14 THEN dias_atraso * 15.0
        WHEN dias_atraso <= 30 THEN dias_atraso * 20.0
        ELSE dias_atraso * 25.0
    END AS monto_multa_sugerido,
    CASE 
        WHEN dias_atraso <= 7 THEN 'Leve'
        WHEN dias_atraso <= 14 THEN 'Moderado'
        WHEN dias_atraso <= 30 THEN 'Grave'
        ELSE 'Crítico'
    END AS nivel_severidad
FROM overdue_data
ORDER BY dias_atraso DESC;

-- ============================================
-- VIEW 3: vw_fines_summary
-- ============================================
-- DESCRIPCIÓN: Resumen mensual de multas (pagadas vs pendientes)
-- GRAIN: Una fila por mes
-- MÉTRICAS: total_multas, monto_total, monto_pagado, monto_pendiente
-- CARACTERÍSTICAS: GROUP BY + HAVING, COALESCE, filtro por rango de fechas
--
-- VERIFY:
-- SELECT * FROM vw_fines_summary WHERE anio = 2024 AND mes >= 10;
-- SELECT * FROM vw_fines_summary WHERE total_multas > 5 ORDER BY monto_pendiente DESC;

CREATE OR REPLACE VIEW vw_fines_summary AS
SELECT 
    EXTRACT(YEAR FROM l.loaned_at) AS anio,
    EXTRACT(MONTH FROM l.loaned_at) AS mes,
    TO_CHAR(l.loaned_at, 'YYYY-MM') AS periodo,
    TO_CHAR(l.loaned_at, 'TMMonth YYYY') AS periodo_texto,
    COUNT(f.id) AS total_multas,
    COALESCE(SUM(f.amount), 0) AS monto_total,
    COALESCE(SUM(CASE WHEN f.paid_at IS NOT NULL THEN f.amount ELSE 0 END), 0) AS monto_pagado,
    COALESCE(SUM(CASE WHEN f.paid_at IS NULL THEN f.amount ELSE 0 END), 0) AS monto_pendiente,
    ROUND(
        COALESCE(SUM(CASE WHEN f.paid_at IS NOT NULL THEN f.amount ELSE 0 END), 0) * 100.0 / 
        NULLIF(SUM(f.amount), 0), 
        2
    ) AS porcentaje_pagado
FROM loans l
LEFT JOIN fines f ON l.id = f.loan_id
WHERE f.id IS NOT NULL
GROUP BY 
    EXTRACT(YEAR FROM l.loaned_at),
    EXTRACT(MONTH FROM l.loaned_at),
    TO_CHAR(l.loaned_at, 'YYYY-MM'),
    TO_CHAR(l.loaned_at, 'TMMonth YYYY')
HAVING COUNT(f.id) > 0
ORDER BY anio DESC, mes DESC;

-- ============================================
-- VIEW 4: vw_member_activity
-- ============================================
-- DESCRIPCIÓN: Socios activos con tasa de atraso y comportamiento
-- GRAIN: Una fila por socio con préstamos
-- MÉTRICAS: total_prestamos, prestamos_atrasados, tasa_atraso, multas_pendientes
-- CARACTERÍSTICAS: GROUP BY + HAVING, CASE para clasificación, COALESCE
--
-- VERIFY:
-- SELECT * FROM vw_member_activity WHERE total_prestamos > 3 ORDER BY tasa_atraso DESC;
-- SELECT * FROM vw_member_activity WHERE clasificacion = 'Alto Riesgo';

CREATE OR REPLACE VIEW vw_member_activity AS
SELECT 
    m.id AS member_id,
    m.name AS nombre_socio,
    m.email AS email_socio,
    m.member_type AS tipo_socio,
    m.joined_at AS fecha_registro,
    COUNT(l.id) AS total_prestamos,
    COUNT(CASE WHEN l.returned_at IS NULL AND l.due_at < CURRENT_TIMESTAMP THEN 1 END) AS prestamos_vencidos,
    COUNT(CASE WHEN l.returned_at > l.due_at THEN 1 END) AS prestamos_atrasados,
    ROUND(
        (COUNT(CASE WHEN l.returned_at > l.due_at THEN 1 END) + 
         COUNT(CASE WHEN l.returned_at IS NULL AND l.due_at < CURRENT_TIMESTAMP THEN 1 END)) * 100.0 / 
        NULLIF(COUNT(l.id), 0), 
        2
    ) AS tasa_atraso,
    COALESCE(SUM(CASE WHEN f.paid_at IS NULL THEN f.amount ELSE 0 END), 0) AS multas_pendientes,
    CASE 
        WHEN COUNT(l.id) = 0 THEN 'Sin Actividad'
        WHEN ROUND(
            (COUNT(CASE WHEN l.returned_at > l.due_at THEN 1 END) + 
             COUNT(CASE WHEN l.returned_at IS NULL AND l.due_at < CURRENT_TIMESTAMP THEN 1 END)) * 100.0 / 
            NULLIF(COUNT(l.id), 0), 
            2
        ) = 0 THEN 'Excelente'
        WHEN ROUND(
            (COUNT(CASE WHEN l.returned_at > l.due_at THEN 1 END) + 
             COUNT(CASE WHEN l.returned_at IS NULL AND l.due_at < CURRENT_TIMESTAMP THEN 1 END)) * 100.0 / 
            NULLIF(COUNT(l.id), 0), 
            2
        ) < 20 THEN 'Bueno'
        WHEN ROUND(
            (COUNT(CASE WHEN l.returned_at > l.due_at THEN 1 END) + 
             COUNT(CASE WHEN l.returned_at IS NULL AND l.due_at < CURRENT_TIMESTAMP THEN 1 END)) * 100.0 / 
            NULLIF(COUNT(l.id), 0), 
            2
        ) < 50 THEN 'Regular'
        ELSE 'Alto Riesgo'
    END AS clasificacion
FROM members m
LEFT JOIN loans l ON m.id = l.member_id
LEFT JOIN fines f ON l.id = f.loan_id AND f.paid_at IS NULL
GROUP BY m.id, m.name, m.email, m.member_type, m.joined_at
HAVING COUNT(l.id) > 0
ORDER BY tasa_atraso DESC, total_prestamos DESC;

-- ============================================
-- VIEW 5: vw_inventory_health
-- ============================================
-- DESCRIPCIÓN: Salud del inventario por categoría
-- GRAIN: Una fila por categoría de libro
-- MÉTRICAS: total_ejemplares, disponibles, prestados, perdidos, en_mantenimiento
-- CARACTERÍSTICAS: CASE para conteo condicional, COALESCE, porcentajes calculados
--
-- VERIFY:
-- SELECT * FROM vw_inventory_health ORDER BY total_ejemplares DESC;
-- SELECT * FROM vw_inventory_health WHERE porcentaje_disponible < 50;

CREATE OR REPLACE VIEW vw_inventory_health AS
SELECT 
    b.category AS categoria,
    COUNT(DISTINCT b.id) AS total_libros,
    COUNT(c.id) AS total_ejemplares,
    COUNT(CASE WHEN c.status = 'disponible' THEN 1 END) AS disponibles,
    COUNT(CASE WHEN c.status = 'prestado' THEN 1 END) AS prestados,
    COUNT(CASE WHEN c.status = 'perdido' THEN 1 END) AS perdidos,
    COUNT(CASE WHEN c.status = 'mantenimiento' THEN 1 END) AS en_mantenimiento,
    ROUND(
        COUNT(CASE WHEN c.status = 'disponible' THEN 1 END) * 100.0 / 
        NULLIF(COUNT(c.id), 0), 
        2
    ) AS porcentaje_disponible,
    ROUND(
        COUNT(CASE WHEN c.status = 'prestado' THEN 1 END) * 100.0 / 
        NULLIF(COUNT(c.id), 0), 
        2
    ) AS porcentaje_prestado,
    CASE 
        WHEN ROUND(
            COUNT(CASE WHEN c.status = 'disponible' THEN 1 END) * 100.0 / 
            NULLIF(COUNT(c.id), 0), 
            2
        ) >= 60 THEN 'Saludable'
        WHEN ROUND(
            COUNT(CASE WHEN c.status = 'disponible' THEN 1 END) * 100.0 / 
            NULLIF(COUNT(c.id), 0), 
            2
        ) >= 30 THEN 'Moderado'
        ELSE 'Crítico'
    END AS estado_salud
FROM books b
LEFT JOIN copies c ON b.id = c.book_id
GROUP BY b.category
ORDER BY total_ejemplares DESC;
