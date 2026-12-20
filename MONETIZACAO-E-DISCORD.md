# Acesso Premium pelo Discord

## Como o acesso funciona

O site libera os recursos Premium depois que a pessoa conecta sua conta Discord e a verificação no servidor confirma que ela tem o cargo Premium configurado. A regra consulta o cargo no servidor — não verifica Discord Nitro. O site não oferece checkout nem processa pagamentos.

O acesso a títulos Premium está restrito a estes nove filmes, identificados pelo tipo `movie` e pelo ID TMDB:

| Filme | ID TMDB |
|---|---:|
| Avengers: Doomsday | 1003596 |
| Spider-Man: Brand New Day | 969681 |
| Street Fighter (2026) | 1153576 |
| Dune: Part Three | 1170608 |
| The Dark Knight | 155 |
| Spirited Away | 129 |
| The Matrix | 603 |
| Interstellar | 157336 |
| Inception | 27205 |

O bloqueio é aplicado no endpoint de reprodução antes de qualquer URL de player ser devolvida. A regra confere o tipo de mídia e o ID exato. Para títulos não listados, a política normal de fontes continua valendo.

Se o Discord estiver indisponível, a verificação aparece como inconclusiva: o app não concede Premium com base nessa falha e mantém o player principal disponível. A leitura de cargo pode ficar em cache por até 30 segundos.

## Texto sugerido para o canal de dúvidas

> Com o Premium, você libera alguns filmes como **Matrix (The Matrix)**, **Interestelar (Interstellar)** e **A Origem (Inception)**, além de outros títulos e recursos extras. Para liberar, entre no servidor VyxFlix, obtenha o cargo Premium e conecte sua conta Discord no site. O acesso é confirmado pelo cargo do servidor — não pelo Nitro. O plano grátis continua disponível com o player principal.

Este texto está preparado para publicação manual; não publique uma nova mensagem automaticamente.

## Entrar no servidor e conectar a conta

1. Convite do servidor VyxFlix: https://discord.gg/n4PWmQRGuB.
2. Depois de entrar, obtenha o cargo Premium no servidor.
3. No VyxFlix, use **Conectar Discord** para associar a conta usada no servidor.
4. O servidor verifica a presença do cargo configurado e habilita os recursos correspondentes.

O OAuth usa somente o escopo `identify` para associar a conta Discord. A decisão de acesso consulta os cargos do membro pela API do Discord com o token privado do bot.

## Configuração do Discord

Configure no Worker do Cloudflare as variáveis `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET`, `DISCORD_REDIRECT_URI`, `APP_SESSION_SECRET`, `DISCORD_BOT_TOKEN`, `DISCORD_GUILD_ID` e `DISCORD_PREMIUM_ROLE_ID`. Não use o prefixo `NEXT_PUBLIC_` em segredos. Cadastre no Developer Portal a redirect URI exata `https://vyxflix.pages.dev/api/auth/discord/callback` (ou o callback do domínio usado na instalação).

O bot precisa estar no servidor e ter permissões suficientes para consultar membros e cargos. Os IDs configurados para este site são servidor `1558573822507090012` e cargo `1558615003811282954`. O bot atualiza a mensagem VyxFlix existente no canal de entrada sem publicar uma duplicada; a manutenção confere o autor da mensagem antes de editá-la.

## Segurança e publicação

O token do bot e os demais segredos ficam no ambiente do Worker, não no código público. A API de reprodução aplica o bloqueio no servidor, portanto ocultar um botão na interface não é a única barreira.

O guia de publicação, banco e migrações está em [DEPLOY-CLOUDFLARE.md](./DEPLOY-CLOUDFLARE.md). Execute `npm run db:deploy` quando uma publicação exigir novas migrações.
