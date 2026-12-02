# Sistema de Votação Distribuído

Projeto para a disciplina de Sistemas Distribuídos. Múltiplas instâncias de API Node.js com Nginx como load balancer, banco PostgreSQL e testes de carga com k6.

## Stack

Node.js · Prisma · PostgreSQL · Docker Compose · Nginx · k6

## Arquitetura

```text
Clientes → k6 → Nginx (porta 80) → API 1 / API 2 / API 3 → PostgreSQL
```

## Rodando o projeto

```bash
docker compose up -d --build --scale api=3
```

As migrações são aplicadas automaticamente pela API quando ela inicia, após o PostgreSQL ficar saudável.

Acesse em `http://localhost`.

## Endpoints

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/health` | Status da instância (`{ status, hostname }`) |
| GET | `/test` | Healthcheck simples (`{ ok: true }`) |
| POST | `/candidate` | Cadastrar candidato |
| POST | `/vote` | Registrar voto (`{ "CPF": "...", "candidate_id": "..." }`) |
| GET | `/votes` | Consultar resultados |

## Testes de carga (k6)

```bash
k6 run ./k6/stress-test.js
```

Configuração dos testes anteriores: rampa de 100 → 500 usuários virtuais em aproximadamente 6,5 minutos.

Os dois testes comparativos mais recentes utilizaram até 250 usuários virtuais durante aproximadamente 1 minuto.

**Thresholds:**
- Falhas HTTP: menos de 5%.
- P95: menos de 500 ms.

## Comandos úteis

```bash
docker compose ps                                          # status dos containers
docker compose logs -f api                                 # logs das APIs
docker stats                                               # consumo de recursos

# Limpar votos antes de novo teste
docker compose exec db psql -U admin -d votacao -c 'DELETE FROM "Vote";'

docker compose down                                        # encerrar (mantém volume)
docker compose down -v                                     # encerrar e apagar dados
```

## Resultados obtidos

### Histórico de testes

| Métrica | Teste 1 | Teste 2 | Teste 3 | Teste 4 | Teste 5 |
|---------|--------:|--------:|--------:|--------:|--------:|
| Req/s | 212,53 | 209,11 | 218,13 | 218,13 | 217,15 |
| P95 (ms) | 28,85 | 69,25 | 19,33 | 19,33 | 21,46 |
| Falhas HTTP | 0% | 47,28% | 0% | 0% | 0% |
| Checks aprovados | 50% | 52,71% | 100% | 100% | 100% |

### Comparação de escalabilidade

Testes realizados com até 250 usuários virtuais (VUs), durante aproximadamente 1 minuto.

| Métrica | Múltiplas instâncias | Instância única |
|---------|--------------------:|----------------:|
| Requisições/s | 539,77 | 470,96 |
| Latência média | 19,70 ms | 61,95 ms |
| P95 | 62,45 ms | 448,10 ms |
| Falhas HTTP | 0% | 0,03% |
| Checks aprovados | 100% | 99,96% |
| Requisições concluídas | 32.594 | 28.300 |
| Pico de VUs | 249 | 249 |
| Duração | 1 min | 1 min |

### Análise dos resultados

A comparação demonstra os benefícios da escalabilidade horizontal. Com múltiplas instâncias distribuindo as requisições por meio do Nginx, foram observados:

- Aumento de aproximadamente 14,6% na vazão (requisições por segundo).
- Redução de aproximadamente 68,2% na latência média.
- Redução de aproximadamente 86,1% no P95.
- Ausência de falhas HTTP no cenário com múltiplas instâncias.

No cenário com apenas uma instância, foram registradas 10 falhas em 28.300 checks, sendo 6 relacionadas à votação e 4 à consulta de resultados.

Os resultados evidenciam que a distribuição da carga entre múltiplas instâncias pode melhorar o desempenho e a capacidade de atendimento do sistema.

*Observação: os resultados representam o comportamento da aplicação nos cenários e nas condições específicas dos testes realizados, não estabelecendo o limite máximo de capacidade do sistema.*