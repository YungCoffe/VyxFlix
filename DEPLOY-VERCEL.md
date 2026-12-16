# Alternativa de deploy: Vercel + Neon

A Vercel Hobby é gratuita, mas seus [termos oficiais](https://vercel.com/legal/terms) limitam esse plano a uso pessoal ou não comercial. Se o Premium for oferecido mediante pagamento, use a configuração gratuita em [Cloudflare Workers + Neon](./DEPLOY-CLOUDFLARE.md) ou um plano comercial da Vercel.

O projeto continua compatível com Vercel, Next.js nativo e PostgreSQL. Para projetos pessoais/não comerciais ou uma conta Vercel paga:

1. Importe o repositório/pasta do projeto na Vercel com preset Next.js.
2. Crie um banco PostgreSQL no Neon e configure no ambiente da Vercel `DATABASE_URL` (conexão direta) e `DATABASE_URL_POOLED` (host `-pooler`, usada pelo runtime).
3. Configure `TMDB_API_KEY`, `ENCRYPTION_KEY` e as credenciais Discord listadas em [.env.example](./.env.example), quando for habilitar o Premium.
4. Rode `npm ci` e `npm run db:deploy` localmente, com `DATABASE_URL` apontando para o banco de produção. Não publique `.env`.
5. Use os comandos padrão de Next.js: instalação `npm ci`, build `npm run build` e start `npm start`.

O site gratuito permanece aberto sem `APP_PASSWORD`; configure essa variável somente se quiser proteger um ambiente de teste. O login OAuth e o bot/cargo Discord liberam recursos Premium, sem processar pagamento no site. Consulte [MONETIZACAO-E-DISCORD.md](./MONETIZACAO-E-DISCORD.md) para o fluxo do cargo.
