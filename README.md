Grupo 
Antonio Augusto Polizel Passeto
Gabriel Pereira Garcia 
Debora Almeida 
Natália Barbosa


🚀 Como rodar o sistema localmente
1. Pré-requisitos

Antes de tudo, é preciso ter instalado na máquina:

Node.js (versão 18+ recomendada)

npm (vem junto com o Node)

MySQL 8+

Git

2. Clonar o repositório
git clone https://github.com/AntonioPassetoA/Certificadora-De-Compet-ncia-Identit-ria.git
cd Certificadora-De-Compet-ncia-Identit-ria/backend

3. Criar o banco de dados e as tabelas

Abrir o MySQL Workbench (ou outro cliente MySQL).

Executar o script abaixo:

-- Criar o banco de dados
CREATE DATABASE IF NOT EXISTS oficinas_db;
USE oficinas_db;

-- Tabela de usuários
CREATE TABLE IF NOT EXISTS users (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  senha_hash VARCHAR(255) NOT NULL,
  tipo ENUM('PROFESSOR','TUTOR','ALUNO') NOT NULL,
  criado_em DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de oficinas
CREATE TABLE IF NOT EXISTS workshops (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  titulo VARCHAR(150) NOT NULL,
  descricao TEXT NOT NULL,
  tema VARCHAR(150) NOT NULL,
  horario_inicio DATETIME NOT NULL,
  horario_fim DATETIME NOT NULL,
  capacidade INT NOT NULL,
  tutor_id INT NOT NULL,
  professor_id INT NOT NULL,
  ativo TINYINT(1) DEFAULT 1,
  criado_em DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_workshops_tutor FOREIGN KEY (tutor_id) REFERENCES users(id),
  CONSTRAINT fk_workshops_professor FOREIGN KEY (professor_id) REFERENCES users(id)
);

-- Tabela de inscrições
CREATE TABLE IF NOT EXISTS enrollments (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  aluno_id INT NOT NULL,
  workshop_id INT NOT NULL,
  data_inscricao DATETIME DEFAULT CURRENT_TIMESTAMP,
  status ENUM('INSCRITO','CANCELADO') DEFAULT 'INSCRITO',
  CONSTRAINT fk_enrollments_aluno FOREIGN KEY (aluno_id) REFERENCES users(id),
  CONSTRAINT fk_enrollments_workshop FOREIGN KEY (workshop_id) REFERENCES workshops(id)
);

-- Tabela de frequência
CREATE TABLE IF NOT EXISTS attendance (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  enrollment_id INT NOT NULL,
  data_encontro DATE NOT NULL,
  presente TINYINT(1) DEFAULT 1,
  CONSTRAINT fk_attendance_enrollment FOREIGN KEY (enrollment_id) REFERENCES enrollments(id)
);

4. Configurar o arquivo .env

Na pasta backend, criar um arquivo chamado .env com o conteúdo:

PORT=3000

DB_HOST=localhost
DB_PORT=3306
DB_NAME=oficinas_db
DB_USER=SEU_USUARIO_DO_MYSQL
DB_PASSWORD=SUA_SENHA_DO_MYSQL

JWT_SECRET=uma_chave_bem_segura_aqui
JWT_EXPIRES_IN=1h


Importante: trocar SEU_USUARIO_DO_MYSQL e SUA_SENHA_DO_MYSQL pelos dados reais da instalação MySQL local.

5. Instalar as dependências do backend

Dentro da pasta backend:

npm install


Isso instala as bibliotecas usadas no projeto, como Express, Sequelize, MySQL2, JWT, bcrypt, etc.

6. Estrutura da interface (frontend simples)

A interface web (HTML/CSS/JS puro) fica na pasta:

backend/public/
  index.html   → tela de login/registro e painel
  styles.css   → estilos (visual da tela)
  app.js       → chamadas à API e lógica de interface


O próprio Express serve esses arquivos estáticos.
No server.js, isso é feito com:

app.use(express.static(path.join(__dirname, '../public')));


Assim, acessar http://localhost:3000/ abre diretamente a tela de autenticação.

7. Subir o servidor

Ainda na pasta backend, rodar:

npm run dev


Saída esperada no terminal:

DB_USER carregado: "root" (ou o usuário que você configurou)
✅ Conectado ao banco MySQL com sucesso!
Servidor rodando na porta 3000

8. Acessar o sistema

Abrir o navegador em:
👉 http://localhost:3000/

Tela inicial mostra:

Card “Entrar” (login)

Card “Criar conta” (registro), lado a lado.

9. Roteiro rápido de teste (para o colega/professor)

Criar usuários

Criar um usuário do tipo PROFESSOR

Criar um usuário do tipo TUTOR

Criar um usuário do tipo ALUNO

Login como PROFESSOR

Fazer login com o professor

Acessar o painel do professor

Criar uma nova oficina informando:

título, tema, descrição

data/hora de início e fim

capacidade

tutor_id (ID do usuário tutor criado antes)

Login como ALUNO

Fazer login como aluno

Clicar em “Atualizar lista de oficinas”

Inscrever-se em uma oficina disponível

Ver em “Minhas oficinas” as oficinas em que está inscrito

Login como TUTOR

Fazer login com o tutor

Ver a lista “Oficinas que eu ministro”

Opcional: usar Postman/Insomnia/curl para testar também as rotas da API:

POST /auth/register

POST /auth/login

GET /workshops

POST /workshops

POST /workshops/:id/enroll

GET /dashboard/me
