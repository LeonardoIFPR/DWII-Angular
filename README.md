# 💼 Meu Portfólio - Angular & PHP API

Este é um projeto de portfólio pessoal desenvolvido em Angular, criado com o objetivo de apresentar minhas habilidades, projetos desenvolvidos e trajetória profissional. A aplicação consome uma API dinâmica desenvolvida em PHP para listagem de projetos e tecnologias.

---

## 🛠️ Ambiente de Desenvolvimento (Reprodutibilidade)

Para garantir que o projeto execute exatamente da mesma forma em qualquer máquina, as seguintes versões de ferramentas foram utilizadas no desenvolvimento:

* **Node.js:** `v24.14.0`
* **Package Manager (npm):** `11.9.0`
* **Angular CLI:** `21.2.13`
* **Framework Principal:** Angular 21
* **PHP (Backend):** `v8.3.6`
* **Banco de Dados:** MariaDB `10.11.14`

---

## 📦 Configuração do Banco de Dados (MariaDB)

Antes de rodar a API, acesse o terminal do seu banco de dados e execute o script abaixo para criar o banco de dados `dwii_db` e as tabelas necessárias:

```sql
CREATE DATABASE dwii_db;
USE dwii_db;

CREATE TABLE projetos (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    nome VARCHAR(120) NOT NULL,
    descricao TEXT NOT NULL,
    tecnologias VARCHAR(200) NOT NULL,
    link_github VARCHAR(300) NULL DEFAULT NULL,
    ano YEAR NOT NULL,
    status ENUM('rascunho','publicado','arquivado') NOT NULL DEFAULT 'rascunho',
    criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em DATETIME NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE tecnologias (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    nome VARCHAR(100) NOT NULL,
    categoria VARCHAR(50) NOT NULL,
    descricao TEXT,
    ano_criacao INT,
    status ENUM('ativo','inativo') NOT NULL DEFAULT 'ativo',
    criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

## 🎯 Autoavaliação
Conceito pretendido: A

Justificativa (cite o arquivo de cada critério):
- Consumo da API (Projetos): projeto.service.ts (GET) + projetos.ts (subscribe)
- Catalogo + botao GitHub: tecnologia.service.ts + projetos.html (mat-card-actions)
- Boas praticas: a URL/HTTP fica no service; o componente so exibe
- Acho que fui bem, busco o conceito A nesta atividade minhas alterações nos arquivos para isso foram o uso do async para fazer com que carregase os dados sem ter que clicar no link 2 vezes e um if else nos arquivos para mostrar uma determinada mensagem caso não haja projetos ou tecnologias cadastradas 

### aula 22:a API le o banco  

antes de subir o Banco o MARIADB precisa estar de pe 

    sudo service mariadb start
    cd api-node
    node server.js

Rotas que leem do "dwii_db"

    curl -i http://localhost:3000/api/projetos
    curl -i http://localhost:3000/api/projetos/5
    curl -i http://localhost:3000/api/tecnologias


### Aula 23: a API cria, altera e apaga

A API em uso e a de `api-node/`. Os arquivos `api/*.php` e `conexao.php` ficam no
repositorio como historico do 2o trimestre.

    curl -i -X POST http://localhost:3000/api/projetos -H "Content-Type: application/json" -d '{"nome":"Projeto de teste","ano":2026}'
    curl -i -X PUT http://localhost:3000/api/projetos/7 -H "Content-Type: application/json" -d '{"nome":"Projeto de teste (editado)","ano":2026}'
    curl -i -X DELETE http://localhost:3000/api/projetos/7

### Aula 24: a tranca

Quem escreve precisa de um token. Antes do primeiro uso, crie a tabela e o dono. Substitua `SEU_EMAIL` e `SUA_SENHA` pelos seus dados; não publique sua senha:

    sudo mariadb dwii_db < sql/usuarios.sql
    cd api-node
    npm install
    node criar-usuario.js SEU_EMAIL SUA_SENHA

Login e escrita com o token:

    curl -i -X POST http://localhost:3000/api/login -H "Content-Type: application/json" -d '{"email":"SEU_EMAIL","senha":"SUA_SENHA"}'
    curl -i -X POST http://localhost:3000/api/projetos -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"nome":"Projeto com tranca","ano":2026}'
    curl -i -X PUT http://localhost:3000/api/projetos/8 -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"nome":"Projeto com tranca (editado)","ano":2026}'


### Aula 24: melhorias na API e autenticação

Alterações para melhorar a segurança e o funcionamento da API.

- Adicionamos `try/catch` no GET por ID para tratar erros do servidor com status 500.
- Criamos o GET `/api/projetos/todos`, que permite visualizar projetos publicados e rascunhos somente com token.
- Protegemos os DELETE de projetos e tecnologias usando `autenticar`.
- Adicionamos o `COALESCE` no PUT para permitir alterar o status do projeto e manter o antigo caso não seja enviado outro.
- Alteramos a validade do JWT de 2h para 1h para diminuir o tempo de utilização caso o token seja roubado.
- Adicionamos quatro comentários sobre o `SEGREDO` e a Aula 29 no `server.js`.
- O login retorna a mesma mensagem para email inexistente e senha incorreta, sem revelar se um email está cadastrado.

### Como rodar a API do zero

Primeiro iniciamos o banco, executamos `setup.sql` e `usuarios.sql`, instalamos as dependências e criamos o usuário.

Na raiz do repositório:

```bash
sudo service mariadb start
sudo mariadb < portfolio-angular/sql/setup.sql
sudo mariadb dwii_db < portfolio-angular/sql/usuarios.sql
cd portfolio-angular/api-node
npm install
```

Criamos o administrador com nosso próprio email e senha, sem publicar a senha no GitHub.

```bash
read -r -p "Email: " EMAIL
read -r -s -p "Senha: " SENHA
echo
node criar-usuario.js "$EMAIL" "$SENHA"
unset EMAIL SENHA
node server.js
```

### Testes das alterações

Os resultados abaixo foram obtidos na API com o MariaDB em execução. Os pedidos HTTP foram executados com um script de teste; os comandos equivalentes estão abaixo. Os registros de teste foram removidos ao final. Para repetir, obtenha o token pelo login e use os IDs retornados pelo seu POST.

**GET projetos públicos:**

```bash
curl -i http://localhost:3000/api/projetos
```

Resposta obtida:

```text
HTTP/1.1 200 OK
[{"id":1,"nome":"Portfolio Pessoal","descricao":"Site de portfolio responsivo com PHP, PDO e MariaDB, painel admin e login.","link_github":"https://github.com/usuario/portfolio","ano":2026},{"id":5,"nome":"API de Clima","descricao":"Microsservico que consome uma API publica e devolve a previsao em JSON.","link_github":"https://github.com/usuario/clima","ano":2026},{"id":10,"nome":"Projeto de teste","descricao":"","link_github":"","ano":2026},{"id":11,"nome":"Projeto de teste 2","descricao":"","link_github":"","ano":2026},{"id":15,"nome":"Qualquer um cria","descricao":"","link_github":"","ano":2026},{"id":16,"nome":"Projeto com tranca","descricao":"","link_github":"","ano":2026},{"id":17,"nome":"teste aula 24","descricao":"um teste para testar as mudanças feitas por mim ","link_github":"https://github.com/LeonardoIFPR/2026-DWII","ano":2026},{"id":18,"nome":"Projeto com tranca","descricao":"","link_github":"","ano":2026},{"id":3,"nome":"App de Tarefas","descricao":"Lista de tarefas com categorias, prazos e filtro por status.","link_github":"https://github.com/usuario/tarefas","ano":2025},{"id":4,"nome":"Loja Virtual (prototipo)","descricao":"Catalogo de produtos com carrinho e checkout simulado.","link_github":"https://github.com/usuario/loja","ano":2024}]
```

**GET tecnologias:**

```bash
curl -i http://localhost:3000/api/tecnologias
```

Resposta obtida:

```text
HTTP/1.1 200 OK
[{"id":4,"nome":"PHP","categoria":"Backend","descricao":"Linguagem server-side para web dinamica.","ano_criacao":1994},{"id":5,"nome":"MariaDB","categoria":"Banco de Dados","descricao":"SGBD relacional open-source.","ano_criacao":2009},{"id":6,"nome":"Git","categoria":"DevOps","descricao":"Sistema de controle de versao distribuido.","ano_criacao":2005},{"id":2,"nome":"CSS","categoria":"Frontend","descricao":"Linguagem de estilos para apresentacao visual.","ano_criacao":1996},{"id":1,"nome":"HTML","categoria":"Frontend","descricao":"Linguagem de marcacao para estrutura de paginas.","ano_criacao":1993},{"id":3,"nome":"JavaScript","categoria":"Frontend","descricao":"Linguagem de programacao para o navegador.","ano_criacao":1995}]
```

**GET projeto inexistente:**

```bash
curl -i http://localhost:3000/api/projetos/99999999
```

Resposta obtida:

```text
HTTP/1.1 404 Not Found
{"erro":"projeto não encontrado"}
```

**POST projeto autenticado:**

```bash
curl -i -X POST http://localhost:3000/api/projetos -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"nome":"Projeto temporário de teste","ano":2026}'
```

Resposta obtida:

```text
HTTP/1.1 201 Created
{"id":20}
```

**PUT projeto autenticado:**

```bash
curl -i -X PUT http://localhost:3000/api/projetos/20 -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"nome":"Projeto temporário editado","ano":2026,"status":"rascunho"}'
```

Resposta obtida:

```text
HTTP/1.1 200 OK
{"mensagem":"Projeto atualizado"}
```

**DELETE projeto autenticado:**

```bash
curl -i -X DELETE http://localhost:3000/api/projetos/20 -H "Authorization: Bearer $TOKEN"
```

Resposta obtida:

```text
HTTP/1.1 204 No Content
(sem corpo)
```

**POST tecnologia autenticado:**

```bash
curl -i -X POST http://localhost:3000/api/tecnologias -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"nome":"Tecnologia temporária de teste","categoria":"Teste"}'
```

Resposta obtida:

```text
HTTP/1.1 201 Created
{"id":8}
```

**PUT tecnologia autenticado:**

```bash
curl -i -X PUT http://localhost:3000/api/tecnologias/8 -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"nome":"Tecnologia temporária editada","categoria":"Teste"}'
```

Resposta obtida:

```text
HTTP/1.1 200 OK
{"mensagem":"Tecnologia atualizado"}
```

**DELETE tecnologia autenticado:**

```bash
curl -i -X DELETE http://localhost:3000/api/tecnologias/8 -H "Authorization: Bearer $TOKEN"
```

Resposta obtida:

```text
HTTP/1.1 204 No Content
(sem corpo)
```

### Testes da tranca

Os testes usaram um usuário temporário, removido ao final. A senha e o token não são publicados; dados de rascunhos foram ocultados da resposta privada. Os pedidos HTTP foram executados com um script de teste; os comandos equivalentes estão abaixo.

**Login sem dados:**

```bash
curl -i -X POST http://localhost:3000/api/login -H "Content-Type: application/json" -d '{}'
```

Resposta obtida:

```text
HTTP/1.1 400 Bad Request
{"erro":"Informe email e senha"}
```

**Login com email inexistente:**

```bash
curl -i -X POST http://localhost:3000/api/login -H "Content-Type: application/json" -d '{"email":"<EMAIL_DE_TESTE>","senha":"<senha>"}'
```

Resposta obtida:

```text
HTTP/1.1 401 Unauthorized
{"erro":"Email ou senha invalidos"}
```

**Login com senha incorreta:**

```bash
curl -i -X POST http://localhost:3000/api/login -H "Content-Type: application/json" -d '{"email":"<EMAIL_DE_TESTE>","senha":"<senha>"}'
```

Resposta obtida:

```text
HTTP/1.1 401 Unauthorized
{"erro":"Email ou senha invalidos"}
```

**POST projeto sem token:**

```bash
curl -i -X POST http://localhost:3000/api/projetos
```

Resposta obtida:

```text
HTTP/1.1 401 Unauthorized
{"erro":"Token ausente"}
```

**PUT projeto sem token:**

```bash
curl -i -X PUT http://localhost:3000/api/projetos/1
```

Resposta obtida:

```text
HTTP/1.1 401 Unauthorized
{"erro":"Token ausente"}
```

**DELETE projeto sem token:**

```bash
curl -i -X DELETE http://localhost:3000/api/projetos/1
```

Resposta obtida:

```text
HTTP/1.1 401 Unauthorized
{"erro":"Token ausente"}
```

**GET todos sem token:**

```bash
curl -i http://localhost:3000/api/projetos/todos
```

Resposta obtida:

```text
HTTP/1.1 401 Unauthorized
{"erro":"Token ausente"}
```

**GET todos com token inválido:**

```bash
curl -i http://localhost:3000/api/projetos/todos -H "Authorization: Bearer invalido"
```

Resposta obtida:

```text
HTTP/1.1 401 Unauthorized
{"erro":"Token invalido ou expirado"}
```

**Login correto:**

```bash
curl -i -X POST http://localhost:3000/api/login -H "Content-Type: application/json" -d '{"email":"<EMAIL_DE_TESTE>","senha":"<senha>"}'
```

Resposta obtida:

```text
HTTP/1.1 200 OK
{"token":"<TOKEN_REDACTED>"}
```

**GET todos autenticado:**

```bash
curl -i http://localhost:3000/api/projetos/todos -H "Authorization: Bearer $TOKEN"
```

Resposta obtida:

```text
HTTP/1.1 200 OK
[{"id":18,"nome":"Projeto com tranca","descricao":"","tecnologias":"","link_github":"","ano":2026,"status":"publicado"},{"id":17,"nome":"teste aula 24","descricao":"um teste para testar as mudanças feitas por mim ","tecnologias":"node.js","link_github":"https://github.com/LeonardoIFPR/2026-DWII","ano":2026,"status":"publicado"},{"id":16,"nome":"Projeto com tranca","descricao":"","tecnologias":"","link_github":"","ano":2026,"status":"publicado"},{"id":15,"nome":"Qualquer um cria","descricao":"","tecnologias":"","link_github":"","ano":2026,"status":"publicado"},{"id":11,"nome":"Projeto de teste 2","descricao":"","tecnologias":"","link_github":"","ano":2026,"status":"publicado"},{"id":10,"nome":"Projeto de teste","descricao":"","tecnologias":"","link_github":"","ano":2026,"status":"publicado"},{"status":"rascunho","dados":"<ocultos>"},{"id":5,"nome":"API de Clima","descricao":"Microsservico que consome uma API publica e devolve a previsao em JSON.","tecnologias":"PHP, REST","link_github":"https://github.com/usuario/clima","ano":2026,"status":"publicado"},{"id":1,"nome":"Portfolio Pessoal","descricao":"Site de portfolio responsivo com PHP, PDO e MariaDB, painel admin e login.","tecnologias":"PHP, MariaDB, CSS","link_github":"https://github.com/usuario/portfolio","ano":2026,"status":"publicado"},{"id":3,"nome":"App de Tarefas","descricao":"Lista de tarefas com categorias, prazos e filtro por status.","tecnologias":"JavaScript, HTML, CSS","link_github":"https://github.com/usuario/tarefas","ano":2025,"status":"publicado"},{"id":4,"nome":"Loja Virtual (prototipo)","descricao":"Catalogo de produtos com carrinho e checkout simulado.","tecnologias":"PHP, MariaDB, JavaScript","link_github":"https://github.com/usuario/loja","ano":2024,"status":"publicado"}]
```

### Rotas e autenticação

| Rota                | Verbo  | Token |
| ------------------- | ------ | ----- |
| /api/projetos       | GET    | Não   |
| /api/projetos/      | GET    | Não   |
| /api/projetos/todos | GET    | Sim   |
| /api/projetos       | POST   | Sim   |
| /api/projetos/      | PUT    | Sim   |
| /api/projetos/      | DELETE | Sim   |
| /api/tecnologias    | GET    | Não   |
| /api/tecnologias    | POST   | Sim   |
| /api/tecnologias/   | PUT    | Sim   |
| /api/tecnologias/   | DELETE | Sim   |
| /api/login          | POST   | Não   |

### O que esta API ainda não faz

- Não possui recuperação de senha por email.
- Não permite invalidar individualmente um token JWT antes de ele expirar.

### GitHub

Adicionamos `.gitignore` com `node_modules/` e retiramos as dependências do versionamento.

### Aula 25: O portfolio em React

o front novo nasce em "portfolio-react/" (Vite + REACT), o lado do Angular. Para rodar 

    cd portfolio-react
    npm install
    npm run dev

A tela abre na porta 5173. Atualmente, os projetos são carregados da API.

### Aula 26: estado, lista e formulario

Os projetos sairam do `App.jsx` e moram em `src/projetos.js`. A tela os desenha com `map`.

O formulario de contato (`src/Contato.jsx`) guarda o que a pessoa digita no estado, com `useState`.
Ele ainda nao envia nada: avisa e limpa os campos. O envio de verdade chega com a API.

### Aula 27: os projetos vem da API

O front busca os projetos e o catalogo na API em Node, com `fetch` dentro de um `useEffect`.
O endereco da API fica em `src/api.js`. O arquivo `src/projetos.js` saiu: os dados moram no banco.

Para a tela mostrar os dados, a API precisa estar de pe, com a porta 3000 em Public:

    sudo service mariadb start
    cd portfolio-angular/api-node
    node server.js

### Aula 28: catálogo, gestão e rotas

No front React, os endereços são:

- `/`: mostra os projetos, o catálogo de tecnologias e o formulário de contato.
- `/gestao`: mostra o login e, após a autenticação, o formulário para cadastrar projetos.
- Qualquer outro endereço: mostra a página não encontrada.

O catálogo busca as tecnologias na API. O cadastro de projetos envia o token e os dados preenchidos para a API.

### Telas e pedidos do front

| Tela | Pedido à API | Token |
| --- | --- | --- |
| Início | `GET /api/projetos` e `GET /api/tecnologias` | Não |
| Gestão: login | `POST /api/login` | Não |
| Gestão: listar | `GET /api/projetos/todos` | Sim |
| Gestão: cadastrar | `POST /api/projetos` | Sim |
| Gestão: editar | `PUT /api/projetos/:id` | Sim |
| Gestão: excluir | `DELETE /api/projetos/:id` | Sim |
| Página não encontrada | Nenhum | Não |

### O que este front ainda não faz

Limites do front: o formulário de contato só mostra uma mensagem na tela e não envia dados; a cópia de reserva de projetos é estática e não reflete automaticamente alterações do banco.

Configure `VITE_API_URL` em `portfolio-react/.env` com o endereço da API (há um exemplo em `.env.example`). Após alterar o endereço, gere novamente o site. Quando a API não responde, o início carrega `public/projetos.json` e informa que está mostrando uma cópia de reserva.

Esconder a gestão no navegador não impede pedidos diretos à API. A proteção fica no servidor: o middleware valida o token antes de autorizar as operações protegidas.

### Com a API e sem a API

| Tela | Com a API | Sem a API |
| --- | --- | --- |
| Início | Projetos e tecnologias do banco | Mostra as cópias de reserva e seus avisos |
| Gestão | Login e, após autenticar, lista e cadastro | Informa que a API está indisponível |

Projetos novos aparecem sem nova publicação porque o front consulta a API a cada carregamento. Mudanças no CSS fazem parte do código estático e precisam de novo build e publicação.

O SEGREDO no código não deve ir para produção porque qualquer pessoa com acesso ao arquivo pode gerar tokens válidos. Na Aula 29, o front é publicado como arquivo estático; o segredo da API permanece no servidor, não no `.env` do front. Para produção, deve ser configurado em uma variável de ambiente no servidor.

### Aula 29: o Portfolio publicado
​
Site: https://leonardoifpr.github.io/DWII-Angular/
​
O front publicado mora no GitHub Pages, que serve a pasta `docs/` deste repositorio. A API e o banco continuam
no Codespace: com o Codespace desligado, o site abre e avisa que nao conseguiu carregar os projetos.
​
Para publicar de novo depois de mudar o front:
​
    cd portfolio-react
    npm run publicar
    cd ..
    git add docs portfolio-react
    git commit -m "Publica o Portfolio"
    git push
​
Antes de mostrar o site para alguem: abrir o Codespace, subir o banco e a API, e por a porta 3000 em Public
(ela volta para Private quando o Codespace reinicia).

Usei o ChatGPT para ajudar a corrigir e testar a API, o front e a documentação das entregas.
