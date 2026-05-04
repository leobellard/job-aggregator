---------------------USER-----------------------------------
CREATE TABLE IF NOT EXISTS users (
    id SERIAL AUTO_INCREMENT PRIMARY KEY,
    firstname VARCHAR(255) NOT NULL,
    lastname VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    city VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


CREATE TABLE IF NOT EXISTS user_profiles (
    users_id INT PRIMARY KEY,
    age INT,
    stack TEXT,
    FOREIGN KEY (users_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


CREATE TABLE IF NOT EXISTS skills (
    id SERIAL AUTOINCREMENT PRIMARY KEY,
    name VARCHAR(255) UNIQUE NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4


CREATE TABLE IF NOT EXISTS user_skills (
    users_id INT,
    skill_id INT,
    PRIMARY KEY (users_id, skill_id),
    FOREIGN KEY (users_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
---------------------USER-----------------------------------





---------------------PROFESSIONS-----------------------------------
CREATE TABLE IF NOT EXISTS professions (
    id SERIAL AUTOINCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
---------------------PROFESSIONS-----------------------------------





---------------------COMPANIES-----------------------------------
CREATE TABLE IF NOT EXISTS companies (
    id SERIAL AUTOINCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL
)ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
---------------------COMPANIES-----------------------------------





---------------------CITY-----------------------------------
CREATE TABLE IF NOT EXISTS cities (
    id SERIAL AUTOINCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
---------------------CITY-----------------------------------





---------------------OFFERS-----------------------------------
CREATE TABLE IF NOT EXISTS offers (
    id SERIAL AUTOINCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    company_id VARCHAR(255) NOT NULL,
    location VARCHAR(255) NOT NULL,
    contract_type VARCHAR(255) NOT NULL,
    experiences VARCHAR(255) NOT NULL,
    salary_min INT,
    salary_max INT,
    city_id INT,
    profession_id INT,
    FOREIGN KEY (city_id) REFERENCES cities(id) ON DELETE CASCADE,
    FOREIGN KEY (profession_id) REFERENCES professions(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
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
CREATE TABLE IF NOT EXISTS application_cv (
    id SERIAL AUTOINCREMENT PRIMARY KEY,
    users_id INT NOT NULL,
    offers_id INT NOT NULL,
    status application_status DEFAULT 'saved',
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (users_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (offers_id) REFERENCES offers(id) ON DELETE CASCADE,
    UNIQUE (users_id, offers_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
---------------------APPLICATION CV-----------------------------------





---------------------TECHNOLOGIES langages-----------------------------------
CREATE TABLE IF NOT EXISTS technologies (
    id SERIAL AUTOINCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
---------------------TECHNOLOGIES langages-----------------------------------





---------------------TECHNOLOGIES OFFERS-----------------------------------
CREATE TABLE IF NOT EXISTS offers_technologies (
    technologies_id INT,
    offers_id INT,
    PRIMARY KEY (technologies_id, offers_id),
    FOREIGN KEY (technologies_id) REFERENCES technologies(id) ON DELETE CASCADE,
    FOREIGN KEY (offers_id) REFERENCES offers(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
---------------------TECHNOLOGIES OFFERS-----------------------------------





---------------------BOARD-----------------------------------
CREATE TABLE IF NOT EXISTS `board` (
    id SERIAL AUTOINCREMENT PRIMARY KEY,
    users_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    color VARCHAR(255) NOT NULL DEFAULT '#cfcfcf',
    created_at VARCHAR(255) NOT NULL,
    FOREIGN KEY (user_id) REFERENCES `users` (id) ON DELETE CASCADE /*effet cascade qui fera en sorte que si une ligne parent référencée est supp beh les enfants sont void (toutes ligne)*/
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
---------------------BOARD----------------------------------





---------------------BOARD-OFFERS----------------------------------
CREATE TABLE IF NOT EXISTS board_offers (
    board_id INT,
    offers_id INT,
    PRIMARY KEY (board_id, offers_id),
    FOREIGN KEY (board_id) REFERENCES board(id) ON DELETE CASCADE,
    FOREIGN KEY (offers_id) REFERENCES offers(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
---------------------BOARD-OFFERS----------------------------------





---------------------BOT-----------------------------------
CREATE TABLE IF NOT EXISTS chatbot_messages (
    id SERIAL PRIMARY KEY,
    users_id INT,
    message TEXT,
    is_bot BOOLEAN,
    firstname VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
---------------------BOT-----------------------------------

