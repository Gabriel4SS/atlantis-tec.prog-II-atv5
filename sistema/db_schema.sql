DROP DATABASE IF EXISTS atlantis;
CREATE DATABASE atlantis;
USE atlantis;

CREATE TABLE dependentes (
  dep_id INT PRIMARY KEY AUTO_INCREMENT,
  dep_nome VARCHAR(50),
  dep_cpf VARCHAR(11),
  dep_rg VARCHAR(11)
);

CREATE TABLE clientes (
  cli_id INT PRIMARY KEY AUTO_INCREMENT,
  cli_nome VARCHAR(50),
  cli_cpf VARCHAR(11) UNIQUE,
  cli_rg VARCHAR(11) UNIQUE,
  dep_id INT,
  cli_endereco VARCHAR(255),
  cli_telefone VARCHAR(20),
  FOREIGN KEY (dep_id) REFERENCES dependentes(dep_id)
);

CREATE TABLE acomodacoes (
  aco_id INT PRIMARY KEY AUTO_INCREMENT,
  aco_nome VARCHAR(50),
  aco_descricao VARCHAR(255),
  aco_cama_solteiro INT,
  aco_cama_casal INT,
  aco_suite INT,
  aco_climatizado BOOLEAN,
  aco_diponivel INT DEFAULT 0,
  aco_ocupada INT DEFAULT 0,
  aco_garagem BOOLEAN
);

INSERT INTO acomodacoes (aco_nome, aco_descricao, aco_cama_solteiro, aco_cama_casal, aco_suite, aco_climatizado, aco_diponivel, aco_ocupada, aco_garagem) VALUES
('Solteiro Simples','Acomodação simples para solteiro(a)',1,0,0,1,5,0,0),
('Casal Conforto','Acomodação confortável para casal',0,1,1,1,3,0,1),
('Família Luxo','Acomodação para família com suíte e garagem',2,1,1,1,4,0,1);

CREATE TABLE chekin (
  che_id INT PRIMARY KEY AUTO_INCREMENT,
  che_data_entrada DATETIME,
  che_data_saida DATETIME,
  dep_id INT,
  cli_id INT,
  aco_id INT,
  FOREIGN KEY (dep_id) REFERENCES dependentes(dep_id),
  FOREIGN KEY (cli_id) REFERENCES clientes(cli_id),
  FOREIGN KEY (aco_id) REFERENCES acomodacoes(aco_id)
);

