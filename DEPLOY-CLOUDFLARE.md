# Hospedagem gratuita: Cloudflare Workers + Neon

A configuração recomendada para esta versão é **Cloudflare Workers Free** para a aplicação e **Neon Free** para PostgreSQL. O site não hospeda nem transfere os vídeos: os players autorizados carregam diretamente de seus provedores externos.

## Limites importantes

- Cloudflare Workers Free: até **100.000 requisições dinâmicas por dia** e **10 ms de CPU por invocação**; os arquivos estáticos não consomem a cota de invocações do Worker. Se a cota for ultrapassada, a aplicação pode deixar de responder até o limite diário reiniciar. Veja os [limites oficiais do Workers](https://developers.cloudflare.com/workers/platform/limits/) e o [preço do plano Free](https://developers.cloudflare.com/workers/platform/pricing/).
- Neon Free: **100 CU-horas por projeto/mês**, **1 GB de banco por projeto** e **5 GB de transferência de rede por projeto/mês**. O banco suspende o compute quando atinge os limites gratuitos até o próximo período; ele também entra em suspensão após inatividade, então a primeira consulta pode demorar mais. O plano é permanente e não exige cartão, segundo a [página oficial de preços do Neon](https://neon.com/pricing).
- O cargo Premium desta configuração é gratuito. O uso declarado da API TMDB é não comercial; confira as regras do provedor se o modelo mudar.
- Este projeto não recebe pagamentos nem dados de cartão. Não acrescente processamento ou coleta de cartões ao site hospedado no Cloudflare Free.

## O que o usuário recebe

- **Grátis:** navegação pública e reprodução pelo player principal VidLink, sem precisar entrar no Discord.
- **Premium:** com o cargo Premium confirmado no servidor Discord, desbloqueia os outros players ativos e recursos de fonte pessoal/serviços Debrid disponíveis no projeto.
- O VyxFlix não injeta anúncios. Players externos podem mostrar publicidade própria, controlada pelo provedor do player.
- A interface tem seletor de português e inglês nas telas principais, e o catálogo permite filtrar pelo idioma original. Áudio e legendas dependem dos controles e das faixas disponibilizadas pelo player externo; o filtro do catálogo não seleciona o áudio.

## 1. Criar o banco PostgreSQL

1. Crie um projeto no [Neon](https://neon.com/) e escolha uma região próxima do Worker.
2. Copie a conexão **direta** e a conexão **pooled** do painel do Neon. O host da conexão pooled normalmente contém `-pooler`.
3. Na pasta do projeto, copie o modelo de ambiente para testes locais e preencha os valores sem compartilhar o arquivo:

```bash
cp .env.example .env
```

Use `DATABASE_URL` com a URL direta, para as migrações, e `DATABASE_URL_POOLED` com a URL pooled, usada pelo app no runtime:

```env
DATABASE_URL="postgresql://...-host-direto.../neondb?sslmode=require"
DATABASE_URL_POOLED="postgresql://...-pooler.../neondb?sslmode=require"
```

## 2. Criar as tabelas

Com Node.js 22 instalado e `.env` preenchido:

```bash
npm ci
npm run db:deploy
```

A migração cria as tabelas em um banco novo. Ela não importa dados de um SQLite antigo. Para um banco já usado, faça backup e revise o estado antes de aplicar migrações.

## 3. Testar o Worker localmente

```bash
cp .dev.vars.example .dev.vars
npm run preview:cf
```

O `.env` local fornece as variáveis ao build e à prévia; `.dev.vars` seleciona o modo de desenvolvimento do Next.js. Mantenha ambos fora do Git.

## 4. Publicar na Cloudflare

1. Crie uma conta Cloudflare e faça login no terminal:

```bash
npx wrangler login
```

2. No painel Cloudflare, abra **Workers & Pages → vyxflix → Settings → Variables and Secrets**. Cadastre as variáveis abaixo como secrets quando contiverem tokens, senhas ou chaves.
3. Publique:

```bash
npm run deploy:cf
```

O Worker existente fica publicado em `*.workers.dev`. Para ter um endereço gratuito sem o subdomínio da conta, o projeto Pages `vyxflix` usa `cloudflare-pages/_worker.js`, com um Service binding chamado `VYXFLIX` apontando para o Worker `vyxflix`. O endereço público é **https://vyxflix.pages.dev**. O Pages encaminha as requisições ao Worker existente; não é preciso alterar os outros Workers da conta. Alterações no binding do Pages exigem novo deploy do Pages.

Configure `DISCORD_REDIRECT_URI` no Worker como `https://vyxflix.pages.dev/api/auth/discord/callback` e cadastre exatamente essa URL no Discord Developer Portal. O início do login por um domínio diferente redireciona para o domínio do callback, para manter o cookie de segurança no mesmo endereço. Para outro domínio público, ajuste a variável e o callback autorizado no Discord em conjunto.

### Bot existente

O `cloudflare-gateway/worker.mjs` mantém a conexão Gateway do mesmo bot usando um Durable Object e o segredo `DISCORD_BOT_TOKEN` do Worker. O cron a cada dois minutos e alarmes ajudam na recuperação após reinícios; a configuração não oferece comandos nem respostas automáticas. Não publique o token no código ou em arquivos de ambiente compartilhados. Depois de implantar, confirme o status do bot no Discord.

O plano Cloudflare Free tem cotas diárias compartilhadas: Durable Objects incluem 100.000 requisições e 13.000 GB-segundos por dia. Um objeto com alocação de 128 MiB ativo continuamente pode consumir aproximadamente 10.800 GB-segundos/dia. Ao atingir a cota, o serviço pode parar até a próxima redefinição; consulte os [limites oficiais](https://developers.cloudflare.com/durable-objects/platform/pricing/). Isso não ativa um plano pago automaticamente.

## 5. Variáveis necessárias

| Variável | Uso |
| --- | --- |
| `DATABASE_URL` | PostgreSQL direto; usado para migrações. |
| `DATABASE_URL_POOLED` | URL pooled do Neon; usada pelo Prisma Client no app. |
| `TMDB_API_KEY` | Catálogo e busca. |
| `ENCRYPTION_KEY` | Chave de 32 bytes para credenciais armazenadas; gere com `openssl rand -hex 32`. |
| `DISCORD_CLIENT_ID` | ID da aplicação OAuth do Discord. |
| `DISCORD_CLIENT_SECRET` | Secret OAuth do Discord. |
| `DISCORD_REDIRECT_URI` | Callback HTTPS pública exata, por exemplo `https://vyxflix.pages.dev/api/auth/discord/callback`. |
| `APP_SESSION_SECRET` | Segredo de sessão; gere com `openssl rand -hex 32`. |
| `DISCORD_BOT_TOKEN` | Token do bot para consultar membros do servidor. |
| `DISCORD_GUILD_ID` | ID do servidor Discord. |
| `DISCORD_PREMIUM_ROLE_ID` | ID do cargo que libera o plano Premium. |
| `APP_USERNAME` / `APP_PASSWORD` | Opcional, só para proteger um site de teste com HTTP Basic; deixe `APP_PASSWORD` vazio para o acesso gratuito público. |

Cadastre OAuth e bot/cargo do Discord em **Settings → Variables and Secrets** do Worker. O bot deve estar no servidor e com **Server Members Intent** habilitado. Sem as variáveis de OAuth e do cargo, o site continua no plano grátis; Premium fica indisponível até concluir a configuração.

## Build preparado

O projeto inclui `wrangler.jsonc`, Prisma sem engine Rust e adapter Neon para a conexão PostgreSQL serverless. Os comandos `build:cf`, `preview:cf` e `deploy:cf` usam o adapter OpenNext para Workers. O guia OpenNext para [apps Next.js existentes](https://opennext.js.org/cloudflare/get-started) e a documentação do [Prisma no Cloudflare com Neon](https://www.prisma.io/docs/orm/v6/prisma-client/deployment/edge/deploy-to-cloudflare) descrevem os componentes.


## Compatibilidade observada no build

O build OpenNext gerou o Worker, mas avisou que o middleware Node.js (`proxy.ts`) no runtime Cloudflare ainda tem suporte experimental. Antes de divulgar o serviço amplamente, teste login, cookie de perfil e as rotas protegidas no `npm run preview:cf` e, depois, num Worker de teste.
