# VyxFlix — leia primeiro

A configuração gratuita recomendada usa Cloudflare Workers + Neon PostgreSQL. O projeto mantém o Next.js completo e validação de cargo Premium pelo Discord.

## Requisitos

- Node.js 22 para desenvolvimento, build e migrações.
- Banco PostgreSQL persistente. O guia usa Neon Free; `DATABASE_URL` é a conexão direta e `DATABASE_URL_POOLED` é a conexão pooled de runtime.
- `TMDB_API_KEY` para catálogo e busca.
- `ENCRYPTION_KEY` de 32 bytes para credenciais pessoais de mídia.
- Login Discord opcional para o plano Premium: `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET`, `DISCORD_REDIRECT_URI`, `APP_SESSION_SECRET`, `DISCORD_BOT_TOKEN`, `DISCORD_GUILD_ID` e `DISCORD_PREMIUM_ROLE_ID`.
- `APP_PASSWORD` é opcional e só protege um site de teste; deixe vazio para o plano gratuito público.

Use `.env.example` apenas como modelo e não inclua `.env`, `.dev.vars` ou secrets no ZIP/Git. Veja [DEPLOY-CLOUDFLARE.md](./DEPLOY-CLOUDFLARE.md) para instruções completas e [MONETIZACAO-E-DISCORD.md](./MONETIZACAO-E-DISCORD.md) para o cargo Premium.

## Acesso e limites

- Plano grátis: navegação pública e reprodução pelo player principal VidLink, sem login.
- Premium: outras fontes ativas e recursos de fontes pessoais/Debrid, após o Discord confirmar o cargo Premium.
- Pagamento e atribuição do cargo acontecem fora do site. A aplicação só consulta o cargo.
- Não há anúncios inseridos pelo VyxFlix; provedores externos de player podem mostrar publicidade própria.
- Fontes externas são preservadas; a configuração controla apenas quais aparecem no projeto.
- Migrações incluídas criam as tabelas em um banco vazio. Não importam dados de uma instalação SQLite anterior.

## Limites do gratuito

Cloudflare Workers Free tem limites diários de requisições e CPU. Neon Free tem limites mensais de compute, armazenamento e transferência, além de suspensão após inatividade. Quando a cota do banco é esgotada, o projeto pode ficar suspenso até o período reiniciar. Consulte [DEPLOY-CLOUDFLARE.md](./DEPLOY-CLOUDFLARE.md).

## Créditos

- Corsayer: https://github.com/HarshitTaneja006/Corsayer — licença MIT em `LICENSE`.
- MStream: https://github.com/cd-Crypton/mstream — licença MIT em `creditos/MStream-LICENSE`.
- SkyStream: https://github.com/yashiels/skystream — licença MIT em `creditos/SkyStream-LICENSE`.
