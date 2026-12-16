# Plano grátis e Premium pelo Discord

## Diferença entre os planos

- **Grátis:** catálogo público e player principal VidLink, sem login.
- **Premium:** após login no Discord e confirmação do cargo Premium, o player mostra as demais fontes ativas e os recursos pessoais de fontes/Debrid disponíveis.
- O VyxFlix não insere anúncios. Um serviço externo de player pode exibir anúncios próprios; isso é controlado por esse provedor.

A limitação é aplicada no endpoint do servidor que entrega as fontes: o plano grátis recebe somente `vidlink`, e Debrid exige Premium também no endpoint de resolução. Não basta alterar a interface para revelar outros players.

## Como a liberação Premium funciona

O pagamento acontece fora do VyxFlix. O bot de pagamentos/moderador atribui o cargo Premium depois da confirmação; o site apenas verifica a presença desse cargo no servidor Discord. Ao removê-lo, a experiência volta ao plano grátis depois da próxima consulta. A checagem fica em cache por até 30 segundos.

Se o Discord estiver indisponível, a reprodução grátis continua; a fonte principal permanece liberada e o Premium não é concedido sem confirmação.

## Configurar login Discord

1. Crie uma aplicação no Discord Developer Portal e obtenha **Client ID** e **Client Secret**.
2. Cadastre em OAuth2 a Redirect URI exata: `https://SEU-WORKER.workers.dev/api/auth/discord/callback` (ou o callback do seu domínio próprio).
3. Configure `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET`, `DISCORD_REDIRECT_URI` e `APP_SESSION_SECRET` como secrets no Cloudflare Worker. Gere a sessão com `openssl rand -hex 32`.
4. O login usa o escopo `identify` e associa cada pessoa à própria conta Discord.

## Configurar o cargo Premium

1. Adicione um bot ao servidor onde o pagamento é confirmado.
2. Ative **Server Members Intent** para o bot e mantenha-o no servidor.
3. Copie o token do bot, o ID do servidor e o ID do cargo Premium.
4. Configure `DISCORD_BOT_TOKEN`, `DISCORD_GUILD_ID` e `DISCORD_PREMIUM_ROLE_ID` como secrets do Worker. Não use prefixo `NEXT_PUBLIC_`.
5. Configure seu processo externo para atribuir esse cargo após pagamento confirmado.

Sem as variáveis de OAuth e do cargo, o site continua aberto no plano grátis; a experiência Premium não fica ativa até terminar a configuração.

## Banco e deploy

O guia principal é [DEPLOY-CLOUDFLARE.md](./DEPLOY-CLOUDFLARE.md). Configure o PostgreSQL e execute `npm run db:deploy` antes do primeiro uso. Não há processamento de pagamentos dentro do app e não se deve coletar dados de cartão no site hospedado no Cloudflare Free.
