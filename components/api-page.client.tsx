'use client';
import { createOpenAPIPage } from 'fumadocs-openapi/ui';

/**
 * A página de uma rota da referência. Recebe só o pedaço do OpenAPI que ela usa (ver lib/openapi.ts).
 * Sem o "Try in Playground": ele mandaria a chave secreta do navegador, e a chave secreta fica no servidor.
 */
export const APIPageClient = createOpenAPIPage({ playground: { enabled: false } });
