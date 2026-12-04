# Validação com Firebase real

Em **22/11/2026**, o aplicativo foi testado no navegador contra o projeto **falacidade-vnn7-n3**, usando os serviços reais de Authentication e Firestore.

O teste criou uma conta de demonstração por e-mail/senha e enviou dois reportes pelo formulário. As gravações usaram a sessão do cliente e passaram pelas regras publicadas; não foram inseridas com credencial administrativa.

| Registro | Coordenadas simuladas | Horário de Cuiabá |
| --- | --- | --- |
| Demonstração N3 - iluminação | -15.600000, -56.100000 | 22/11/2026, 14:30:12 |
| Demonstração N3 - calçada | -15.601000, -56.102000 | 22/11/2026, 14:30:13 |

Os textos deixam claro que são registros acadêmicos e não representam ocorrências reais.

Foram conferidos:

- Login por e-mail e restauração da sessão após recarregar a página.
- Título, descrição, tipo, coordenadas, autor, status inicial e timestamp do servidor.
- Retorno ao mapa com os novos dados, sem reiniciar o app.
- Lista com o registro mais novo primeiro, filtro por autor e atualização manual.
- Abertura do detalhe consultando o documento por id.
- Persistência dos dois documentos conferida diretamente na API do Firestore.
- Nenhum erro de execução do aplicativo durante o teste aprovado.

![Lista usando o Firebase real](imagens/lista-firebase-real.png)

O provedor Google está habilitado no projeto. O teste automatizado acima usou e-mail/senha; o titular também confirmou o login Google no navegador, com abertura do mapa e carregamento dos dois reportes.

Em **22/11/2026**, o responsável também abriu o aplicativo em seu Xiaomi físico com Expo Go compatível com SDK 54. A captura enviada confirmou o mapa Google com ruas, a posição atual indicada em azul, o nome da cidade obtido pela localização e a contagem dos dois reportes do Firestore no modo visitante.

Os reportes de demonstração ficam nas coordenadas simuladas de Cuiabá; eles não aparecem no trecho do mapa de outra cidade. O responsável moveu o mapa até Cuiabá e enviou outra captura, confirmando os dois pinos vermelhos dos documentos com status `aberto`, junto da contagem de dois reportes. Nenhum documento novo foi criado nessa primeira etapa.

Em seguida, o responsável enviou um novo reporte pelo Android. A consulta à API do Firestore confirmou um terceiro documento, criado em **22/11/2026 às 15:49:07 (Cuiabá)**, com título, autor autenticado, coordenadas e status `aberto`. O responsável também confirmou que o novo reporte apareceu ao voltar ao mapa, sem fechar nem reiniciar o aplicativo.

O teste no aparelho foi acompanhado pelo responsável; não é um resultado de emulador. As capturas recebidas na conversa e os dados pessoais do novo reporte não foram incluídos no repositório.

Em **04/12/2026**, o mapa web foi implementado com Leaflet e OpenStreetMap. Um teste no navegador do PC, com o Firebase real e GPS fornecido pelo navegador de teste, confirmou três pinos, carregamento das ruas do serviço externo e abertura dos detalhes ao clicar em um pino, sem erros de execução. O teste não criou nem alterou reportes na nuvem. Não foi realizado teste em iOS.

As credenciais da conta de demonstração, o `.env`, os tokens do CLI e a configuração administrativa não são incluídos no repositório.
