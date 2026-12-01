# Quisly — TCC

Aplicação de estudos em React, TypeScript e Vite, desenvolvida a partir do projeto original do Figma Make, com identidade visual preservada.

## Acessar o aplicativo

**[Abrir o Quisly no navegador](https://luisagiovanna.github.io/quisly-tcc/)**

O aplicativo é publicado pelo GitHub Pages. Cada pessoa cria sua conta no próprio navegador; os dados continuam locais, sem sincronização entre aparelhos. A conta criada na versão local do computador não é transferida automaticamente para o endereço público.

As alterações enviadas à branch `main` são testadas e publicadas automaticamente. A configuração do Pages deve usar **GitHub Actions** como origem.

## Executar

Requisito: Node.js 22.12 ou mais recente (LTS recomendado).

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 5173
```

Abra http://127.0.0.1:5173. No Windows, também é possível usar `INICIAR-QUISLY.cmd`.

## Recursos

- Cadastro, login e recuperação local com código de uso único.
- 65 questões, incluindo 60 novas autorais no estilo ENEM, com dicas e explicações.
- Jornada por matéria e tema, escolha de Inglês/Espanhol e desbloqueio de fases.
- Simulados de 10, 30 e 45 itens sem repetição na mesma prova; cronômetro, resultados e revisão.
- XP, moedas, conquistas, avatar, desempenho e ranking entre contas locais.
- Redação com três temas, nove lições, rascunhos, histórico e autoavaliação.
- Editor de questões com pesquisa, rascunho, publicação e arquivamento.
- Configurações de áudio, animação, lembretes no aplicativo e exportação de dados.

## Validação

```sh
npm test
npm run check
npm run build
```

Os testes usam dados fictícios isolados e não alteram contas reais. A versão de produção é gerada em `dist/`.

## Estrutura

- `src/App.tsx`: navegação e integração das telas.
- `src/auth.ts`: autenticação e armazenamento locais.
- `src/progress.ts`: pontuação, recompensas e sequência.
- `src/questionBank.ts`: seleção e gerenciamento de questões.
- `src/content/enem.ts`: banco autoral de novas questões.
- `src/screens/`: telas da aplicação.
- `tests/verify.mjs`: verificações de lógica e consistência.

## Escopo desta versão

Os dados ficam no navegador. Não há Supabase, login Google, recuperação por e-mail, sincronização entre aparelhos ou correção automática de redação. O ranking e o editor são locais. A autenticação local é destinada à demonstração e não substitui um serviço de autenticação de produção.

As questões novas são autorais: não são transcrições oficiais de provas antigas nem possuem ano de aplicação atribuído. Referências de consulta:

- [Acervo de provas e gabaritos do Inep](https://www.gov.br/inep/pt-br/areas-de-atuacao/avaliacao-e-exames-educacionais/enem/provas-e-gabaritos)
- [Matriz de referência do ENEM](https://download.inep.gov.br/download/enem/matriz_referencia.pdf)

Consulte `LEIA-ME.txt` para instruções e detalhes dos testes. O repositório contém o código e os testes; contas, senhas e redações pessoais não fazem parte dele.
