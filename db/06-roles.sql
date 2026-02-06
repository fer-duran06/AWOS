-- ============================================
-- ROLES Y SEGURIDAD: Usuario app_user
-- ============================================

-- Crear el usuario de aplicación
CREATE USER app_user WITH PASSWORD 'secure_password_2024';

-- Conceder acceso al schema public
GRANT USAGE ON SCHEMA public TO app_user;

-- Conceder acceso a las secuencias (para insertar si fuera necesario)
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO app_user;

-- ============================================
-- PERMISOS SOBRE VIEWS (SOLO SELECT)
-- ============================================

GRANT SELECT ON vw_most_borrowed_books TO app_user;
GRANT SELECT ON vw_overdue_loans TO app_user;
GRANT SELECT ON vw_fines_summary TO app_user;
GRANT SELECT ON vw_member_activity TO app_user;
GRANT SELECT ON vw_inventory_health TO app_user;

-- ============================================
-- REVOCAR PERMISOS SOBRE TABLAS BASE
-- ============================================
-- El usuario app_user NO puede hacer SELECT directo en las tablas

REVOKE ALL ON TABLE members FROM app_user;
REVOKE ALL ON TABLE books FROM app_user;
REVOKE ALL ON TABLE copies FROM app_user;
REVOKE ALL ON TABLE loans FROM app_user;
REVOKE ALL ON TABLE fines FROM app_user;

-- ============================================
-- VERIFICACIÓN DE SEGURIDAD
-- ============================================
-- 
-- Para verificar que funciona correctamente, ejecuta desde psql:
--
-- 1. Conectarse como app_user:
--    \c biblioteca app_user
--
-- 2. Intentar SELECT en una VIEW (DEBE FUNCIONAR):
--    SELECT * FROM vw_most_borrowed_books LIMIT 5;
--
-- 3. Intentar SELECT en una tabla (DEBE FALLAR):
--    SELECT * FROM members LIMIT 5;
--    -- Error: permission denied for table members
--
-- 4. Verificar permisos otorgados:
--    SELECT grantee, table_name, privilege_type 
--    FROM information_schema.role_table_grants 
--    WHERE grantee = 'app_user';
--
-- Resultado esperado:
--   grantee  |        table_name         | privilege_type
-- -----------+---------------------------+----------------
--  app_user  | vw_most_borrowed_books    | SELECT
--  app_user  | vw_overdue_loans          | SELECT
--  app_user  | vw_fines_summary          | SELECT
--  app_user  | vw_member_activity        | SELECT
--  app_user  | vw_inventory_health       | SELECT