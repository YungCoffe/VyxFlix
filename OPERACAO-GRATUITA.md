# Operação no plano gratuito

Cloudflare Workers Free e Neon Free são usados sem custo enquanto a implantação respeitar as cotas publicadas. Workers Free tem 100 mil requisições dinâmicas por dia e 10 ms de CPU por requisição; Neon Free oferece 100 CU-horas, 1 GB de banco e 5 GB de transferência por projeto/mês. A Neon pode suspender o compute quando a cota acaba e após períodos de inatividade; o primeiro acesso depois disso pode demorar.

O app mantém catálogo, lista, histórico e autenticação no PostgreSQL. Os arquivos de vídeo não passam pela hospedagem: os players autorizados são carregados dos domínios externos já permitidos. O próprio app não insere publicidade, mas não controla anúncios que um player externo apresente.

O Free da Cloudflare não deve processar nem coletar dados de cartão. Este projeto não tem checkout; mantenha qualquer pagamento e confirmação de Premium no processo externo do Discord. Para limites e configuração, consulte [DEPLOY-CLOUDFLARE.md](./DEPLOY-CLOUDFLARE.md).
