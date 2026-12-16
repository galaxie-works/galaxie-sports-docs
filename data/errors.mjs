/**
 * Fonte das páginas /errors/<slug>. Uma entrada por código de `ERROR_CODES`
 * (packages/contracts/src/common.ts no monorepo). O `type` dos erros da API aponta para
 * https://<DOCS_DOMAIN>/errors/<slug>, com slug = code.toLowerCase().replace(/_/g, '-').
 * `pnpm errors:gen` escreve as páginas; `pnpm test` falha se faltar código ou página.
 */
export const ERRORS = [
  {
    code: 'INVALID_PARAMS', status: 400,
    en: { title: 'Invalid parameters', what: 'A query parameter, path parameter or body field is missing or has an invalid value. The `errors` array lists each problem as `{ path, message }`.', fix: 'Fix the fields listed in `errors` and send the request again. A locale outside the supported list also returns this code.' },
    es: { title: 'Parámetros inválidos', what: 'Falta un parámetro de consulta, de ruta o un campo del cuerpo, o su valor no es válido. El arreglo `errors` lista cada problema como `{ path, message }`.', fix: 'Corrige los campos listados en `errors` y envía la solicitud de nuevo. Un locale fuera de la lista admitida también devuelve este código.' },
    pt: { title: 'Parâmetros inválidos', what: 'Falta um parâmetro de consulta, de caminho ou um campo do corpo, ou o valor é inválido. A lista `errors` traz cada problema como `{ path, message }`.', fix: 'Corrija os campos listados em `errors` e envie de novo. Um locale fora da lista aceita também devolve este código.' },
  },
  {
    code: 'INVALID_KEY', status: 401,
    en: { title: 'Invalid key', what: 'The `x-galaxie-key` header is missing, or the key is invalid, expired or revoked. On fan routes, the fan token (`Authorization: Bearer gft_…`) is missing or expired.', fix: 'Check that your backend sends the current key. After a rotation, the old key stops working when its grace period ends. For fan tokens, request a new one from your server.' },
    es: { title: 'Clave inválida', what: 'Falta el encabezado `x-galaxie-key`, o la clave es inválida, venció o fue revocada. En las rutas del aficionado, falta el token del aficionado (`Authorization: Bearer gft_…`) o venció.', fix: 'Verifica que tu backend envíe la clave vigente. Tras una rotación, la clave anterior deja de funcionar al terminar el período de gracia. Para tokens del aficionado, pide uno nuevo a tu servidor.' },
    pt: { title: 'Chave inválida', what: 'O header `x-galaxie-key` não veio, ou a chave é inválida, venceu ou foi revogada. Nas rotas do torcedor, o token do torcedor (`Authorization: Bearer gft_…`) não veio ou venceu.', fix: 'Confira se o seu backend envia a chave atual. Depois de uma rotação, a chave antiga para de valer quando acaba o prazo de carência. Para o token do torcedor, peça outro ao seu servidor.' },
  },
  {
    code: 'TENANT_PENDING_REVIEW', status: 401,
    en: { title: 'Account pending review', what: 'Your sign-up is still being provisioned or is waiting for review by the Galaxie team.', fix: 'Keys start working as soon as the account is approved. You will get an e-mail; nothing to change on your side.' },
    es: { title: 'Cuenta en revisión', what: 'Tu registro todavía se está preparando o espera la revisión del equipo de Galaxie.', fix: 'Las claves funcionan en cuanto se aprueba la cuenta. Recibirás un correo; no necesitas cambiar nada.' },
    pt: { title: 'Conta em revisão', what: 'O cadastro ainda está sendo preparado ou espera a revisão da equipe Galaxie.', fix: 'As chaves passam a funcionar assim que a conta é aprovada. Você recebe um e-mail; nada a mudar do seu lado.' },
  },
  {
    code: 'TENANT_REJECTED', status: 401,
    en: { title: 'Sign-up rejected', what: 'The Galaxie team rejected this sign-up.', fix: 'Reply to the e-mail you received or contact Galaxie to understand the reason.' },
    es: { title: 'Registro rechazado', what: 'El equipo de Galaxie rechazó este registro.', fix: 'Responde el correo que recibiste o contacta a Galaxie para conocer el motivo.' },
    pt: { title: 'Cadastro recusado', what: 'A equipe Galaxie recusou este cadastro.', fix: 'Responda o e-mail que você recebeu ou fale com a Galaxie para entender o motivo.' },
  },
  {
    code: 'TRIAL_EXPIRED', status: 401,
    en: { title: 'Trial expired', what: 'The trial period ended without a subscription.', fix: 'Open `upgrade_url` from the response to choose a plan; keys work again right after.' },
    es: { title: 'Prueba vencida', what: 'El período de prueba terminó sin una suscripción.', fix: 'Abre el `upgrade_url` de la respuesta para elegir un plan; las claves vuelven a funcionar enseguida.' },
    pt: { title: 'Trial encerrado', what: 'O período de teste acabou sem contratação.', fix: 'Abra o `upgrade_url` da resposta para escolher um plano; as chaves voltam a funcionar logo em seguida.' },
  },
  {
    code: 'SUBSCRIPTION_SUSPENDED', status: 402,
    en: { title: 'Subscription suspended', what: 'The subscription is suspended for a billing issue or by the Galaxie team.', fix: 'Open `upgrade_url` to settle the payment, or contact Galaxie.' },
    es: { title: 'Suscripción suspendida', what: 'La suscripción está suspendida por un problema de pago o por el equipo de Galaxie.', fix: 'Abre el `upgrade_url` para regularizar el pago o contacta a Galaxie.' },
    pt: { title: 'Assinatura suspensa', what: 'A assinatura está suspensa por pagamento pendente ou pela equipe Galaxie.', fix: 'Abra o `upgrade_url` para regularizar o pagamento, ou fale com a Galaxie.' },
  },
  {
    code: 'TENANT_CANCELLED', status: 401,
    en: { title: 'Account cancelled', what: 'The account was cancelled. Data is kept for the retention period, but keys no longer authenticate.', fix: 'Contact Galaxie to reactivate the account within the retention period.' },
    es: { title: 'Cuenta cancelada', what: 'La cuenta fue cancelada. Los datos se conservan durante el período de retención, pero las claves ya no autentican.', fix: 'Contacta a Galaxie para reactivar la cuenta dentro del período de retención.' },
    pt: { title: 'Conta cancelada', what: 'A conta foi cancelada. Os dados ficam guardados pelo prazo de retenção, mas as chaves não autenticam mais.', fix: 'Fale com a Galaxie para reativar a conta dentro do prazo de retenção.' },
  },
  {
    code: 'MODULE_NOT_IN_PLAN', status: 403,
    en: { title: 'Module not in plan', what: 'The route, sport or real-time topic belongs to a module your contract does not include, or your key is scoped to fewer modules than the contract.', fix: 'Check `GET /v1/account` (`key.effectiveModules`). When present, `upgrade_url` opens Plans and modules in the dashboard.' },
    es: { title: 'Módulo fuera del plan', what: 'La ruta, el deporte o el tópico en tiempo real pertenece a un módulo que tu contrato no incluye, o tu clave está limitada a menos módulos que el contrato.', fix: 'Consulta `GET /v1/account` (`key.effectiveModules`). Cuando viene, `upgrade_url` abre Planes y módulos en el panel.' },
    pt: { title: 'Módulo fora do plano', what: 'A rota, o esporte ou o tópico de tempo real é de um módulo que o seu contrato não inclui, ou a chave está restrita a menos módulos que o contrato.', fix: 'Consulte `GET /v1/account` (`key.effectiveModules`). Quando vem, o `upgrade_url` abre Planos e módulos no painel.' },
  },
  {
    code: 'MARKET_NOT_IN_PLAN', status: 403,
    en: { title: 'Market not in plan', what: 'The requested country is not among your contract markets (for per-country routes such as where to watch).', fix: 'Request a country listed in `tenant.markets` from `GET /v1/account`, or add the market to your contract.' },
    es: { title: 'Mercado fuera del plan', what: 'El país solicitado no está entre los mercados de tu contrato (en rutas por país, como dónde ver).', fix: 'Pide un país de `tenant.markets` en `GET /v1/account`, o agrega el mercado a tu contrato.' },
    pt: { title: 'Mercado fora do plano', what: 'O país pedido não está entre os mercados do contrato (em rotas por país, como onde assistir).', fix: 'Peça um país de `tenant.markets` em `GET /v1/account`, ou inclua o mercado no contrato.' },
  },
  {
    code: 'COMPETITION_NOT_IN_PLAN', status: 403,
    en: { title: 'Competition not in plan', what: 'The competition, or the match that belongs to it, is outside the coverage of your contract (the league countries and coverage packages added to your plan). Lists already leave these competitions out; only item routes answer this error.', fix: 'Check `tenant.coverage` in `GET /v1/account` (`null` means you see everything), or add the country or package to your contract.' },
    es: { title: 'Competición fuera del plan', what: 'La competición, o el partido que pertenece a ella, está fuera de la cobertura de tu contrato (los países de ligas y los paquetes de cobertura agregados a tu plan). Las listas ya omiten estas competiciones; solo las rutas de un ítem responden este error.', fix: 'Revisa `tenant.coverage` en `GET /v1/account` (`null` significa que ves todo), o agrega el país o el paquete a tu contrato.' },
    pt: { title: 'Competição fora do plano', what: 'A competição, ou a partida que pertence a ela, está fora da cobertura do contrato (os países de ligas e os pacotes de cobertura somados ao plano). As listas já deixam essas competições de fora; só as rotas de um item respondem este erro.', fix: 'Confira `tenant.coverage` em `GET /v1/account` (`null` quer dizer que você vê tudo), ou inclua o país ou o pacote no contrato.' },
  },
  {
    code: 'ORIGIN_NOT_ALLOWED', status: 403,
    en: { title: 'Origin not allowed', what: 'A publishable key was used from an origin outside its `allowed_origins`, or the request had neither `Origin` nor `Referer`.', fix: 'Add the page origin to the key in the dashboard, or call the API from your backend with the secret key.' },
    es: { title: 'Origen no permitido', what: 'Se usó una clave publicable desde un origen fuera de sus `allowed_origins`, o la solicitud no traía `Origin` ni `Referer`.', fix: 'Agrega el origen de la página a la clave en el panel, o llama a la API desde tu backend con la clave secreta.' },
    pt: { title: 'Origem não autorizada', what: 'Uma chave publicável foi usada de uma origem fora das `allowed_origins`, ou a requisição veio sem `Origin` e sem `Referer`.', fix: 'Inclua a origem da página na chave pelo painel, ou chame a API do seu backend com a chave secreta.' },
  },
  {
    code: 'PUBLISHABLE_KEY_NOT_ALLOWED', status: 403,
    en: { title: 'Not available for publishable keys', what: 'Publishable keys only make read requests (GET) to `/v1`. Writes, account routes and SSE need the secret key.', fix: 'Call this route from your backend with the secret key.' },
    es: { title: 'No disponible para clave publicable', what: 'Las claves publicables solo hacen lecturas (GET) en `/v1`. Escrituras, rutas de cuenta y SSE requieren la clave secreta.', fix: 'Llama a esta ruta desde tu backend con la clave secreta.' },
    pt: { title: 'Indisponível para chave publicável', what: 'A chave publicável só faz leituras (GET) em `/v1`. Escrita, rotas de conta e SSE exigem a chave secreta.', fix: 'Chame esta rota do seu backend com a chave secreta.' },
  },
  {
    code: 'LIVE_KEY_REQUIRED', status: 403,
    en: { title: 'Live key required', what: 'Test keys use the same data as production, so they cannot change what your live widgets serve (for example, publishing a widget configuration).', fix: 'Send this write with the live secret key, from your backend.' },
    es: { title: 'Requiere clave de producción', what: 'Las claves de prueba usan los mismos datos que producción, así que no pueden cambiar lo que sirven tus widgets en vivo (por ejemplo, publicar una configuración de widget).', fix: 'Envía esta escritura con la clave secreta de producción, desde tu backend.' },
    pt: { title: 'Exige chave de produção', what: 'As chaves de teste usam os mesmos dados da produção, então não podem mudar o que os seus widgets servem no ar (por exemplo, publicar a configuração de um widget).', fix: 'Envie esta escrita com a chave secreta de produção, do seu backend.' },
  },
  {
    code: 'NOT_FOUND', status: 404,
    en: { title: 'Not found', what: 'The entity or the route does not exist, or the entity was removed from the catalog.', fix: 'Check the ID or slug. IDs are stable UUIDs; slugs can change, so store the ID.' },
    es: { title: 'No encontrado', what: 'La entidad o la ruta no existe, o la entidad salió del catálogo.', fix: 'Revisa el ID o el slug. Los ID son UUID estables; los slugs pueden cambiar, así que guarda el ID.' },
    pt: { title: 'Não encontrado', what: 'A entidade ou a rota não existe, ou a entidade saiu do catálogo.', fix: 'Confira o ID ou o slug. Os IDs são UUIDs estáveis; slugs podem mudar, então guarde o ID.' },
  },
  {
    code: 'FAN_AGE_RESTRICTED', status: 403,
    en: { title: 'Fan age restricted', what: 'The fan profile age band does not allow this action (for example, a teenager posting, or a child on a social route). `age_gate` tells what can unlock it.', fix: 'Follow `age_gate`: verify the age, ask for guardian consent or link the guardian account.' },
    es: { title: 'Restricción por edad', what: 'La franja de edad del perfil del aficionado no permite esta acción (por ejemplo, un adolescente publicando o un niño en una ruta social). `age_gate` indica qué puede liberarla.', fix: 'Sigue `age_gate`: verificar la edad, pedir la autorización del responsable o vincular su cuenta.' },
    pt: { title: 'Restrição de idade', what: 'A faixa etária do Perfil do torcedor não permite esta ação (por exemplo, adolescente publicando ou criança numa rota social). O `age_gate` diz o que pode liberar.', fix: 'Siga o `age_gate`: comprovar a idade, pedir a autorização do responsável ou vincular a conta dele.' },
  },
  {
    code: 'CONFLICT', status: 409,
    en: { title: 'Conflict', what: 'The request conflicts with the current state, for example rotating a key that was already rotated, or voting twice in a poll.', fix: 'Read the current state and retry with the right resource (for keys, rotate the new one).' },
    es: { title: 'Conflicto', what: 'La solicitud entra en conflicto con el estado actual, por ejemplo al rotar una clave ya rotada o votar dos veces en una encuesta.', fix: 'Lee el estado actual y reintenta con el recurso correcto (en claves, rota la nueva).' },
    pt: { title: 'Conflito', what: 'A requisição conflita com o estado atual, por exemplo rotacionar uma chave já rotacionada ou votar duas vezes numa enquete.', fix: 'Leia o estado atual e tente de novo com o recurso certo (em chaves, rotacione a nova).' },
  },
  {
    code: 'RATE_LIMITED', status: 429,
    en: { title: 'Rate limited', what: 'The per-route limit for the 60-second window was reached, or there are too many open SSE connections.', fix: 'Wait `retry-after` seconds. Honor `ETag` caching and prefer real time (SSE or webhooks) over short polling.' },
    es: { title: 'Límite de solicitudes', what: 'Se alcanzó el límite por ruta de la ventana de 60 segundos, o hay demasiadas conexiones SSE abiertas.', fix: 'Espera `retry-after` segundos. Respeta la caché con `ETag` y prefiere el tiempo real (SSE o webhooks) al polling corto.' },
    pt: { title: 'Limite de requisições', what: 'O limite por rota da janela de 60 segundos foi atingido, ou há conexões SSE demais abertas.', fix: 'Espere `retry-after` segundos. Use o cache com `ETag` e prefira tempo real (SSE ou webhooks) a polling curto.' },
  },
  {
    code: 'QUOTA_EXCEEDED', status: 429,
    en: { title: 'Daily quota exceeded', what: 'Your plan daily quota went over 110%. From 80%, responses carry `x-galaxie-quota-warning`.', fix: 'The quota resets at the turn of the day (UTC); `retry-after` tells how long. For more volume, change the plan.' },
    es: { title: 'Cuota diaria agotada', what: 'La cuota diaria del plan superó el 110%. Desde el 80%, las respuestas traen `x-galaxie-quota-warning`.', fix: 'La cuota se renueva al cambiar el día (UTC); `retry-after` indica cuánto falta. Para más volumen, cambia de plan.' },
    pt: { title: 'Cota diária esgotada', what: 'A cota diária do plano passou de 110%. A partir de 80%, as respostas trazem `x-galaxie-quota-warning`.', fix: 'A cota volta na virada do dia (UTC); o `retry-after` diz quanto falta. Para mais volume, mude o plano.' },
  },
  {
    code: 'DEGRADED', status: 503,
    en: { title: 'Service degraded', what: 'Rare and temporary: the data source or the authentication service is unavailable with no valid previous data, or the real-time server (SSE, live chat) is at capacity.', fix: 'Retry with exponential backoff. Cached responses you already have remain valid.' },
    es: { title: 'Servicio degradado', what: 'Poco común y temporal: la fuente de datos o el servicio de autenticación no está disponible y no hay datos previos válidos, o el servidor de tiempo real (SSE, chat en vivo) está al límite.', fix: 'Reintenta con espera exponencial. Las respuestas que ya tienes en caché siguen siendo válidas.' },
    pt: { title: 'Serviço degradado', what: 'Raro e passageiro: a fonte de dados ou o serviço de autenticação está fora e não há dado anterior válido, ou o servidor de tempo real (SSE, chat ao vivo) está no limite.', fix: 'Tente de novo com espera exponencial. O que você já tem em cache continua valendo.' },
  },
  {
    code: 'MAINTENANCE', status: 503,
    en: { title: 'Maintenance', what: 'The platform is being updated (usually for a few seconds). This response comes from the maintenance service, not from the API.', fix: 'Wait `retry-after` seconds and try again.' },
    es: { title: 'Mantenimiento', what: 'La plataforma se está actualizando (normalmente por unos segundos). Esta respuesta viene del servicio de mantenimiento, no de la API.', fix: 'Espera `retry-after` segundos y vuelve a intentar.' },
    pt: { title: 'Manutenção', what: 'A plataforma está sendo atualizada (em geral por alguns segundos). Esta resposta vem do serviço de manutenção, não da API.', fix: 'Espere `retry-after` segundos e tente de novo.' },
  },
  {
    code: 'INTERNAL_ERROR', status: 500,
    en: { title: 'Internal error', what: 'An unexpected error happened on our side. It is logged and monitored.', fix: 'Retry later. If it persists, contact support with the time (UTC), the route and your key prefix.' },
    es: { title: 'Error interno', what: 'Ocurrió un error inesperado de nuestro lado. Queda registrado y monitoreado.', fix: 'Reintenta más tarde. Si persiste, contacta a soporte con la hora (UTC), la ruta y el prefijo de tu clave.' },
    pt: { title: 'Erro interno', what: 'Aconteceu um erro inesperado do nosso lado. Ele fica registrado e monitorado.', fix: 'Tente de novo mais tarde. Se continuar, fale com o suporte informando o horário (UTC), a rota e o prefixo da chave.' },
  },
];

export const slugOf = (code) => code.toLowerCase().replace(/_/g, '-');
