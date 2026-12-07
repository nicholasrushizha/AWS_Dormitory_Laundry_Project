
-- =========================================
-- Laundry Management System
-- PostgreSQL Database Schema
-- =========================================

-- 1. Machines
CREATE TABLE IF NOT EXISTS machines (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(20) NOT NULL,
    number INTEGER,
    status VARCHAR(20) NOT NULL,
    owner_name VARCHAR(100),
    payment_status VARCHAR(20) DEFAULT 'paid',
    fee NUMERIC(10, 2) DEFAULT 20,
    started_at BIGINT,
    end_time BIGINT,
    duration_mins INTEGER
);

-- 2. Debts
CREATE TABLE IF NOT EXISTS debts (
    id SERIAL PRIMARY KEY,
    student_name VARCHAR(100) NOT NULL,
    amount NUMERIC(10, 2) NOT NULL,
    status VARCHAR(20) NOT NULL,
    machine_name VARCHAR(100),
    used_at BIGINT,
    created_at BIGINT
);
