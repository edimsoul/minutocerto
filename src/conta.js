// Vínculo do e-mail com este aparelho. O token vem da confirmação do código.
import { SERVIDOR, cabecalhos } from './nuvem';

async function chamar(rota, token) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 60000);
  try {
    const r = await fetch(`${SERVIDOR}/conta${rota}`, {
      method: 'POST',
      headers: await cabecalhos({ Authorization: `Bearer ${token}` }),
      body: '{}',
      signal: ctl.signal,
    });
    const j = await r.json().catch(() => ({}));
    return { ...j, ok: r.ok, erro: j.erro || (r.ok ? '' : `Erro ${r.status}`) };
  } catch (e) {
    return { ok: false, erro: 'Sem conexão com o servidor.' };
  } finally {
    clearTimeout(t);
  }
}

export const vincularConta = (token) => chamar('/vincular', token);
export const transferirConta = (token) => chamar('/transferir', token);
