// Exige o aparelho (middleware) e a sessão do e-mail (Bearer, dada após o código).
const express = require('express');
const db = require('../db');
const { sha256, falha, exige, rota } = require('../utils');
const { limite, cacheAp } = require('../limites');
const { infoTeste } = require('../teste');
const { lerConta, papel, MSG_EM_USO } = require('../vinculo');

const TROCA_MS = 30 * 86400000;
const CODIGO_RECENTE_MS = 10 * 60000;

module.exports = (grupoRouter) => {
  const router = express.Router();

  async function sessao(req) {
    const t = (req.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
    if (!/^[a-f0-9]{64}$/.test(t)) throw falha(401, 'Confirme seu e-mail de novo.');
    const s = exige(await db.from('sessoes_backup').select('email, expira_em, criado_em').eq('token_hash', sha256(t)).maybeSingle());
    if (!s || new Date(s.expira_em) < new Date()) throw falha(401, 'Confirme seu e-mail de novo.');
    return { ...s, hash: sha256(t) };
  }

  router.post('/vincular', limite(10), rota(async (req, res) => {
    const { email } = await sessao(req);
    let conta = await lerConta(email);
    if (!conta) {
      const r = await db.from('contas').insert({ email, principal_device: req.deviceId });
      if (r.error && r.error.code !== '23505') throw new Error(r.error.message);
      conta = await lerConta(email);
    }
    const p = await papel(conta, req.deviceId);
    if (!p) return res.status(409).json({ ok: false, codigo: 'email_em_uso', erro: MSG_EM_USO });
    res.json({ ok: true, papel: p });
  }));

  router.post('/transferir', limite(5), rota(async (req, res) => {
    const s = await sessao(req);
    // exige um código confirmado agora: uma sessão antiga não pode tomar a conta
    if (Date.now() - new Date(s.criado_em).getTime() > CODIGO_RECENTE_MS) throw falha(401, 'Peça um novo código.');
    const conta = await lerConta(s.email);
    if (!conta) throw falha(400, 'Conta não encontrada.');
    const antigo = conta.principal_device;
    const novo = req.deviceId;
    if (antigo === novo) return res.json({ ok: true });

    const libera = conta.trocado_em ? new Date(conta.trocado_em).getTime() + TROCA_MS : 0;
    if (Date.now() < libera) {
      throw falha(429, `Só é possível trocar de celular a cada 30 dias. Libera em ${Math.ceil((libera - Date.now()) / 86400000)} dia(s).`);
    }

    // o plano (teste, mensalidade, bloqueio) acompanha a conta
    const a = exige(await db.from('aparelhos')
      .select('criado_em, teste_ate, pago_ate, liberado, bloqueado, motivo_bloqueio').eq('device_id', antigo).maybeSingle());
    if (a) {
      exige(await db.from('aparelhos').update({
        teste_ate: infoTeste(a).fimTeste, pago_ate: a.pago_ate, liberado: !!a.liberado,
        bloqueado: !!a.bloqueado, motivo_bloqueio: a.motivo_bloqueio,
      }).eq('device_id', novo));
    }

    exige(await db.from('contas').update({ principal_device: novo, trocado_em: new Date().toISOString() })
      .eq('email', s.email).eq('principal_device', antigo));

    // desconecta o antigo: desfaz o par, encerra sessões, tira o Mercado Pago e o plano
    await grupoRouter.sairAtual(antigo);
    await grupoRouter.sairAtual(novo);
    exige(await db.from('sessoes_backup').delete().eq('email', s.email).neq('token_hash', s.hash));
    if (a) {
      exige(await db.from('mp_contas').delete().eq('device_id', antigo));
      exige(await db.from('aparelhos').update({ pago_ate: null, liberado: false, teste_ate: new Date().toISOString() })
        .eq('device_id', antigo));
    }
    cacheAp.delete(antigo);
    cacheAp.delete(novo);
    res.json({ ok: true });
  }));

  return router;
};
