# IndexJob

O IndexJob reúne vagas de emprego em um só lugar, na sua máquina. Você sincroniza as vagas, lê a descrição na própria tela e segue o link da fonte para se candidatar.

Não há conta nem servidor: as vagas ficam em um banco SQLite local.

- Busca por título, empresa e local, ou pela descrição, sem se preocupar com acentos
- Vagas salvas para ver depois
- Atalhos para as suas candidaturas no LinkedIn, Gupy, Indeed e outros sites
- Temas claro e escuro, no computador e no celular

## Como rodar

Você precisa do [uv](https://docs.astral.sh/uv/), do [Node.js](https://nodejs.org/) e do [pnpm](https://pnpm.io/).

Na raiz do projeto, inicie a API:

```bash
uv run fastapi dev
```

Em outro terminal, inicie a interface:

```bash
cd frontend
pnpm install
pnpm dev
```

Abra `http://localhost:5173` e clique em **Sincronizar** para baixar as vagas.

### Token do GitHub (opcional)

As vagas vêm da API do GitHub, que limita as requisições por hora: são 60 sem token e 5.000 com um token pessoal. O IndexJob funciona sem ele, mas o token ajuda se você sincroniza com frequência. Veja os detalhes em [limites de requisições](https://docs.github.com/pt/rest/using-the-rest-api/rate-limits-for-the-rest-api?apiVersion=2026-03-10).

1. [Crie um token pessoal](https://docs.github.com/pt/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens). Ele só precisa ler repositórios públicos, então não dê outras permissões.
2. Na raiz do projeto, copie o arquivo de exemplo:

   ```bash
   cp .env.example .env
   ```

3. Preencha `GITHUB_TOKEN` no `.env` e reinicie a API.

O `.env` fica só na sua máquina e é ignorado pelo Git. Não compartilhe o token.

## De onde vêm as vagas

Cada fonte de vagas é um **provider**. Hoje há um: as issues abertas do repositório [velrino/jobs](https://github.com/velrino/jobs), no GitHub. A ideia é ter cada vez mais.

### Como adicionar um provider

Um provider novo é um arquivo que busca as vagas e as devolve no formato do IndexJob. Lista, busca, vagas salvas e interface já funcionam com ele, sem mudanças.

**1. Crie o adapter** em `app/providers/adapters/`, com uma função `fetch_jobs`:

```python
import httpx

from app.jobs.model import Job


async def fetch_jobs() -> list[Job]:
    async with httpx.AsyncClient(timeout=30) as client:
        response = await client.get("https://example.com/api/jobs")
        response.raise_for_status()

    return [
        Job(
            external_id=str(item["id"]),
            title=item["title"],
            original_title=f"{item['title']} {item['company']} {item['city']}",
            company=item["company"],
            location=item["city"],
            description=item["description"],
            url=item["url"],
            origin="example_provider",
        )
        for item in response.json()
    ]
```

**2. Inclua o adapter na sincronização**, em `app/providers/service.py`:

```python
async def sync_providers() -> None:
    save_many(await velrino_jobs_github.fetch_jobs())
    save_many(await example_provider.fetch_jobs())
```

Alguns detalhes ajudam:

- **`url`** identifica a vaga. Se ela já estiver no índice, é ignorada, então sincronizar de novo não cria repetidas.
- **`origin`** diz de qual provider a vaga veio e é obrigatório. Use o nome do arquivo do adapter.
- **`original_title`** é o texto usado na busca por título. Inclua nele a empresa e o local.
- **`company`, `location` e `description`** podem ser `None`. A descrição aceita Markdown.
- **Tudo em um só título?** Se a fonte junta cargo, empresa e local, como em `[Empresa] Cargo — Local`, use `parse_title`, de `app/providers/titles.py`, com o padrão dela. O adapter `velrino_jobs_github.py` é um exemplo.

## Para desenvolver

| Parte | Tecnologias | Verificação |
|---|---|---|
| API, na raiz | Python, FastAPI, SQLAlchemy e SQLite | `uv run pytest`, `uv run ruff check .` e `uv run mypy app` |
| Interface, em `frontend/` | React, Vite, Tailwind e shadcn/ui | `pnpm build` e `pnpm lint` |

As convenções do projeto estão em [AGENTS.md](AGENTS.md), e as da interface, em [docs/FRONTEND.md](docs/FRONTEND.md).

## Menção honrosa: onde tudo começou

Antes da primeira linha de código, o IndexJob era este rascunho no [Excalidraw](https://excalidraw.com/), feito para definir o MVP. O projeto cresceu, mas a API ainda segue o mesmo caminho.

![Rascunho do MVP no Excalidraw. A sincronização passa por controller, service e adapters até a fonte externa. A listagem passa por controller, service e repository até o SQLite.](docs/mvp-excalidraw.png)

---

Desenvolvido por [Bruno J. Adriano](https://www.linkedin.com/in/brunojadriano/).
