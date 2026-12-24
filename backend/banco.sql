CREATE TABLE accounts (
    id INT NOT NULL AUTO_INCREMENT,
    nome VARCHAR(255) NOT NULL,
    saldo DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    PRIMARY KEY (id),
    UNIQUE KEY id_UNIQUE (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE transactions (
    id INT NOT NULL AUTO_INCREMENT,
    pluggy_id CHAR(36) NOT NULL,
    account_id INT NOT NULL,
    type ENUM('entrada','saida') NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    date DATETIME NOT NULL,
    name VARCHAR(150) NOT NULL,
    nickname VARCHAR(100) DEFAULT NULL,
    description TEXT,
    category ENUM('alimentacao','transporte','moradia','saude','educacao','lazer','compras','assinaturas','vestuario','tecnologia','servicos','impostos','seguros','viagens','presentes','doacoes','salario','freelance','vendas','investimentos','rendimentos','materia_prima','equipamentos','manutencao','marketing','logistica','transferencias','reembolsos','outros','nao_classificado') NOT NULL DEFAULT 'nao_classificado',
    category_suggestion VARCHAR(30) DEFAULT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY pluggy_id (pluggy_id),
    KEY idx_account_date (account_id, date),
    CONSTRAINT transactions_ibfk_1 FOREIGN KEY (account_id) REFERENCES accounts (id),
    CONSTRAINT chk_amount CHECK (amount > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE subscriptions (
    id INT NOT NULL AUTO_INCREMENT,
    account_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    name_extrato VARCHAR(150) NOT NULL,
    tipo ENUM('mensal','anual') NOT NULL DEFAULT 'mensal',
    dia_pagamento TINYINT NOT NULL,
    mes_pagamento TINYINT DEFAULT NULL,
    pausada TINYINT(1) NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    KEY account_id (account_id),
    CONSTRAINT subscriptions_ibfk_1 FOREIGN KEY (account_id) REFERENCES accounts (id),
    CONSTRAINT subscriptions_chk_1 CHECK (amount > 0),
    CONSTRAINT subscriptions_chk_2 CHECK (dia_pagamento BETWEEN 1 AND 31),
    CONSTRAINT subscriptions_chk_3 CHECK (mes_pagamento BETWEEN 1 AND 12),
    CONSTRAINT subscriptions_chk_4 CHECK (tipo = 'mensal' OR mes_pagamento IS NOT NULL)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE subscription_marks (
    subscription_id INT NOT NULL,
    mes CHAR(7) NOT NULL,
    paga TINYINT(1) NOT NULL,
    PRIMARY KEY (subscription_id, mes),
    CONSTRAINT subscription_marks_ibfk_1 FOREIGN KEY (subscription_id) REFERENCES subscriptions (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO accounts (id, nome) VALUES
    (1, 'Sem dono'),
    (2, 'Pessoal'),
    (3, 'Pai'),
    (4, 'Empresa');
