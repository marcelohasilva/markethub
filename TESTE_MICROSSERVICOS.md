# Como testar os microsserviços do MarketHub

## 1. Entrar na pasta do projeto

```powershell
cd C:\Users\ricar\Documents\markethub
```

## 2. Criar o arquivo de ambiente

```powershell
Copy-Item .env.example .env
```

Edite o arquivo `.env` e informe as credenciais reais da Shopee:

```env
SHOPEE_APP_ID=seu-app-id
SHOPEE_SECRET=seu-secret
SHOPEE_API_URL=https://open-api.affiliate.shopee.com.br/graphql
```

Para testar somente o RabbitMQ, os valores de exemplo podem ser mantidos.

## 3. Iniciar RabbitMQ e Shopee Service

```powershell
docker compose up -d rabbitmq shopee-service
```

Verifique os containers:

```powershell
docker compose ps
```

Os serviços `rabbitmq` e `shopee-service` devem estar com o status `Up`.

## 4. Instalar dependências da API principal

```powershell
cd markethub-backend-nestjs
npm install
```

Se o PowerShell bloquear o comando `npm`, use:

```powershell
npm.cmd install
```

## 5. Testar a comunicação RabbitMQ

```powershell
npm run test:rmq
```

Resultado esperado:

```text
Comunicação RMQ com o Shopee Service verificada.
```

Esse teste não faz chamada real à Shopee.

## 6. Executar os testes unitários

Na API principal:

```powershell
npm test
```

No microsserviço:

```powershell
cd ..\apps\shopee-service
npm install
npm test
```

## 7. Iniciar toda a aplicação

Volte para a raiz do projeto:

```powershell
cd ..\..
docker compose up --build
```

A API ficará disponível em:

```text
http://localhost:3000
```

O RabbitMQ Management ficará disponível em:

```text
http://localhost:15672
```

Usuário padrão: `guest`

Senha padrão: `guest`

## 8. Encerrar os containers

```powershell
docker compose down
```

> Não faça chamadas reais à Shopee durante os testes básicos. Para testar geração de link ou conversões reais, configure credenciais válidas da Shopee.
