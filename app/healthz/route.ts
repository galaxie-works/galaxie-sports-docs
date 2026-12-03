// Healthcheck do contêiner (Dockerfile › HEALTHCHECK). Fora do login, sem nada do conteúdo: só diz que o servidor responde.
export const dynamic = "force-dynamic";

export function GET() {
  return new Response("ok", {
    headers: { "content-type": "text/plain", "cache-control": "no-store" },
  });
}
