-- CRIAÇÃO DO BANCO
CREATE DATABASE IF NOT EXISTS oficinas_db
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE oficinas_db;

------------------------------------------------------------
-- TABELA DE USUÁRIOS
-- Professor, Tutor, Aluno
------------------------------------------------------------
CREATE TABLE users (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  nome         VARCHAR(150)  NOT NULL,
  email        VARCHAR(150)  NOT NULL UNIQUE,
  senha_hash   VARCHAR(255)  NOT NULL,
  tipo         ENUM('PROFESSOR', 'TUTOR', 'ALUNO') NOT NULL,
  criado_em    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

------------------------------------------------------------
-- TABELA DE OFICINAS
------------------------------------------------------------
CREATE TABLE workshops (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  titulo         VARCHAR(150) NOT NULL,
  descricao      TEXT         NOT NULL,
  tema           VARCHAR(150) NOT NULL,
  horario_inicio DATETIME     NOT NULL,
  horario_fim    DATETIME     NOT NULL,
  capacidade     INT          NOT NULL,
  tutor_id       INT          NOT NULL,
  professor_id   INT          NOT NULL,
  ativo          TINYINT(1)   NOT NULL DEFAULT 1,
  criado_em      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_workshops_tutor
    FOREIGN KEY (tutor_id) REFERENCES users(id),
  CONSTRAINT fk_workshops_professor
    FOREIGN KEY (professor_id) REFERENCES users(id)
) ENGINE=InnoDB;

------------------------------------------------------------
-- TABELA DE INSCRIÇÕES
------------------------------------------------------------
CREATE TABLE enrollments (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  aluno_id       INT NOT NULL,
  workshop_id    INT NOT NULL,
  data_inscricao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status         ENUM('INSCRITO', 'CANCELADO') NOT NULL DEFAULT 'INSCRITO',
  CONSTRAINT fk_enrollments_aluno
    FOREIGN KEY (aluno_id) REFERENCES users(id),
  CONSTRAINT fk_enrollments_workshop
    FOREIGN KEY (workshop_id) REFERENCES workshops(id),
  CONSTRAINT uq_enrollment_unique_aluno_oficina
    UNIQUE (aluno_id, workshop_id)
) ENGINE=InnoDB;

------------------------------------------------------------
-- TABELA DE PRESENÇAS
------------------------------------------------------------
CREATE TABLE attendance (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  enrollment_id INT  NOT NULL,
  data_encontro DATE NOT NULL,
  presente      TINYINT(1) NOT NULL DEFAULT 0,
  CONSTRAINT fk_attendance_enrollment
    FOREIGN KEY (enrollment_id) REFERENCES enrollments(id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

------------------------------------------------------------
-- TABELA DE FEEDBACKS (OPCIONAL PARA RELATÓRIOS)
------------------------------------------------------------
CREATE TABLE feedbacks (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  workshop_id INT       NOT NULL,
  aluno_id    INT       NOT NULL,
  comentario  TEXT,
  nota        INT,
  criado_em   DATETIME  NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_feedback_nota CHECK (nota BETWEEN 0 AND 10),
  CONSTRAINT fk_feedbacks_workshop
    FOREIGN KEY (workshop_id) REFERENCES workshops(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_feedbacks_aluno
    FOREIGN KEY (aluno_id) REFERENCES users(id)
    ON DELETE CASCADE
) ENGINE=InnoDB;
