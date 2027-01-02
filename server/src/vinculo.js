// Vínculo e-mail -> aparelho principal. Regra: 1 principal + no máximo 1 pareado.
const db = require('./db');
const { sha256, igual, idValido, exige } = require('./utils');

const MSG_EM_USO = 'Este e-mail já está em uso em outro celular. Crie o acesso com ele para parear ou transferir.';

const lerConta = async (email) =>
  exige(await db.from('contas').select('principal_device, trocado_em').eq('email', email).maybeSingle());

// confere id + segredo (usado onde não há o middleware de aparelho)
async function aparelhoDe(req) {
  const id = req.get('x-device-id');
  const seg = req.get('x-device-secret') || '';
  if (!idValido(id) || !/^[a-f0-9]{64}$/.test(seg)) return null;
  const a = exige(await db.from('aparelhos').select('segredo_hash, bloqueado').eq('device_id', id).maybeSingle());
  return a && !a.bloqueado && igual(sha256(seg), a.segredo_hash) ? id : null;
}

async function papel(conta, device) {
  if (!device) return null;
  if (conta.principal_device === device) return 'principal';
  const g = exige(await db.from('grupo_aparelhos').select('dono_device').eq('device_id', device).maybeSingle());
  return g?.dono_device === conta.principal_device ? 'pareado' : null;
}

module.exports = { MSG_EM_USO, lerConta, aparelhoDe, papel };
