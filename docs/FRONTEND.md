# IndexJob · Guia do frontend

Este guia orienta as entregas de interface. O pedido atual define qual parte implementar. Uma tarefa de configuração não inclui construir a tela.

## Experiência

Uma tela para percorrer vagas e ler cada descrição sem perder a posição na lista. Priorize o título, a leitura do conteúdo e a ação de candidatura. Use “Sincronizar” como ação explícita. Em telas largas, a lista pode ficar ao lado dos detalhes. No celular, preserve a página e a seleção ao voltar à lista.

## Linguagem visual

- Use preto, branco e cinzas como base. Dê hierarquia com peso tipográfico, espaço e bordas discretas. Evite degradês, sombras pesadas, cartões aninhados e badges decorativos.
- Em Tailwind, consuma tokens semânticos definidos no CSS global, seguindo o tema neutro do shadcn/ui. Reutilize background, foreground, muted, muted-foreground, border, primary e ring.
- Use success (verde) para sucesso confirmado, warning (amarelo) para um alerta real e destructive (vermelho) para falhas. Exemplos incluem “Sincronização concluída”, “Limite de consultas atingido” e “Falha ao sincronizar”. Só informe o motivo quando a API o confirmar.
- Prefira indicadores pequenos acompanhados de texto. Garanta contraste e foco visível. Evite amarelo claro como texto sobre branco. Carregamento e seleção usam tons neutros.
- Adicione componentes sob demanda. Primitivos shadcn em `src/components/ui/`, componentes de negócio próximos à feature. Adote `@/` para `src/`. Respeite a configuração local de formatação.

## Integração quando a tela for solicitada

Confira as rotas e schemas locais antes de programar. Se o contrato divergir deste resumo, comunique a diferença.

- `GET /api/jobs?page=1&limit=20` retorna `page`, `limit`, `total`, `pages` e `items`. Cada item tem `id`, `external_id`, `title`, `description` (pode ser null) e `url`. Use o id interno como chave. A paginação é do backend. Não ordene apenas a página atual.
- `POST /api/providers/sync` executa a sincronização. Evite chamadas simultâneas e preserve a lista durante a operação. Após sucesso, atualize a primeira página. Em falha, mantenha os resultados anteriores e ofereça nova tentativa. Não invente contagens.
- Diferencie carregamento, lista vazia, falha e descrição ausente. Exiba “Descrição não informada” quando necessário. Não deduza novidade, validade ou encerramento pelo id ou pela ordem. O contrato atual não confirma esses estados.
- Preserve o Markdown sem executar HTML bruto. Aceite apenas links externos HTTP(S) válidos. O campo url pode apontar para a Issue de origem. Nesse caso, prefira “Ver publicação” a “Candidatar-se”.
- Use a API do IndexJob. Evite chamadas diretas ao GitHub, dados fictícios em produção e filtros locais que pareçam pesquisar o índice inteiro.

## shadcn/ui

- Adicione apenas componentes necessários.
- Preserve os componentes gerados sempre que possível.
- Utilize variantes existentes antes de criar novas.
- Priorize customizações através dos tokens globais.
- Mantenha regras de negócio fora de components/ui/.
- Evite abstrações adicionais sobre componentes existentes
  sem necessidade concreta.
