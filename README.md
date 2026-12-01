# Sistema de Votação Distribuído

Sistema de votação desenvolvido para a disciplina de Sistemas Distribuídos, utilizando Node.js, Prisma, PostgreSQL, Docker, Nginx e k6.

O projeto utiliza múltiplas instâncias da API para permitir o processamento distribuído das requisições, com o Nginx atuando como Load Balancer e distribuindo o tráfego entre as instâncias disponíveis.

## 1. Tecnologias utilizadas

- **Node.js:** execução da aplicação backend.
- **Prisma ORM:** comunicação e gerenciamento do banco de dados.
- **PostgreSQL:** armazenamento dos candidatos e votos.
- **Docker:** containerização dos serviços.
- **Docker Compose:** gerenciamento dos containers e escalabilidade das APIs.
- **Nginx:** Load Balancer responsável pelo encaminhamento das requisições.
- **k6:** ferramenta utilizada para testes de carga e estresse.

## 2. Arquitetura do projeto

A aplicação utiliza a seguinte arquitetura:

```text
                    CLIENTES
                       |
                       |
                  TESTE K6
                       |
                       v
                +-------------+
                |    NGINX    |
                | LoadBalancer|
                +-------------+
                       |
          +------------+------------+
          |            |            |
          v            v            v
      +-------+    +-------+    +-------+
      | API 1 |    | API 2 |    | API 3 |
      +-------+    +-------+    +-------+
          |            |            |
          +------------+------------+
                       |
                       v
                +-------------+
                |  POSTGRESQL |
                +-------------+
```

Todas as instâncias da API utilizam o mesmo banco de dados PostgreSQL.

O Nginx recebe as requisições pela porta 80 e as encaminha para o serviço `api`, que possui três réplicas executadas pelo Docker Compose.

## 3. Pré-requisitos

Antes de executar o projeto, instale:

- Node.js e npm.
- Docker Desktop.
- Git (caso esteja clonando o repositório).
- k6 para executar os testes de estresse.

Verifique as instalações:

```bash
node -v
npm -v
docker --version
docker compose version
k6 version
```

## 4. Configuração inicial do projeto

Clone o repositório e entre na pasta:

```bash
git clone URL_DO_REPOSITORIO
cd NOME_DO_PROJETO
```

Instale as dependências:

```bash
npm install
```

### 4.1. Configuração do Prisma

Gere o Prisma Client:

```bash
npx prisma generate
```

Caso esteja configurando o banco pela primeira vez e o projeto utilize migrations, execute:

```bash
npx prisma migrate dev --name init
```

Se as migrations já estiverem criadas e você estiver preparando o banco para execução, utilize:

```bash
npx prisma migrate deploy
```

**Observação:** escolha o comando adequado ao estado do banco. Não é necessário executar `migrate dev` toda vez que iniciar o projeto.

Caso queira visualizar os dados do banco durante o desenvolvimento:

```bash
npx prisma studio
```

## 5. Executando a aplicação com Docker

O projeto utiliza Docker Compose para iniciar o PostgreSQL, as APIs e o Nginx.

### 5.1. Construir e iniciar os containers

Na raiz do projeto, execute:

```bash
docker compose up -d --build --scale api=3
```

Esse comando:

- Constrói a imagem da API.
- Inicia o PostgreSQL.
- Cria três instâncias da API.
- Inicia o Nginx.
- Executa os serviços em segundo plano.

### 5.2. Verificar os containers

Execute:

```bash
docker compose ps
```

A estrutura esperada é semelhante a:

```text
NAME              SERVICE   STATUS
projeto-db-1      db        Up (healthy)
projeto-api-2     api       Up
projeto-api-3     api       Up
projeto-api-4     api       Up
projeto-nginx-1   nginx     Up
```

Os nomes das réplicas podem variar conforme a execução do Docker Compose.

### 5.3. Consultar os logs

Para visualizar os logs das APIs:

```bash
docker compose logs -f api
```

Para visualizar os logs do Nginx:

```bash
docker compose logs -f nginx
```

Para visualizar os logs do PostgreSQL:

```bash
docker compose logs -f db
```

## 6. Configuração do Load Balancer

O arquivo `nginx.conf` contém a configuração do Nginx.

Configuração utilizada:

```nginx
events {}

http {
    resolver 127.0.0.11 valid=5s ipv6=off;

    upstream api {
        zone api 64k;
        server api:3333 resolve;
    }

    server {
        listen 80;

        location / {
            proxy_pass http://api;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        }
    }
}
```

### Entendendo a configuração

- `listen 80`: recebe requisições HTTP na porta 80.
- `upstream api`: define o grupo de servidores utilizado pelo proxy.
- `server api:3333 resolve`: utiliza o DNS interno do Docker para resolver o serviço da API.
- `resolver 127.0.0.11`: utiliza o DNS interno do Docker.
- `proxy_pass http://api`: encaminha as requisições para o grupo definido no upstream.
- `zone api 64k`: compartilha o estado do upstream entre os processos do Nginx.

O parâmetro `resolve` permite atualizar dinamicamente os endereços IP associados ao serviço.

**Importante:** essa configuração utiliza o DNS do Docker. A existência de três containers não comprova, isoladamente, que todos receberam requisições. A distribuição deve ser validada experimentalmente.

## 7. Acessando a aplicação

Com os containers em execução, a aplicação estará disponível em:

```text
http://localhost
```

As requisições devem ser realizadas através do Nginx, que funciona como ponto de entrada da arquitetura.

Endpoints utilizados nos testes:

| Método | Endpoint | Descrição |
|---|---|---|
| POST | `/vote` | Registrar um voto |
| GET | `/votes` | Consultar os resultados da votação |

Exemplo de requisição para registrar um voto:

```json
{
  "CPF": "12345678901",
  "candidate_id": "UUID_DO_CANDIDATO"
}
```

Resposta esperada:

```text
201 Created
```

A consulta de resultados deve retornar:

```text
200 OK
```

Os formatos completos das respostas dependem da implementação da API.

## 8. Executando testes de estresse com k6

O projeto utiliza o k6 para simular múltiplos usuários realizando requisições simultaneamente.

O arquivo de teste está localizado em:

```text
k6/stress-test.js
```

### 8.1. Estrutura do teste

O teste realiza duas operações:

1. Envia uma requisição POST para `/vote`, registrando um voto.
2. Envia uma requisição GET para `/votes`, consultando os resultados.

Cada usuário virtual utiliza um CPF gerado a partir do seu identificador e número de iteração, evitando a reutilização do mesmo CPF durante a execução normal do teste.

### 8.2. Configuração da carga

A quantidade de usuários virtuais e a duração do teste são configuradas no bloco `stages`.

Exemplo de configuração:

```javascript
export const options = {
  stages: [
    { duration: '1m', target: 100 },
    { duration: '1m', target: 200 },
    { duration: '1m', target: 300 },
    { duration: '1m', target: 400 },
    { duration: '2m', target: 500 },
    { duration: '30s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.05'],
    http_req_duration: ['p(95)<500'],
  },
};
```

Os estágios aumentam progressivamente a quantidade de usuários virtuais até atingir 500.

Os thresholds definem critérios de aprovação:

- Taxa de falhas HTTP inferior a 5%.
- Latência P95 inferior a 500 ms.

### 8.3. Executar o teste

Na raiz do projeto:

```bash
k6 run ./k6/stress-test.js
```

No PowerShell também é possível utilizar:

```powershell
k6 run .\k6\stress-test.js
```

### 8.4. Entendendo os resultados

Ao finalizar o teste, o k6 apresenta diversas métricas.

| Métrica | Significado |
|---|---|
| `http_reqs` | Quantidade total de requisições HTTP |
| `http_reqs/s` | Requisições processadas por segundo |
| `http_req_duration` | Tempo de resposta das requisições |
| `avg` | Tempo médio de resposta |
| `med` | Mediana do tempo de resposta |
| `p(90)` | Tempo abaixo do qual 90% das requisições foram concluídas |
| `p(95)` | Tempo abaixo do qual 95% das requisições foram concluídas |
| `max` | Maior tempo de resposta registrado |
| `http_req_failed` | Percentual de requisições com falha |
| `vus_max` | Máximo de usuários virtuais disponíveis no teste |

O P95 é especialmente importante para avaliar a experiência dos usuários, pois permite analisar o comportamento da maior parte das requisições sem depender apenas da média.

## 9. Limpeza do banco antes de novos testes

Como o teste registra votos reais no banco de dados, é importante considerar os registros de execuções anteriores.

Para apagar os votos, mantendo os candidatos, execute:

```bash
docker compose exec db psql -U admin -d votacao -c 'DELETE FROM "Vote";'
```

Para verificar se a tabela ficou vazia:

```bash
docker compose exec db psql -U admin -d votacao -c 'SELECT COUNT(*) FROM "Vote";'
```

O resultado esperado é:

```text
count
-------
     0
```

**Atenção:** a limpeza deve ser realizada somente em ambiente de testes. Ela apaga permanentemente os votos existentes.

## 10. Verificando a distribuição entre as APIs

Para avaliar se as requisições estão sendo encaminhadas às três instâncias, é necessário identificar qual instância processou cada requisição.

Primeiro, verifique os containers:

```bash
docker compose ps
```

Depois, consulte os logs:

```bash
docker compose logs --tail=100 api
```

Se a aplicação não registrar qual instância recebeu cada requisição, será necessário adicionar uma identificação da instância nos logs.

Uma possibilidade é utilizar o hostname do container:

```javascript
console.log(`Requisição processada pela instância: ${process.env.HOSTNAME}`);
```

Esse registro deve ser adicionado aos pontos de entrada das requisições que desejamos monitorar.

Depois, execute novamente o teste de estresse e consulte os logs.

Assim será possível identificar quais instâncias participaram do processamento.

## 11. Monitoramento dos containers

Durante os testes de estresse, é possível acompanhar o consumo de recursos:

```bash
docker stats
```

Esse comando apresenta:

- Consumo de CPU.
- Utilização de memória.
- Limites de memória.
- Tráfego de rede.
- I/O de disco.

Essas informações ajudam a identificar possíveis gargalos na API, no Nginx ou no PostgreSQL.

## 12. Encerrando a aplicação

Para interromper os containers:

```bash
docker compose down
```

Esse comando encerra e remove os containers, mas preserva o volume do PostgreSQL.

Para remover também os dados persistidos do banco:

```bash
docker compose down -v
```

**Atenção:** o segundo comando apaga o volume do PostgreSQL e, consequentemente, os dados armazenados.

## 13. Fluxo completo de execução

Resumo dos principais comandos para executar o projeto:

```bash
# 1. Instalar dependências
npm install

# 2. Gerar Prisma Client
npx prisma generate

# 3. Aplicar migrations existentes
npx prisma migrate deploy

# 4. Construir e iniciar os serviços com 3 APIs
docker compose up -d --build --scale api=3

# 5. Verificar os containers
docker compose ps

# 6. Executar teste de estresse
k6 run ./k6/stress-test.js

# 7. Verificar logs das APIs
docker compose logs --tail=100 api

# 8. Monitorar os containers
docker stats

# 9. Encerrar os serviços
docker compose down
```

---

## 14. Objetivos dos experimentos

Os testes de carga têm como objetivo avaliar o comportamento da arquitetura distribuída sob diferentes níveis de demanda.

Os principais pontos analisados são:

1. Capacidade de processamento: quantidade de requisições atendidas por segundo.
2. Tempo de resposta: média e percentis de latência.
3. Confiabilidade: percentual de requisições com falha.
4. Escalabilidade: comportamento da aplicação com múltiplas instâncias.
5. Balanceamento de carga: distribuição das requisições entre as réplicas da API.
6. Utilização de recursos: consumo de CPU e memória durante os testes.

Os resultados dos experimentos devem ser registrados e comparados para identificar os limites de desempenho da aplicação e avaliar os benefícios da arquitetura com múltiplas instâncias.

## 15. Resultados dos testes realizados

Resultados já obtidos durante os experimentos:

| Métrica | Teste 1 | Teste 2 | Teste 3 |
|---|---:|---:|---:|
| Requisições/s | 212,53 | 209,11 | 218,13 |
| P95 | 28,85 ms | 69,25 ms | 19,33 ms |
| Falhas HTTP | 0% | 47,28% | 0% |
| Checks aprovados | 50% | 52,71% | 100% |

Em execuções posteriores, foram observados:

| Métrica | Teste 4 | Teste 5 |
|---|---:|---:|
| Requisições/s | 218,13 | 217,15 |
| P95 | 19,33 ms | 21,46 ms |
| Tempo médio | 7,08 ms | 8,76 ms |
| Falhas HTTP | 0% | 0% |
| Requisições totais | 26.268 | 26.106 |
| Checks aprovados | 100% | 100% |

Esses resultados demonstram o comportamento da aplicação nos cenários testados. Eles não representam ainda o limite máximo de capacidade do sistema nem comprovam, isoladamente, a distribuição entre as três instâncias.