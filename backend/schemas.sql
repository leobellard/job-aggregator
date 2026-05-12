---------------------USER-----------------------------------
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    firstname VARCHAR(255) NOT NULL,
    lastname VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    city VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE IF NOT EXISTS user_profiles (
    user_id INT PRIMARY KEY,
    age INT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);


CREATE TABLE IF NOT EXISTS skills (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) UNIQUE NOT NULL
);


CREATE TABLE IF NOT EXISTS user_skills (
    user_id INT,
    skill_id INT,
    PRIMARY KEY (user_id, skill_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE
);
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
    external_id SERIAL UNIQUE PRIMARY KEY,
    source,
    title VARCHAR(255) NOT NULL,
    description VARCHAR(255) NOT NULL,
    company_name VARCHAR(255) NOT NULL,
    city VARCHAR(255) NOT NULL,
    country VARCHAR(255) NOT NULL,
    location_display VARCHAR(255) NOT NULL,
    contract_type_raw VARCHAR(255) NOT NULL,
    contract_type_unified VARCHAR(255) NOT NULL,
    remote_type VARCHAR(255) NOT NULL,
    salary_min_original INT,
    salary_max_original INT,
    original_currency INT,
    salary_min_eur INT,
    salary_max_eur INT,
    experience_years INT,
    tech_stack VARCHAR(255) NOT NULL,
    posted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ai_summary VARCHAR(255) NOT NULL,
    is_active VARCHAR(255) NOT NULL,
    is_duplicate VARCHAR(255) NOT NULL,
    eu_work_permit_required VARCHAR(255) NOT NULL,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
    FOREIGN KEY (city_id) REFERENCES cities(id) ON DELETE SET NULL,
    FOREIGN KEY (profession_id) REFERENCES professions(id) ON DELETE SET NULL
);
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
    user_id INT NOT NULL,
    offer_id INT NOT NULL,
    status application_status DEFAULT 'saved',
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (offer_id) REFERENCES offers(id) ON DELETE CASCADE,
    UNIQUE (user_id, offer_id)
);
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
    user_id INT NOT NULL,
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
    user_id INT,
    message TEXT,
    is_bot BOOLEAN,
    firstname VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
---------------------BOT-----------------------------------













