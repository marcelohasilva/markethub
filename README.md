# MarketHub — Arquitetura distribuída

O MarketHub é um marketplace acadêmico com usuários, lojas, produtos,
favoritos, carrinho, financeiro e integração com afiliados da Shopee.

## Arquitetura

```mermaid
flowchart LR
    Browser[Navegador] -->|HTTP :8080| Gateway[Nginx]
    Gateway -->|/| Frontend[Frontend Next.js]
    Gateway -->|/api| API[Backend NestJS x2]
    API -->|SQL| DB[(PostgreSQL)]
    API -->|AMQP| RabbitMQ[(RabbitMQ)]
    RabbitMQ --> Shopee[Shopee Service]
    Shopee -->|HTTPS| Affiliate[Shopee Affiliate API]
```

- `gateway`: publica a porta `8080` e balanceia `/api` entre duas réplicas.
- `frontend`: aplica Next.js em container.
- `markethub-api`: duas réplicas do backend NestJS.
- `db`: PostgreSQL com volume persistente.
- `migrate`: aplica a migração Prisma antes do backend.
- `rabbitmq`: broker durável com painel em `15672`.
- `shopee-service`: consumidor independente da integração Shopee.

O cadastro de produto usa a categoria fixa `Geral`, criada automaticamente
pela migração Prisma. Não é necessário escolher ou informar um ID de categoria.

## Como executar

```powershell
Copy-Item .env.example .env
docker compose up --build -d
```

Acesse:

- Aplicação: `http://localhost:8080`
- API pela aplicação: `http://localhost:8080/api/v1/health`
- RabbitMQ Management: `http://localhost:15672`

Para ver os containers:

```powershell
docker compose ps
```

## Como provocar falhas

### Uma réplica do backend

```powershell
docker stop markethub-markethub-api-1
Invoke-WebRequest http://localhost:8080/api/v1/health
docker start markethub-markethub-api-1
```

### Todas as réplicas do backend

```powershell
docker stop markethub-markethub-api-1 markethub-markethub-api-2
docker start markethub-markethub-api-1 markethub-markethub-api-2
```

### Banco

```powershell
docker compose stop db
docker compose start db
```

### Frontend

```powershell
docker compose stop frontend
docker compose start frontend
```

### RabbitMQ

```powershell
docker compose stop rabbitmq
docker compose start rabbitmq
```

## Tabela de falhas

| Componente | O usuário percebe | Reação | Dados perdidos | Evidência |
|---|---|---|---|---|
| Uma réplica do backend | Nada | Nginx usa a outra réplica | Nenhum | 10 requisições retornaram `200` |
| Todas as réplicas | API retorna `502`; frontend continua | Containers podem ser reiniciados | Nenhum | Teste com os dois containers parados |
| Frontend | Site retorna `502` | API continua disponível | Nenhum | Frontend parado; API retornou `200` |
| Banco | Leituras e gravações falham | API retorna `500`; reconecta ao voltar | Nenhum, com volume | Usuário criado permaneceu após reinício |
| RabbitMQ | Integração Shopee fica indisponível | API principal continua no ar | Nenhum, com fila durável | API de saúde retornou `200` |
| Shopee Service | Operação Shopee excede tempo | API principal continua no ar | Nenhum | Endpoint ficou sem resposta; API permaneceu ativa |

## Equipe

- Marcelo Henrique
- Ricardo João
- Gabriel Lopes
- Thiago Ruan
