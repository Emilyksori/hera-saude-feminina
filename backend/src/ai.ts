// A aplicação não registra provedores remotos por padrão.
export interface Provider {
  readonly local: boolean
  organize(lines: readonly string[]): Promise<string[]>
}
export async function organize(lines: readonly string[], provider?: Provider, consent = false) {
  if (!provider) throw Error('Provedor indisponível')
  if (!provider.local && (!consent || process.env.ALLOW_REMOTE_AI !== 'true'))
    throw Error('Envio não autorizado')
  return provider.organize(lines)
}
