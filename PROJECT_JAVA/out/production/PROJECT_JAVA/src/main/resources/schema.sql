-- SQL Server Schema for HMS (chạy nếu ddl-auto không tự tạo)
-- Database: hms

CREATE TABLE users (
    id BIGINT IDENTITY PRIMARY KEY,
    username NVARCHAR(50) UNIQUE NOT NULL,
    password NVARCHAR(255) NOT NULL,
    role NVARCHAR(20) NOT NULL
);

CREATE TABLE patients (
    id BIGINT IDENTITY PRIMARY KEY,
    name NVARCHAR(100) NOT NULL,
    dob DATE,
    phone NVARCHAR(20),
    address NVARCHAR(255)
);

CREATE TABLE doctors (
    id BIGINT IDENTITY PRIMARY KEY,
    name NVARCHAR(100) NOT NULL,
    specialty NVARCHAR(100),
    phone NVARCHAR(20)
);

CREATE TABLE appointments (
    id BIGINT IDENTITY PRIMARY KEY,
    patient_id BIGINT REFERENCES patients(id),
    doctor_id BIGINT REFERENCES doctors(id),
    dateTime DATETIME2 NOT NULL,
    status NVARCHAR(20) DEFAULT 'PENDING'
);
