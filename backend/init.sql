---------------------USER-----------------------------------
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    firstname VARCHAR(255) NOT NULL,
    lastname VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    city VARCHAR(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS user_profiles (
    user_id INT PRIMARY KEY,
    full_name VARCHAR(255),
    age INT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
---------------------USER-----------------------------------





---------------------CITY-----------------------------------
CREATE TABLE IF NOT EXISTS cities_enterprise (
    id INT AUTOINCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    number_job INT NOT NULL,
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
---------------------CITY-----------------------------------





---------------------ENTERPRISE-----------------------------------
CREATE TABLE IF NOT EXISTS enterprise (
    id INT AUTOINCREMENT PRIMARY KEY
    subtitle VARCHAR(255) NOT NULL,
    city VARCHAR(255) NOT NULL,
    country VARCHAR(255) NOT NULL,
    experiences VARCHAR(255) NOT NULL,
    salary INT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
---------------------ENTERPRISE-----------------------------------





---------------------COMPANIES-----------------------------------
CREATE TABLE IF NOT EXISTS companies (
    id INT AUTOINCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL
)ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
---------------------COMPANIES-----------------------------------




---------------------PROFESSIONS-----------------------------------
CREATE TABLE IF NOT EXISTS professions (
    id INT AUTOINCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
---------------------PROFESSIONS-----------------------------------





---------------------TECHNOLOGIES langages-----------------------------------
CREATE TABLE IF NOT EXISTS technologies (
    id INT AUTOINCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
---------------------TECHNOLOGIES langages-----------------------------------





---------------------BOT-----------------------------------
CREATE TABLE IF NOT EXISTS userbot (
    id INT PRIMARY KEY,
    firstname VARCHAR(255) NOT NULL,
    messages VARCHAR(255) NOT NULL,
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
---------------------BOT-----------------------------------





---------------------BOARD-----------------------------------
CREATE TABLE IF NOT EXISTS `board` (
    int AUTOINCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    color VARCHAR(255) NOT NULL DEFAULT '#cfcfcf',
    created_at VARCHAR(255) NOT NULL,
    FOREIGN KEY (user_id) REFERENCES `users` (id) ON DELETE CASCADE /*effet cascade qui fera en sorte que si une ligne parent référencée est supp beh les enfants sont void (toutes ligne)*/
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
---------------------BOARD----------------------------------




