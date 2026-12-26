# IndexJob · Guia do frontend

Este guia orienta as entregas de interface. O pedido atual define qual parte implementar. Uma tarefa de configuração não inclui construir a tela.

## Experiência

Uma tela para percorrer vagas e ler cada descrição sem perder a posição na lista. Priorize o título, a leitura do conteúdo e a ação de candidatura. Use “Sincronizar” como ação explícita. Em telas largas, a lista pode ficar ao lado dos detalhes. No celular, preserve a página e a seleção ao voltar à lista.

## Linguagem visual

- Use preto, branco e cinzas como base. Dê hierarquia com peso tipográfico, espaço e bordas discretas. Evite degradês, sombras pesadas, cartões aninhados e badges decorativos.
- Em Tailwind, consuma tokens semânticos definidos no CSS global, seguindo o tema neutro do shadcn/ui. Reutilize background, foreground, muted, muted-foreground, border, primary e ring.
- Use success (verde) para sucesso confirmado, warning (amarelo) para um alerta real e destructive (vermelho) para falhas. Exemplos incluem “Sincronização concluída”, “Limite de consultas atingido” e “Falha ao sincronizar”. Só informe o motivo quando a API o confirmar.
- Prefira indicadores pequenos acompanhados de texto. Garanta contraste e foco visível. Evite amarelo claro como texto sobre branco. Carregamento e seleção usam tons neutros.
- Adicione componentes sob demanda. Primitivos shadcn em `src/components/ui/`, componentes de negócio na pasta da feature. Adote `@/` para `src/`. Respeite a configuração local de formatação.

## Arquitetura

Organize por feature e crie cada pasta ou arquivo somente quando houver conteúdo para ele. A árvore abaixo é a referência, não um esqueleto a gerar.

```text
src/
  main.tsx            entrada da aplicação e QueryClientProvider
  App.tsx             roteador e definição das rotas
  features/
    jobs/             listagem, detalhes e paginação de vagas
      components/     componentes usados só pela feature
      hooks/          hooks da feature, incluindo queries e mutations
      api.ts          chamadas HTTP da feature
      types.ts        tipos do contrato da API
      job-url.ts      leitura e montagem da URL da página
      jobs-page.tsx   página ligada a uma rota
    providers/        sincronização
    applications/     atalhos para as candidaturas em sites de vagas
    author/           crédito e contato do autor
  components/         componentes sem regra de negócio, como a logo e o tema
    ui/               primitivos shadcn
  lib/                utilitários sem regra de negócio
```

- As features espelham as do backend (`jobs`, `providers`). `applications` e `author` só existem no frontend. Os links externos e os logos de `applications` ficam em `application-sites.ts` e `logos/`, e os dados do autor em `author.ts`. Nomeie arquivos em kebab-case, como os do shadcn.
- Mantenha o código na feature que o usa. Mova para `src/components/` ou `src/lib/` apenas o que for usado por mais de uma feature e não tiver regra de negócio.
- Só a página de uma rota pode combinar features, como `jobs-page.tsx` ao usar o botão de sincronização de `providers`, o menu de `applications` e o crédito de `author`, passados prontos para os componentes de `jobs`. Os demais arquivos de uma feature não importam de outra. Código compartilhado não importa de `features/`.
- Importe pelo caminho do arquivo com `@/`. Evite arquivos `index.ts` que só reexportam.

### Rotas

- Use o pacote `react-router` como biblioteca, em uma SPA. Não adote o modo framework, que mudaria o setup do Vite.
- Configure o roteador e as rotas apenas em `src/App.tsx`, com `BrowserRouter`, `Routes` e `Route`. O arquivo só associa caminhos a páginas. A lógica fica na feature.
- Guarde na URL a página da lista, a vaga selecionada, a visão de salvas (`saved=1`) e a busca (`q` e `in=description`), para que voltar e recarregar preservem a posição. Trate parâmetros inválidos. Mantenha a vaga aberta ao trocar de página, mesmo que ela não esteja na lista carregada. Se a vaga não existir, mostre a lista sem seleção.
- Navegue com `Link` ou `NavLink`. Reserve `useNavigate` para navegação após uma ação. Links externos usam `<a>`.
- Crie apenas as rotas que a entrega pedir.

### Dados da API

- Use TanStack Query para os dados do servidor. O `QueryClient` é único e fica em `src/main.tsx`. Mantenha as opções padrão até haver motivo concreto para mudá-las.
- As funções HTTP ficam em `api.ts` e lançam erro quando a resposta não for bem-sucedida, pois o `fetch` não faz isso sozinho. Os hooks da feature as usam em `useQuery` e `useMutation`.
- Inclua na `queryKey` tudo que altera o resultado, como `["jobs", { page, limit, saved, query, searchIn }]`. Ao trocar de página ou de busca, use `placeholderData` para manter a lista visível, mas não entre todas as vagas e as salvas.
- A sincronização é uma mutation. Desabilite a ação enquanto `isPending` e, no sucesso, invalide `["jobs"]`.
- Não copie dados do servidor para `useState`. Página, seleção e filtros ficam na URL.

## Integração com a API

Confira as rotas e schemas locais antes de programar. Se o contrato divergir deste resumo, comunique a diferença.

- `GET /api/jobs?page=1&limit=20` retorna `page`, `limit`, `total`, `pages` e `items`. Cada item tem `id`, `external_id`, `title`, `company`, `location`, `description`, `url` e `saved`. Empresa, local e descrição podem ser null. Use o id interno como chave. A paginação é do backend. Não ordene apenas a página atual.
- `GET /api/jobs/{id}` retorna uma vaga no mesmo formato dos itens da lista, ou 404 se ela não existir.
- `GET /api/jobs?saved=true` lista só as salvas, da mais recente para a mais antiga. `PUT` e `DELETE` em `/api/jobs/{id}/saved` salvam e removem, com 204, e podem ser repetidos sem erro.
- `POST /api/providers/sync` executa a sincronização. Evite chamadas simultâneas e preserve a lista durante a operação. Após sucesso, atualize as consultas de vagas, mantenha a página atual e esconda o aviso depois de alguns segundos. Em falha, mantenha o aviso e os resultados anteriores e ofereça nova tentativa. Não invente contagens.
- Diferencie carregamento, lista vazia, falha e descrição ausente. Exiba “Descrição não informada” quando necessário. Não deduza novidade, validade ou encerramento pelo id ou pela ordem. O contrato atual não confirma esses estados.
- `title`, `company` e `location` já vêm separados pelo backend. Não interprete o formato do título no frontend, pois ele varia por provider.
- `GET /api/jobs?q=react&search_in=title` busca no título, que inclui empresa e local, ou na descrição (`search_in=description`). Ignora acentos e maiúsculas, exige todas as palavras e combina com `saved`. A busca é sempre do backend.
- Preserve o Markdown sem executar HTML bruto. Como exceção, oculte “Source key” e as seções “Company”, “Job title”, “Eligible location” e “Original posting and application” quando todo o conteúdo delas já aparecer no título, na empresa, no local ou no link da vaga. Aceite apenas links externos HTTP(S) válidos. O campo url pode apontar para a Issue de origem. Nesse caso, prefira “Ver publicação” a “Candidatar-se”.
- Use a API do IndexJob. Evite chamadas diretas ao GitHub, dados fictícios em produção e filtros locais que pareçam pesquisar o índice inteiro.

## shadcn/ui

- Adicione apenas componentes necessários.
- Preserve os componentes gerados sempre que possível.
- Utilize variantes existentes antes de criar novas.
- Priorize customizações através dos tokens globais.
- Mantenha regras de negócio fora de components/ui/.
- Evite abstrações adicionais sobre componentes existentes
  sem necessidade concreta.
