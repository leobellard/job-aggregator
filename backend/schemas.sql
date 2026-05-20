CREATE EXTENSION IF NOT EXISTS pgcrypto;

---------------------USER-----------------------------------
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    preferred_stack TEXT[] NOT NULL DEFAULT '{}',
    preferred_contract_types TEXT[] NOT NULL DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
    
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
---------------------USER-----------------------------------




---------------------PROFESSIONS-----------------------------------
CREATE TABLE IF NOT EXISTS professions (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) UNIQUE NOT NULL
);
---------------------PROFESSIONS-----------------------------------




---------------------COMPANIES-----------------------------------
CREATE TABLE IF NOT EXISTS companies (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL
);
---------------------COMPANIES-----------------------------------




---------------------CITY-----------------------------------
CREATE TABLE IF NOT EXISTS cities (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) UNIQUE NOT NULL
);
---------------------CITY-----------------------------------




---------------------OFFERS-----------------------------------
CREATE TABLE IF NOT EXISTS offers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    external_id VARCHAR(255) UNIQUE,
    source VARCHAR(255) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    company_name VARCHAR(255) NOT NULL,
    city VARCHAR(255),
    country VARCHAR(255),
    location_display VARCHAR(255),
    contract_type_raw VARCHAR(255),
    contract_type_unified VARCHAR(255),
    remote_type VARCHAR(255),
    salary_min_original INT CHECK (salary_min_original IS NULL OR salary_min_original >= 0),
    salary_max_original INT CHECK (salary_max_original IS NULL OR salary_max_original >= 0),
    original_currency VARCHAR(10),
    salary_min_eur INT CHECK (salary_min_eur IS NULL OR salary_min_eur >= 0),
    salary_max_eur INT CHECK (salary_max_eur IS NULL OR salary_max_eur >= 0),
    experience_years INT CHECK (experience_years IS NULL OR experience_years >= 0),
    tech_stack TEXT[],
    posted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ingested_at TIMESTAMP NOT NULL DEFAULT NOW(),
    ai_summary TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    is_duplicate BOOLEAN DEFAULT FALSE,
    eu_work_permit_required BOOLEAN DEFAULT FALSE,
    CONSTRAINT salary_range_valid CHECK (
        salary_min_eur IS NULL OR salary_max_eur IS NULL OR salary_max_eur >= salary_min_eur
    )
);

CREATE INDEX IF NOT EXISTS idx_offers_active ON offers(is_active, is_duplicate);
CREATE INDEX IF NOT EXISTS idx_offers_location ON offers(city, country);
---------------------OFFERS-----------------------------------




---------------------ENUM STATUS-----------------------------------
CREATE TYPE application_status AS ENUM (
    'saved',
    'applied',
    'interview',
    'accepted',
    'rejected'
);
---------------------ENUM STATUS-----------------------------------




---------------------APPLICATION CV-----------------------------------
CREATE TABLE IF NOT EXISTS applications (
    id SERIAL PRIMARY KEY,
    user_id UUID NOT NULL,
    offer_id INT NOT NULL,
    status application_status DEFAULT 'saved',
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (offer_id) REFERENCES offers(id) ON DELETE CASCADE,
    UNIQUE (user_id, offer_id)
);


CREATE INDEX IF NOT EXISTS idx_applications_user ON applications(user_id);
---------------------APPLICATION CV-----------------------------------




---------------------TECHNOLOGIES langages-----------------------------------
CREATE TABLE IF NOT EXISTS technologies (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) UNIQUE NOT NULL
);
---------------------TECHNOLOGIES langages-----------------------------------




---------------------TECHNOLOGIES OFFERS-----------------------------------
CREATE TABLE IF NOT EXISTS offers_technologies (
    technology_id INT,
    offer_id INT,
    PRIMARY KEY (technology_id, offer_id),
    FOREIGN KEY (technology_id) REFERENCES technologies(id) ON DELETE CASCADE,
    FOREIGN KEY (offer_id) REFERENCES offers(id) ON DELETE CASCADE
);
---------------------TECHNOLOGIES OFFERS-----------------------------------




---------------------BOARD-----------------------------------
CREATE TABLE IF NOT EXISTS board (
    id SERIAL PRIMARY KEY,
    user_id UUID NOT NULL,
    title VARCHAR(255) NOT NULL,
    color VARCHAR(50) DEFAULT '#cfcfcf',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE /*effet cascade qui fera en sorte que si une ligne parent référencée est supp beh les enfants sont void (toutes ligne)*/
);
---------------------BOARD----------------------------------




---------------------BOARD-OFFERS----------------------------------
CREATE TABLE IF NOT EXISTS board_offers (
    board_id INT,
    offer_id INT,
    PRIMARY KEY (board_id, offer_id),
    FOREIGN KEY (board_id) REFERENCES board(id) ON DELETE CASCADE,
    FOREIGN KEY (offer_id) REFERENCES offers(id) ON DELETE CASCADE
);
---------------------BOARD-OFFERS----------------------------------




---------------------BOT-----------------------------------
CREATE TABLE IF NOT EXISTS chatbot_messages (
    id SERIAL PRIMARY KEY,
    user_id UUID,
    message TEXT,
    is_bot BOOLEAN,
    firstname VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
---------------------BOT--------------------------------
