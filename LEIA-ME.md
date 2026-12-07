# ObraCamada 3D 1.1.1 — Cloudflare Pages

Esta edição foi adaptada da versão 1.1.0 desta conversa. Preserva a barra superior única, a tela inicial que solicita DXF/JSON, o painel separado de viabilidade, a construção 3D por camadas, GLB/STL/CSV/PNG e a implantação no mapa do PosteGrid.

## Publicar pelo painel — sem Node.js e sem PHP

Use o arquivo `ObraCamada3D-1.1.1-Cloudflare-Pages-PRONTO.zip`. Ele contém diretamente os arquivos da pasta `pages/`, incluindo `index.html`, `_worker.js` e `_routes.json`.

1. Entre na sua conta Cloudflare e abra Workers & Pages.
2. Crie uma aplicação **Pages**, usando **Direct Upload / Upload assets / Drag and drop**. O nome pode variar com o idioma do painel. Não escolha a opção de publicar como Workers Static Assets: este pacote é para Pages.
3. Informe o nome do projeto e envie o ZIP PRONTO, ou extraia-o e envie a pasta que contém diretamente `index.html`.
4. Publique. Abra a URL `.pages.dev` informada pela Cloudflare.
5. Importe um DXF ASCII ou um projeto JSON. Para experimentar, escolha o modelo demonstrativo.

O ZIP COMPLETO contém fonte e documentação; não é o ZIP de upload direto. Não envolva os arquivos do ZIP PRONTO em uma subpasta antes do envio. Não exclua `_worker.js`: ele atende as requisições do mapa. Em um projeto já integrado ao Git, use Git ou Wrangler para atualizar.

## Publicar com Git

Use o conteúdo do pacote COMPLETO como raiz do repositório, sem `node_modules`.

| Configuração | Valor |
|---|---|
| Framework preset | None |
| Build command | `npm run build` |
| Build output directory | `pages` |
| Root directory | raiz do repositório |
| Node.js | 22 ou superior |

O build recria a pasta `pages/` a partir de `web/`, `src/` e `worker/`. Se quiser fixar a versão do Node na configuração de build, use a variável `NODE_VERSION=22`. O campo `name` de `wrangler.jsonc` deve corresponder ao nome do seu projeto Pages.

## Publicar pelo terminal

Instale Node.js 22 ou superior. Na pasta do pacote COMPLETO:

```sh
npm ci
npm run build
npm test
npx wrangler login
npx wrangler pages deploy pages --project-name obracamada3d
```

Se usar outro nome de projeto, altere o argumento e o campo `name` no arquivo `wrangler.jsonc`. O comando pode solicitar a criação do projeto se ele ainda não existir. A autenticação é feita na sua conta; nenhuma chave está incluída no pacote.

Para desenvolvimento local, depois do build:

```sh
npm run dev
```

Abra a URL exibida por Wrangler. A opção `npm run deploy` também publica a pasta `pages` usando o projeto configurado.

## Funcionamento no Pages

- Os arquivos visuais são assets estáticos locais.
- `_worker.js` é um módulo JavaScript em modo avançado de Pages Functions. As rotas `postegrid-map-config.php` e `postegrid-map-proxy.php` mantêm os nomes usados pelo aplicativo, mas executam JavaScript, sem PHP.
- `_routes.json` restringe a execução do Worker às duas rotas do mapa. Os demais pedidos são servidos como assets.
- A ponte consulta apenas `https://postegrid.com.br/mapa/config.js` e `https://postegrid.com.br/mapa/pmtiles-proxy.php`. Não aceita destino arbitrário e não encaminha cookies nem tokens do visitante ao PosteGrid.
- O mapa continua dependendo da disponibilidade do servidor do PosteGrid e das fontes/símbolos de seu estilo. Sua renderização exige WebGL2. Esta adaptação não replica os dados privados nem fornece autenticação na instalação remota do PosteGrid.
- Não exige banco de dados, D1, R2, KV ou configuração de IA. Arquivos e premissas de viabilidade ficam no navegador durante a sessão. Use Salvar para baixar o JSON e reabrir depois.
- As premissas econômicas e os limites urbanísticos são informados pelo usuário. Não há consulta automática a índices ou regras municipais.

## Arquivos do pacote COMPLETO

- `pages/`: build pronto para publicação.
- `web/`: HTML, CSS, bibliotecas visuais e regras de headers.
- `src/`: modelador, mapa, viabilidade e interface.
- `worker/`: adaptador Pages e conexão do mapa.
- `test/`: testes automatizados.
- `exemplos/`: DXF e JSON para experimentar.
- `wrangler.jsonc`, `package.json`, `package-lock.json`, `build-pages.mjs`: configuração e build reproduzível.
- `VALIDACAO.md`: checks executados e limitações.

## Documentação oficial consultada

- https://developers.cloudflare.com/pages/functions/advanced-mode/
- https://developers.cloudflare.com/pages/get-started/direct-upload/
- https://developers.cloudflare.com/pages/functions/routing/
- https://developers.cloudflare.com/pages/functions/wrangler-configuration/
