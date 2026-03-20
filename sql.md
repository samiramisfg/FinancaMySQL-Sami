CREATE DATABASE financeiro;
USE financeiro;

CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    senha VARCHAR(50) NOT NULL
);

CREATE TABLE contas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    descricao VARCHAR(200) NOT NULL,
    valor DECIMAL(10,2) NOT NULL,
    tipo ENUM('pagar', 'receber') NOT NULL,
    usuario_id INT NOT NULL,
    data_vencimento DATE,
    status ENUM('pendente', 'pago') DEFAULT 'pendente',
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- Inserir usuário de teste
INSERT INTO usuarios (nome, email, senha) VALUES ('Usuário Teste', 'teste@email.com', '123456');