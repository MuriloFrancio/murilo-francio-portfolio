# Portfólio Murilo Francio

Portfólio de Murilo Francio, estudante de Ciência da Computação na UNIVALI com experiência de estágio em Redes de Computadores e Pesquisa e Desenvolvimento. Reúne estudos de caso acadêmicos e pessoais em cibersegurança, análise de tráfego, Linux, infraestrutura, programação e dados.

O site usa React e Vite e pode ser hospedado no GitHub Pages. Os estudos de caso têm links diretos, histórico, galeria e documentação quando cadastrados. O Cloud Telescope tem espaço para registrar o método, as métricas e os resultados do estudo de radiação de fundo da Internet (IBR).

## Rodar e navegar

Use o Node.js 24 e o npm. Execute os comandos abaixo na pasta do portfólio.

```bash
npm ci
npm run dev -- --port 5173 --strictPort
```

Abra `http://localhost:5173/`. No desktop, a rolagem apresenta a sequência de cartões de projetos. Use os controles ou as setas do teclado para navegar entre eles. Em telas menores ou com a preferência por movimento reduzido, o carrossel fica no fluxo da página e aceita gestos horizontais e botões. Abra um cartão para ler o estudo ou use um link direto como `http://localhost:5173/#/projeto/cloud-telescope`.

Na galeria, selecione uma miniatura para trocar a imagem. Ao ampliar, use as setas para navegar e `Esc` para fechar. No terminal, `help` lista os comandos. Experimente `projects`, `project cloud-telescope`, `experience` e `github`. O terminal consulta as informações do site e abre links por meio de comandos predefinidos. O botão **Tux** abre uma dica contextual e os controles do mascote.

## Atualizar um projeto

Abra **`http://localhost:5173/#/console`** com o servidor de desenvolvimento em execução. Use o mesmo navegador, perfil, protocolo, hostname e porta em que os rascunhos foram salvos. O `localStorage` de `localhost` é separado do de `127.0.0.1`, mesmo na mesma máquina.

1. Selecione um projeto ou clique em **Novo projeto**. Use um identificador único e preserve o identificador dos projetos já publicados para manter seus links diretos.
2. Preencha nome, categoria, tipo, status, resumo e tecnologias. Informe progresso apenas quando houver uma estimativa registrada. No estudo de caso, descreva o objetivo, as decisões de implementação, os resultados confirmados e as etapas seguintes. Use os campos de arquitetura e análise quando houver material para documentar.
3. Registre mudanças relevantes no histórico. Adicione links públicos de código, demonstração e documentação quando existirem. Escolha uma capa e adicione imagens da galeria com título, legenda e texto alternativo. Use os controles de ordenação para ajustar a sequência de projetos e de imagens.
4. Salve o projeto. Use o controle de visibilidade para incluir no portfólio apenas os projetos revisados. A configuração de visibilidade permite manter trabalhos ainda em preparação no rascunho local.
5. Clique em **Exportar projetos** para guardar a cópia completa do seu trabalho, incluindo rascunhos. Use **Importar projetos** para restaurá-la em outro navegador ou computador. A importação substitui a lista local, então exporte a versão atual primeiro.
6. Para publicar, clique em **Exportar para publicação** e substitua [`src/data/projects.json`](src/data/projects.json) pelo arquivo exportado. Revise o diff e inclua no commit somente o JSON público e as mídias autorizadas. Mantenha a cópia completa fora do repositório.

O perfil tem exportação e importação próprias. Use **Exportar perfil** para guardar a foto e o texto alternativo e **Importar perfil** para restaurá-los. Para publicar a foto revisada, substitua [`src/data/profile.json`](src/data/profile.json) pelo perfil exportado. Ao mudar de computador, copie também as mídias referenciadas por caminho local. Os dados antigos com `gallery` continuam legíveis pelo editor.

### Mídias e revisão de conteúdo

Adicione imagens próprias ou com autorização de publicação em `public/media/<projeto>/`. Por exemplo, use `public/media/cloud-telescope/fluxo.webp` no repositório e **`/media/cloud-telescope/fluxo.webp`** no editor. O build inclui as mídias locais referenciadas. Prefira arquivos comprimidos e caminhos simples. URLs externas devem apontar para imagens públicas, de preferência via HTTPS.

Revise imagens, metadados e legendas antes de publicar. Remova credenciais, informações internas e dados que identifiquem terceiros. No Cloud Telescope, use diagramas próprios e resultados agregados autorizados. Mantenha PCAPs, datasets restritos e arquivos brutos fora do repositório. Se publicar métricas ou gráficos, informe a janela de observação, a unidade e o recorte usados na análise.

## Testes e prévia de produção

Com as dependências instaladas, rode as verificações abaixo.

```bash
npm run lint
npm test
npm run build
npm run verify:dist
npx playwright install --only-shell chromium
npm run test:e2e
```

Os testes de navegador iniciam servidores locais nas portas 4173 e 4174 e usam o build recém-gerado para testar o site público. Consulte `test-results/` para os arquivos produzidos na execução. Para uma inspeção manual após o build, execute `npm run preview -- --port 4173 --strictPort` e abra `http://localhost:4173/murilo-francio-portfolio/`. Confira o link direto de um estudo de caso e confirme que `#/console` exibe a página de rota indisponível.

O build inclui a apresentação pública e os projetos publicados. O editor e os rascunhos ficam no ambiente de desenvolvimento. Os dados versionados deste repositório público são acessíveis diretamente pelo GitHub. Registre nele apenas conteúdo destinado ao público.

## Publicação no GitHub Pages

O destino configurado é `MuriloFrancio/murilo-francio-portfolio`, na branch `main`. O workflow `.github/workflows/pages.yml` instala as dependências, roda lint, testes, auditoria e verificação do build. Pushes em `main` e execuções manuais dessa branch publicam `dist` quando os testes passam. Em pull requests, o workflow executa as verificações.

Para a primeira publicação, crie um repositório público vazio chamado `murilo-francio-portfolio` na conta `MuriloFrancio` caso ele ainda não exista. Execute `git rev-parse --show-toplevel` e `git remote -v` na pasta do portfólio para confirmar que o Git aponta para este projeto. Se o repositório dedicado ainda estiver sem `origin`, configure-o e faça o push da branch `main`.

```bash
git remote add origin https://github.com/MuriloFrancio/murilo-francio-portfolio.git
git push -u origin main
```

No repositório do portfólio, abra **Settings → Pages → Build and deployment** e selecione **GitHub Actions** em **Source**. Em **Actions**, abra **Verificar e publicar o portfólio**. Se o primeiro push ocorreu antes da configuração, use **Run workflow**, escolha `main` e aguarde a etapa de publicação. Confira o endereço exibido pela implantação e ative **Enforce HTTPS** quando a opção estiver disponível. O endereço esperado é `https://murilofrancio.github.io/murilo-francio-portfolio/`. [Configuração do GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

Para as próximas atualizações, revise `git diff`, faça o commit dos arquivos públicos e envie a atualização para `main`. Confira a execução em **Actions** e abra o link direto do projeto publicado.

## Organização e evolução

| Caminho | Conteúdo |
| --- | --- |
| `src/site/` | Apresentação, seções e terminal público |
| `src/projects/` | Carrossel, estudos de caso e galeria |
| `src/tux/` | Ilustração SVG, dicas e comportamentos do Tux |
| `src/editor/` | Editor de desenvolvimento, importação e exportação |
| `src/data/` | Projetos publicados, foto do perfil e validação dos dados |
| `tests/` | Testes unitários e de navegador |

Uma futura integração com Supabase pode preservar o formato validado dos projetos e substituir a fonte de dados nos pontos de leitura e edição. Caso seja necessária edição remota, use Supabase Auth para identificar quem edita, políticas de Row Level Security para autorizar a escrita e leitura anônima limitada a registros publicados. Separe mídias públicas e restritas no Storage e proteja credenciais administrativas no servidor. O site ainda pode ser gerado como artefato estático a partir do conteúdo público validado. [Políticas de banco no Supabase](https://supabase.com/docs/guides/database/postgres/row-level-security) · [Políticas de acesso a arquivos](https://supabase.com/docs/guides/storage/security/access-control)
