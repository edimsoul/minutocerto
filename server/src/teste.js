const { TESTE_DIAS, GRACA_DIAS, DIA_MS } = require('./config');

function infoTeste(a) {
  const liberado = !!a?.liberado;
  const agora = Date.now();
  const criado = a?.criado_em ? new Date(a.criado_em).getTime() : null;
  // teste_ate (dias dados ou encerrados no painel) vale no lugar do prazo original
  const fimTeste = a?.teste_ate ? new Date(a.teste_ate).getTime() : criado ? criado + TESTE_DIAS * DIA_MS : null;
  const pagoAte = a?.pago_ate ? new Date(a.pago_ate).getTime() : null;
  const vencimento = pagoAte || fimTeste;
  const limiteAcesso = pagoAte ? pagoAte + GRACA_DIAS * DIA_MS : fimTeste;
  const restantes = vencimento ? Math.max(0, Math.ceil((vencimento - agora) / DIA_MS)) : TESTE_DIAS;
  const fase = liberado ? 'liberado' : pagoAte ? 'assinatura' : 'teste';
  return {
    dias: TESTE_DIAS,
    restantes,
    liberado,
    fase,
    fimTeste: fimTeste ? new Date(fimTeste).toISOString() : null,
    pagoAte: pagoAte ? new Date(pagoAte).toISOString() : null,
    venceEm: vencimento ? new Date(vencimento).toISOString() : null,
    // positivo = dias que faltam pra vencer; 0 = vence hoje; negativo = dias já vencido (dentro da graça)
    // usado pelo app pra escolher a mensagem certa (2, 1, 0, -1, -2)
    diasVenc: vencimento ? Math.ceil((vencimento - agora) / DIA_MS) : null,
    vencido: !liberado && !!limiteAcesso && agora > limiteAcesso,
  };
}

module.exports = { infoTeste };