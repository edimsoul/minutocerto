  import React, { useEffect, useRef, useState } from 'react';
  import { View, Text, TextInput, TouchableOpacity, ScrollView, Keyboard, Dimensions, Alert } from 'react-native';
  import { s } from '../estilos';
  import { cor } from '../tema';
  import { brl } from '../util';
  import { listarPacotes } from '../componentes/SeletorPacotes';

  const fmtNum = (n) => n.toFixed(2).replace('.', ',');
  const arred = (n) => Math.round(n * 100) / 100;

  const limparTxt = (t) => {
    let x = String(t).replace(/\./g, ',').replace(/[^0-9,]/g, '');
    const i = x.indexOf(',');
    if (i !== -1) x = x.slice(0, i + 1) + x.slice(i + 1).replace(/,/g, '').slice(0, 2);
    return x;
  };

  const lerNum = (t) => {
    const n = parseFloat(limparTxt(t).replace(',', '.'));
    return Number.isNaN(n) ? null : n;
  };

  function PrecoMinuto({ valor, onChange, aoFocar }) {
    const [txt, setTxt] = useState(fmtNum(valor || 0));
    const ref = useRef(null);

    const aplicar = (n) => {
      const v = Math.max(0, arred(n));
      setTxt(fmtNum(v));
      onChange(v);
    };

    return (
      <View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text style={{ fontSize: 22, fontWeight: '800', color: cor.tinta }}>R$</Text>
          <TextInput
            ref={ref}
            style={[s.input, { flex: 1, fontSize: 24, fontWeight: '800', color: '#000' }]}
            keyboardType="decimal-pad"
            value={txt}
            onFocus={() => aoFocar(ref)}
            onChangeText={(t) => {
              const limpo = limparTxt(t);
              setTxt(limpo);
              const n = lerNum(limpo);
              if (n != null) onChange(arred(n));
            }}
            onEndEditing={() => {
              const n = lerNum(txt);
              setTxt(fmtNum(n != null ? n : valor || 0));
            }}
          />
          <Text style={{ color: cor.suave, fontWeight: '700' }}>por minuto</Text>
        </View>
      </View>
    );
  }

  function Pacotes({ tabela, onTabela, aoFocar }) {
    const [min, setMin] = useState('');
    const [valor, setValor] = useState('');
    const [editando, setEditando] = useState(null);
    const refMin = useRef(null);
    const refValor = useRef(null);
    const lista = listarPacotes(tabela);
    const m = parseInt(min, 10);
    const v = lerNum(valor);
    const pronto = m > 0 && v > 0;

    const limpar = () => { setMin(''); setValor(''); setEditando(null); };
    const salvar = () => {
      const nova = { ...(tabela || {}) };
      if (editando != null) delete nova[editando];
      nova[m] = arred(v);
      onTabela(nova);
      limpar();
      Keyboard.dismiss();
    };
    const excluir = (x) =>
      Alert.alert('Excluir pacote', `Excluir o pacote de ${x} min?`, [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir', style: 'destructive',
          onPress: () => { const nova = { ...tabela }; delete nova[x]; onTabela(nova); limpar(); },
        },
      ]);

    const campo = [s.input, { color: '#000', fontSize: 18, fontWeight: '700' }];
    return (
      <View>
        <Text style={[s.rotulo, { marginTop: 22 }]}>Meus pacotes</Text>
        {lista.length === 0 && <Text style={{ color: cor.suave }}>Nenhum pacote ainda. Crie o primeiro abaixo.</Text>}
        {lista.map((x, i) => (
          <View key={x} style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: cor.linha, borderRadius: 12, padding: 12, marginTop: 8 }}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: cor.suave, fontSize: 12, fontWeight: '700' }}>Pacote {i + 1}</Text>
              <Text style={{ color: cor.tinta, fontSize: 18, fontWeight: '800' }}>
                {x} min · <Text style={{ color: cor.verde }}>{brl(tabela[x])}</Text>
              </Text>
            </View>
            <TouchableOpacity
              style={{ padding: 10 }}
              onPress={() => { setEditando(x); setMin(String(x)); setValor(fmtNum(tabela[x])); }}>
              <Text style={{ color: cor.azul, fontWeight: '800' }}>Editar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={{ padding: 10 }} onPress={() => excluir(x)}>
              <Text style={{ color: cor.vermelho, fontWeight: '800' }}>Excluir</Text>
            </TouchableOpacity>
          </View>
        ))}

        <Text style={[s.rotulo, { marginTop: 22 }]}>{editando != null ? 'Editar pacote' : 'Novo pacote'}</Text>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: cor.suave, fontWeight: '700' }}>Minutos</Text>
            <TextInput
              ref={refMin} style={campo} keyboardType="number-pad" placeholder="10" placeholderTextColor="#6b7280"
              value={min} onFocus={() => aoFocar(refMin)}
              onChangeText={(t) => setMin(t.replace(/[^0-9]/g, '').slice(0, 3))}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: cor.suave, fontWeight: '700' }}>Valor (R$)</Text>
            <TextInput
              ref={refValor} style={campo} keyboardType="decimal-pad" placeholder="15,00" placeholderTextColor="#6b7280"
              value={valor} onFocus={() => aoFocar(refValor)}
              onChangeText={(t) => setValor(limparTxt(t))}
            />
          </View>
        </View>
        <TouchableOpacity
          disabled={!pronto} onPress={salvar}
          style={{ backgroundColor: cor.verde, borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 12, opacity: pronto ? 1 : 0.4 }}>
          <Text style={{ color: '#fff', fontSize: 16, fontWeight: '800' }}>
            {editando != null ? 'Salvar pacote' : 'Adicionar pacote'}
          </Text>
        </TouchableOpacity>
        {editando != null && (
          <TouchableOpacity onPress={limpar} style={{ alignItems: 'center', padding: 12 }}>
            <Text style={{ color: cor.suave, fontWeight: '700' }}>Cancelar</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  function Bloco({ titulo, preco, onPreco, tabela, onTabela, aoFocar }) {
    return (
      <View style={s.card}>
        <Text style={{ fontSize: 18, fontWeight: '800', color: cor.tinta, marginBottom: 12 }}>{titulo}</Text>
        <Text style={s.rotulo}>Valor do minuto (tempo livre e excedente)</Text>
        <PrecoMinuto valor={preco} onChange={onPreco} aoFocar={aoFocar} />
        <Pacotes tabela={tabela} onTabela={onTabela} aoFocar={aoFocar} />
      </View>
    );
  }

  export default function ValorMinuto({ config, setConfig, tipo }) {
    const mudar = (campo) => (valor) => setConfig((c) => ({ ...c, [campo]: valor }));
    const rolagem = useRef(null);
    const posicao = useRef(0);
    const [teclado, setTeclado] = useState(0);

    useEffect(() => {
      const abre = Keyboard.addListener('keyboardDidShow', (ev) => setTeclado(ev.endCoordinates?.height || 0));
      const fecha = Keyboard.addListener('keyboardDidHide', () => setTeclado(0));
      return () => { abre.remove(); fecha.remove(); };
    }, []);

    const aoFocar = (ref) => {
      setTimeout(() => {
        if (!ref.current || !rolagem.current) return;
        ref.current.measureInWindow((x, y) => {
          const alvo = Dimensions.get('window').height * 0.22;
          rolagem.current?.scrollTo({ y: Math.max(0, posicao.current + y - alvo), animated: true });
        });
      }, 400);
    };

    return (
      <ScrollView
        ref={rolagem}
        onScroll={(ev) => { posicao.current = ev.nativeEvent.contentOffset.y; }}
        scrollEventThrottle={16}
        contentContainerStyle={{ padding: 14, paddingBottom: 60 + teclado }}
        keyboardShouldPersistTaps="handled">
        {tipo !== 'pula' && <Bloco
          titulo="Brinquedos"
          preco={config.precoMinuto}
          onPreco={mudar('precoMinuto')}
          tabela={config.precosBrinquedo}
          onTabela={mudar('precosBrinquedo')}
          aoFocar={aoFocar}
        />}
        {tipo === 'pula' && <Bloco
          titulo="Pula-pula"
          preco={config.precoPula}
          onPreco={mudar('precoPula')}
          tabela={config.precosPacote}
          onTabela={mudar('precosPacote')}
          aoFocar={aoFocar}
        />}
      </ScrollView>
    );
  }
