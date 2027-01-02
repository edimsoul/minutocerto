import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, AppState, Alert, ScrollView } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { s } from './src/estilos';
import { cor, VERSAO } from './src/tema';
import { apagarTudo } from './src/armazenamento';
import { useConfig, CONFIG_PADRAO } from './src/sessao';
import { useHistorico } from './src/historico';
import { useVoltarAndroid } from './src/hooks';
import { useAtualizacao, AvisoBaixando } from './src/atualizacao';
import { useSincronizacao, registrarAcesso } from './src/sincronizacao';
import { backupSeNecessario, temToken, apagarContaBackup } from './src/backup';
import { excluirMeusDados, planoMP, presenca } from './src/nuvem';
import { lerEmailCadastrado } from './src/recuperacao';
import { useGrupo, estadoGrupo, sincronizarAgora } from './src/grupo';
import { useLembreteAluguel, carregarConfigAlarme, CONFIG_PADRAO as ALARME_PADRAO } from './src/telas/Lembretealugue';

import { useBrinquedos } from './src/brinquedos/useBrinquedos';
import Brinquedos from './src/brinquedos/Brinquedos';
import CadastroBrinquedos from './src/brinquedos/CadastroBrinquedos';
import { usePulaPula } from './src/pula/usePulaPula';
import PulaPula from './src/pula/PulaPula';

import Login from './src/telas/Login';
import Menu from './src/telas/Menu';
import BarraInferior from './src/componentes/BarraInferior';
import Relatorio from './src/telas/Relatorio';
import ValorMinuto from './src/telas/ValorMinuto';
import ConfigAlarme from './src/telas/ConfigAlarme';
import MercadoPago from './src/telas/MercadoPago';
import CobrancaAvulsa from './src/Cobranca/CobrancaAvulsa';
import Acesso from './src/telas/Acesso';
import Feedback from './src/telas/Feedback';
import BackupTela from './src/telas/Backuptela';
import ConectarAparelho from './src/telas/ConectarAparelho';
import PrecisaParear from './src/telas/PrecisaParear';
import * as SecureStore from 'expo-secure-store';
import Assinatura from './src/telas/Assinatura';
import Bloqueio from './src/telas/Bloqueio';
import Privacidade from './src/telas/Privacidade';
import RestaurarBackup from './src/componentes/RestaurarBackup';

const TITULOS = {
  cadastro: 'Valores', relatorio: 'Relatório',
  valor: 'Valores', alarme: 'Notificações', mp: 'Mercado Pago', acesso: 'Usuário e senha', backup: 'Backup na nuvem',
  conectar: 'Conectar aparelho', feedback: 'Feedback', privacidade: 'Privacidade e dados', assinatura: 'Assinatura', menu: 'Ajustes',
};

const estaEmAndamento = (x) =>
  !!x && !!(x.status === 'rodando' || x.inicio || x.iniciadoEm || x.rodando || x.emAndamento || x.ativo) && !x.fim && !x.finalizado && x.status !== 'finalizado';

const fimDoAluguel = (x) => {
  const limite = Number(x.limite ?? x.pacote ?? x.tempoLimite ?? x.minutos ?? x.dados?.limite);
  const inicio = Number(x.inicio ?? x.iniciadoEm);
  if (!(limite > 0) || !(inicio > 0)) return null;
  return inicio + limite * 60000 - (Number(x.acumulado) || 0);
};

const listaDe = (obj) => {
  if (!obj) return [];
  if (Array.isArray(obj)) return obj;
  if (Array.isArray(obj.itens)) return obj.itens;
  if (Array.isArray(obj.sessoes)) return obj.sessoes;
  return [];
};

function contarAlugueis(brinq, pula) {
  return listaDe(brinq).filter(estaEmAndamento).length + listaDe(pula).filter(estaEmAndamento).length;
}

function listarAlugueis(brinq, pula) {
  const montar = (lista, pre) => lista
    .filter((x) => estaEmAndamento(x) && x.status !== 'pausado')
    .map((x) => ({ id: `${pre}-${x.id ?? x.item_id}`, nome: x.nome, fim: fimDoAluguel(x) }))
    .filter((x) => x.fim);
  return [...montar(listaDe(brinq), 'b'), ...montar(listaDe(pula), 'p')];
}

function Principal() {
  const [tela, setTela] = useState('inicio');
  const [acaoCentral, setAcaoCentral] = useState(false);
  const [abaBrinq, setAbaBrinq] = useState('valores');
  const [logado, setLogado] = useState(false);
  const [restaurando, setRestaurando] = useState(false);

  const [bloqueadoAdmin, setBloqueadoAdmin] = useState(false);
  const [motivo, setMotivo] = useState('bloqueado');
  const [verificando, setVerificando] = useState(false);

  const [config, setConfig, configPronta] = useConfig();
  const [configAlarme, setConfigAlarme] = useState(ALARME_PADRAO);
  const historico = useHistorico();
  const brinq = useBrinquedos();
  const pula = usePulaPula();
  const baixando = useAtualizacao(!logado);

  const modo = config.modo || 'veiculos';

  useEffect(() => {
    carregarConfigAlarme().then(setConfigAlarme);
  }, []);

  const qtdAlugueis = useMemo(
    () => (logado ? contarAlugueis(brinq, pula) : 0),
    [logado, brinq.itens, pula.itens, pula.sessoes],
  );
  const alugueis = useMemo(
    () => (logado ? listarAlugueis(brinq, pula) : []),
    [logado, brinq.itens, pula.itens, pula.sessoes],
  );
  useLembreteAluguel(qtdAlugueis, alugueis, configAlarme);

  useVoltarAndroid({
    logado, menu: false, tela,
    fecharMenu: () => {},
    irInicio: () => setTela('inicio'),
  });

  useSincronizacao(
    { config, historico: historico.lista, brinquedos: brinq.itens, pula },
    logado && configPronta && !config.precisaParear,
    VERSAO,
  );

  useEffect(() => {
    if (!configPronta || config.email) return;
    (async () => {
      try {
        const em = await lerEmailCadastrado();
        if (em) setConfig((c) => ({ ...c, email: em }));
      } catch (e) {}
    })();
  }, [configPronta, config.email]);

  useEffect(() => {
    (async () => {
      try {
        const ja = await AsyncStorage.getItem('@minutocerto_boas_vindas');
        if (!ja) {
          await AsyncStorage.setItem('@minutocerto_boas_vindas', '1');
          setTimeout(() => {
            Alert.alert('Bem-vindo ao MinutoCerto!', 'Você tem 20 dias de teste grátis. Aproveite todos os recursos!');
          }, 1000);
        }
      } catch (e) {}
    })();
  }, []);

  const checarBloqueio = async () => {
    try {
      const corpo = await planoMP();
      setBloqueadoAdmin(false);
      await AsyncStorage.removeItem('@minutocerto_bloqueado');
      const teste = corpo && corpo.teste;
      const diasVenc = teste?.diasVenc;
      if (teste && !teste.liberado && [2, 1, 0, -1, -2].includes(diasVenc)) {
        const chave = '@minutocerto_aviso_dia';
        const ultimo = await AsyncStorage.getItem(chave).catch(() => null);
        if (String(diasVenc) !== ultimo) {
          const assinatura = teste.fase === 'assinatura';
          const mapa = {
            2: {
              titulo: assinatura ? 'Mensalidade vence em 2 dias' : 'Teste acaba em 2 dias',
              texto: assinatura
                ? 'Seu plano vence em 2 dias. Deseja pagar logo?'
                : 'Seu teste grátis acaba em 2 dias. Deseja assinar logo?',
            },
            1: {
              titulo: assinatura ? 'Mensalidade vence em 1 dia' : 'Teste acaba em 1 dia',
              texto: assinatura
                ? 'Seu plano vence em 1 dia. Deseja pagar logo?'
                : 'Seu teste grátis acaba em 1 dia. Deseja assinar logo?',
            },
            0: {
              titulo: assinatura ? 'Mensalidade vence hoje' : 'Teste acaba hoje',
              texto: 'Seu plano vence hoje e será bloqueado em 2 dias se não for pago.',
            },
            [-1]: {
              titulo: 'Plano vencido há 1 dia',
              texto: 'Seu plano está vencido há 1 dia e será bloqueado em 1 dia se não for pago.',
            },
            [-2]: {
              titulo: 'Plano será bloqueado hoje',
              texto: 'Seu plano está vencido há 2 dias e será bloqueado ainda hoje, após as 23h, se não for pago.',
            },
          };
          const { titulo, texto } = mapa[diasVenc];
          Alert.alert(titulo, texto, [
            { text: 'Depois' },
            { text: 'Pagar agora', onPress: () => setTela('assinatura') },
          ]);
          await AsyncStorage.setItem(chave, String(diasVenc)).catch(() => {});
        }
      }
      return false;
    } catch (e) {
      if (e && e.status === 403) {
        const codigo = ['teste_expirado', 'assinatura_vencida'].includes(e.codigo) ? e.codigo : 'bloqueado';
        setMotivo(codigo);
        setBloqueadoAdmin(true);
        try { await AsyncStorage.setItem('@minutocerto_bloqueado', codigo); } catch (e2) {}
        return true;
      }
      try {
        const marca = await AsyncStorage.getItem('@minutocerto_bloqueado');
        if (marca) {
          setMotivo(['teste_expirado', 'assinatura_vencida'].includes(marca) ? marca : 'bloqueado');
          setBloqueadoAdmin(true);
          return true;
        }
      } catch (e2) {}
      return null;
    }
  };

  useEffect(() => {
    if (!logado) return undefined;
    checarBloqueio();
    const sub = AppState.addEventListener('change', (estado) => {
      if (estado === 'active') checarBloqueio();
    });
    const timer = setInterval(checarBloqueio, 5 * 60 * 1000);
    return () => { sub.remove(); clearInterval(timer); };
  }, [logado]);

  const verificarDeNovo = async () => {
    setVerificando(true);
    const r = await checarBloqueio();
    setVerificando(false);
    if (r === true) Alert.alert('Ainda bloqueado', 'Seu acesso ainda não foi liberado. Entre em contato com o responsável.');
    else if (r === null) Alert.alert('Sem conexão', 'Não foi possível verificar agora. Tente novamente.');
  };

  useEffect(() => { registrarAcesso('abriu_app', null, VERSAO); }, []);

  useEffect(() => {
    if (!logado) return undefined;
    backupSeNecessario();
    const sub = AppState.addEventListener('change', (estado) => {
      if (estado === 'active') backupSeNecessario();
    });
    return () => sub.remove();
  }, [logado]);

  useEffect(() => {
    if (!logado) return undefined;
    const bater = () => { presenca().catch(() => {}); };
    bater();
    const timer = setInterval(() => {
      if (AppState.currentState === 'active') bater();
    }, 60000);
    return () => clearInterval(timer);
  }, [logado]);

  // o segundo aparelho só usa o app enquanto estiver pareado
  const perdeuPar = () => setConfig((c) => (c.secundario ? { ...c, precisaParear: true } : c));

  useGrupo(logado && configPronta, ({ desconectado, itens, eventos }) => {
    if (desconectado) {
      Alert.alert('Desconectado', 'Este aparelho não está mais conectado ao outro.');
      perdeuPar();
      return;
    }
    brinq.reconciliar(itens);
    pula.reconciliar(itens);
    (eventos || []).forEach((ev) => {
      if (!ev.meu && ev.tipo === 'liberar' && ev.dados?.hist) historico.registrar(ev.dados.hist);
    });
  });

  const importarDoPrincipal = async () => {
    const r = await estadoGrupo(true);
    const d = r.dados;
    // libera a tela de pareamento, se este for o segundo aparelho
    setConfig((c) => ({ ...c, precisaParear: false }));
    if (d) {
      if (Array.isArray(d.brinquedos)) brinq.importar(d.brinquedos);
      setConfig((c) => ({
        ...c,
        precoMinuto: d.config?.precoMinuto ?? config.precoMinuto,
        precoPula: d.config?.precoPula ?? config.precoPula,
        precosBrinquedo: d.config?.precosBrinquedo ?? config.precosBrinquedo,
        precosPacote: d.config?.precosPacote ?? config.precosPacote,
      }));
    }
    sincronizarAgora();
  };

  const sair = async () => {
    registrarAcesso('logout', config.usuario, VERSAO);
    setTela('inicio'); setLogado(false);
  };

  const limparLocal = async () => {
    await apagarTudo();
    brinq.zerar(); pula.zerar(); historico.limpar(); setConfig(CONFIG_PADRAO);
  };

  const resetarTudo = async () => {
    registrarAcesso('reset_senha', null, VERSAO);
    try { await excluirMeusDados(); } catch (e) { }
    await limparLocal();
  };

  const apagarMeusDados = async (incluirBackup) => {
    try {
      await excluirMeusDados();
    } catch (e) {
      if (e.status !== 401 && e.status !== 403) return { ok: false, erro: e.message };
    }
    if (incluirBackup) {
      try {
        if (await temToken()) {
          const r = await apagarContaBackup();
          if (!r.ok) return { ok: false, erro: r.erro || 'Não foi possível apagar o backup do e-mail.' };
        }
      } catch (e) { return { ok: false, erro: 'Não foi possível apagar o backup do e-mail.' }; }
    }
    await limparLocal();
    setTela('inicio'); setLogado(false);
    return { ok: true };
  };

  // não apaga a identidade do aparelho: só o acesso criado com o e-mail repetido
  const trocarEmail = async () => {
    for (const k of ['mc_cred', 'mc_email']) {
      try { await SecureStore.deleteItemAsync(k); } catch (e) {}
    }
    setConfig(CONFIG_PADRAO); setTela('inicio'); setLogado(false);
  };

  const aviso = <AvisoBaixando visivel={baixando} />;

  if (bloqueadoAdmin) {
    return (
      <Bloqueio
        motivo={motivo}
        verificando={verificando}
        aoVerificar={verificarDeNovo}
        aoLiberado={checarBloqueio}
      />
    );
  }

  if (!(configPronta && brinq.pronto && pula.pronto && historico.pronto)) {
    return <View style={s.centro}><ActivityIndicator />{aviso}</View>;
  }

  if (!logado) {
    return (
      <>
        <Login
          config={config} setConfig={setConfig}
          onEntrar={() => { registrarAcesso('login', config.usuario, VERSAO); setLogado(true); }}
          onResetar={resetarTudo}
        />
        <View style={{ paddingVertical: 12, alignItems: 'center', backgroundColor: cor.fundo }}>
          <TouchableOpacity onPress={() => setRestaurando(true)}>
            <Text style={{ color: cor.azul, fontWeight: '700', fontSize: 15 }}>Restaurar backup da nuvem</Text>
          </TouchableOpacity>
        </View>
        <RestaurarBackup
          visible={restaurando}
          onClose={() => setRestaurando(false)}
          config={config}
          setConfig={setConfig}
          onConcluido={() => { registrarAcesso('login', null, VERSAO); setLogado(true); }}
        />
        {aviso}
      </>
    );
  }

  if (config.precisaParear) {
    return (
      <PrecisaParear
        email={config.email}
        aoParear={importarDoPrincipal}
        aoTransferir={() => {
          setConfig((c) => ({ ...c, precisaParear: false, secundario: false }));
          checarBloqueio();
        }}
        aoTrocarEmail={trocarEmail}
      />
    );
  }

  const nomeModo = { veiculos: 'Brinquedos', pula: 'Pula-pula', cobranca: 'Cobrança' }[modo] || 'Brinquedos';

  return (
    <View style={s.tela}>
      {aviso}

      <View style={s.topo}>
        {tela === 'inicio' ? (
          <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
            <Text style={s.titulo}>MinutoCerto</Text>
            <View style={{ backgroundColor: cor.tinta, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4 }}>
              <Text style={{ color: cor.branco, fontSize: 14, fontWeight: '800' }}>{nomeModo}</Text>
            </View>
          </View>
        ) : (
          <TouchableOpacity style={{ flex: 1 }} onPress={() => setTela('inicio')}>
            <Text style={s.titulo}>{TITULOS[tela]}</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={{ flex: 1 }}>
        {tela === 'inicio' && modo === 'pula' && (
          <PulaPula pula={pula} config={config} onPagamento={historico.registrar} acao={acaoCentral} aoAtender={() => setAcaoCentral(false)} />
        )}
        {tela === 'inicio' && modo === 'cobranca' && (
          <CobrancaAvulsa onRegistrar={historico.registrar} acao={acaoCentral} aoAtender={() => setAcaoCentral(false)} />
        )}
        {tela === 'inicio' && modo === 'veiculos' && (
          <Brinquedos brinq={brinq} config={config} onPagamento={historico.registrar} acao={acaoCentral} aoAtender={() => setAcaoCentral(false)} />
        )}
        {tela === 'cadastro' && (
          <View style={{ flex: 1 }}>
            <View style={[s.linhaTipos, { paddingHorizontal: 14 }]}>
              {[['valores', 'Valores'], ['cadastro', 'Cadastro']].map(([k, n]) => (
                <TouchableOpacity key={k} onPress={() => setAbaBrinq(k)} style={[s.chip, abaBrinq === k && s.chipOn]}>
                  <Text style={[s.chipTxt, abaBrinq === k && { color: cor.branco }]}>{n}</Text>
                </TouchableOpacity>
              ))}
            </View>
            {abaBrinq === 'cadastro'
              ? <CadastroBrinquedos brinq={brinq} />
              : <ValorMinuto config={config} setConfig={setConfig} tipo="veiculos" />}
          </View>
        )}
        {tela === 'relatorio' && <Relatorio historico={historico.lista} onLimpar={historico.limpar} modo={modo} />}
        {tela === 'valor' && <ValorMinuto config={config} setConfig={setConfig} tipo="pula" />}
        {tela === 'alarme' && (
          <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
            <ConfigAlarme config={configAlarme} onChange={setConfigAlarme} />
          </ScrollView>
        )}
        {tela === 'menu' && (
          <Menu
            modo={modo} escolhido={!!config.modoEscolhido}
            onModo={(m) => {
              setConfig({ ...config, modo: m, modoEscolhido: true });
              setTela('inicio');
            }}
            onIr={setTela}
            onSair={sair}
          />
        )}
        {tela === 'mp' && <MercadoPago config={config} setConfig={setConfig} />}
        {tela === 'acesso' && <Acesso config={config} setConfig={setConfig} />}
        {tela === 'backup' && <BackupTela />}
        {tela === 'conectar' && <ConectarAparelho aoEntrar={importarDoPrincipal} aoSair={perdeuPar} />}
        {tela === 'feedback' && <Feedback />}
        {tela === 'privacidade' && <Privacidade onApagar={apagarMeusDados} />}
        {tela === 'assinatura' && <Assinatura aoLiberado={checarBloqueio} />}
      </View>

      <BarraInferior
        tela={tela} modo={modo}
        onIr={setTela}
        onCentro={() => { setTela('inicio'); setAcaoCentral(true); }}
        onMais={() => setTela('menu')}
      />
    </View>
  );
}

function Moldura({ children }) {
  const i = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, paddingTop: i.top, paddingBottom: i.bottom, backgroundColor: cor.fundo }}>
      {children}
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Moldura>
        <Principal />
      </Moldura>
    </SafeAreaProvider>
  );
}