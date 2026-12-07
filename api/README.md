# CoreUp API (FastAPI)

API REST do CoreUp em `/api/v1` (contrato: `projeto/docs/06-api.md`, §16 prevalece). Swagger em `/docs`.

## Como rodar

```bash
cp .env.example .env            # na raiz: credenciais do Postgres
cp api/.env.example api/.env    # JWT_SECRET, senhas do seed, FRONTEND_URL
docker compose up -d --build db api   # (+ web para o front em :5173)
```

O container da API executa `alembic upgrade head && python -m app.seed && uvicorn ...`.
O seed é idempotente (não faz nada se `admin@coreup.com` já existe).
Usuários: `tainara.klaus@coreup.com` (user, senha `SEED_USER_PASSWORD`) e `admin@coreup.com` (admin, senha `SEED_ADMIN_PASSWORD`).

## Camadas

| Pasta | Papel |
|---|---|
| `app/core` | config (pydantic-settings), banco, JWT/bcrypt, erros no formato Laravel, dependências (`get_db`, `get_current_user`, `require_admin`), envelope/paginação |
| `app/models` | SQLAlchemy 2 tipado, um módulo por tabela |
| `app/schemas` | Pydantic: validação de entrada (mensagens pt-BR) e serializadores de saída |
| `app/services` | regras e cálculos (sem SQL espalhado nos routers) |
| `app/routers` | um `APIRouter` por módulo, registrado em `app/main.py` |
| `alembic/` | migrations (`0001_initial` reproduz as migrations Laravel + §16) |

## Por que NUMERIC e não FLOAT

Pesos, medidas, cargas, volume e macros usam `NUMERIC(p, s)` no banco e `Decimal` no Python.
`FLOAT` é binário e não representa valores como `68.4` exatamente: somas e comparações
acumulam erro (ex.: `0.1 + 0.2 != 0.3`), e os CHECKs de faixa e totais ficariam imprecisos.
Com `NUMERIC` a precisão é a declarada (ex.: `4,1` para kg), igual à do Laravel. Na saída JSON
os valores viram número cru com `num()` (`app/core/responses.py`).
