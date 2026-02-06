-- ============================================
-- SCHEMA: Sistema de Biblioteca
-- Autor: [TU NOMBRE]
-- Fecha: 03/02/2026
-- ============================================

-- Tabla: members (socios de la biblioteca)
CREATE TABLE members (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    member_type VARCHAR(20) NOT NULL CHECK (member_type IN ('estudiante', 'profesor', 'externo')),
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla: books (catálogo de libros)
CREATE TABLE books (
    id SERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    author VARCHAR(100) NOT NULL,
    category VARCHAR(50) NOT NULL,
    isbn VARCHAR(20) UNIQUE NOT NULL
);

-- Tabla: copies (ejemplares físicos de cada libro)
CREATE TABLE copies (
    id SERIAL PRIMARY KEY,
    book_id INTEGER NOT NULL REFERENCES books(id),
    barcode VARCHAR(50) UNIQUE NOT NULL,
    status VARCHAR(20) NOT NULL CHECK (status IN ('disponible', 'prestado', 'perdido', 'mantenimiento')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla: loans (préstamos)
CREATE TABLE loans (
    id SERIAL PRIMARY KEY,
    copy_id INTEGER NOT NULL REFERENCES copies(id),
    member_id INTEGER NOT NULL REFERENCES members(id),
    loaned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    due_at TIMESTAMP NOT NULL,
    returned_at TIMESTAMP,
    CONSTRAINT fk_copy FOREIGN KEY (copy_id) REFERENCES copies(id),
    CONSTRAINT fk_member FOREIGN KEY (member_id) REFERENCES members(id)
);

-- Tabla: fines (multas por retraso)
CREATE TABLE fines (
    id SERIAL PRIMARY KEY,
    loan_id INTEGER NOT NULL REFERENCES loans(id),
    amount DECIMAL(10,2) NOT NULL,
    paid_at TIMESTAMP,
    CONSTRAINT fk_loan FOREIGN KEY (loan_id) REFERENCES loans(id)
);

-- Índices básicos para mejorar el rendimiento
CREATE INDEX idx_members_email ON members(email);
CREATE INDEX idx_copies_status ON copies(status);
CREATE INDEX idx_loans_dates ON loans(loaned_at, due_at);

