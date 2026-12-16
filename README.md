# VyxFlix

Aplicação web responsiva para descobrir filmes e séries, pesquisar no TMDB, acompanhar uma lista e histórico e configurar fontes pessoais de mídia. O VyxFlix não hospeda vídeos; os players autorizados são serviços externos.

## Planos

- **Grátis:** catálogo público e reprodução pelo player principal, sem login.
- **Premium:** o cargo Premium confirmado no Discord libera os demais players ativos e recursos de fontes pessoais/Debrid.
- O site não adiciona anúncios. Um player externo pode exibir publicidade própria, que o VyxFlix não controla.

O site não processa pagamento. O fluxo externo do Discord/moderação atribui o cargo após a confirmação; remover o cargo revoga os recursos Premium após a próxima verificação.

## Stack

- Next.js 16 App Router, React 19 e TypeScript
- Prisma ORM 6 com adapter serverless Neon para PostgreSQL
- Cloudflare Workers via OpenNext para hospedagem; TMDB para catálogo

## Início local

Requisitos: Node.js 22 e PostgreSQL.

```bash
cp .env.example .env
# Preencha DATABASE_URL (direta), DATABASE_URL_POOLED (pooler), TMDB_API_KEY e ENCRYPTION_KEY
npm ci
npm run db:deploy
npm run dev
```

Acesse `http://localhost:3000`. O login/cargo Premium do Discord é opcional para testar o plano grátis.

## Deploy gratuito recomendado

Veja [DEPLOY-CLOUDFLARE.md](./DEPLOY-CLOUDFLARE.md) para configurar Cloudflare Workers Free + Neon Free, limites, secrets, OAuth Discord, migrações e publicação. O Free é indicado para baixo tráfego; exceder as cotas pode suspender temporariamente o Worker ou banco.

A alternativa [DEPLOY-VERCEL.md](./DEPLOY-VERCEL.md) explica quando usar Vercel. O plano Hobby da Vercel é restrito a uso pessoal ou não comercial; para Premium pago, use uma opção de hospedagem compatível com uso comercial.

## Segurança e operação

As variáveis secretas ficam na hospedagem e não no Git. O banco persiste perfis, lista e histórico; cada navegador gratuito recebe um perfil separado. O login Discord identifica a conta Premium e o bot consulta o cargo no servidor.

Use apenas conteúdos e fontes de reprodução para os quais tenha autorização. Licenças de código e de componentes não concedem direitos sobre conteúdo audiovisual.

## Créditos e licença

Este projeto deriva do Corsayer e inclui referências/código de MStream e SkyStream; consulte `LICENSE` e `creditos/` para os avisos correspondentes.
