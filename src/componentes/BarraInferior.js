import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Keyboard, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { cor } from '../tema';

const CENTRO = {
  veiculos: ['Ler QR', 'qrcode-scan'],
  pula: ['Nova pessoa', 'account-plus-outline'],
  cobranca: ['Nova cobrança', 'cash-plus'],
};

// pingo na cor do fundo, descendo em volta do ícone da tela aberta
function Pingo() {
  return (
    <View style={e.pingoArea} pointerEvents="none">
      <View style={e.ombro}><View style={[e.curva, { borderTopRightRadius: 13 }]} /></View>
      <View style={e.pingo} />
      <View style={e.ombro}><View style={[e.curva, { borderTopLeftRadius: 13 }]} /></View>
    </View>
  );
}

function Aba({ nome, icone, ativa, onPress }) {
  return (
    <TouchableOpacity style={e.aba} onPress={onPress} accessibilityRole="tab" accessibilityState={{ selected: ativa }}>
      {ativa && <Pingo />}
      <View style={{ marginTop: ativa ? 20 : 29 }}>
        <MaterialCommunityIcons name={icone} size={ativa ? 28 : 24} color={ativa ? cor.tinta : cor.suave} />
      </View>
      <Text style={[e.nome, ativa && e.nomeAtivo]} numberOfLines={1} adjustsFontSizeToFit>{nome}</Text>
    </TouchableOpacity>
  );
}

export default function BarraInferior({ tela, modo, onIr, onCentro, onMais }) {
  const [teclado, setTeclado] = useState(false);

  useEffect(() => {
    const abriu = Keyboard.addListener('keyboardDidShow', () => setTeclado(true));
    const fechou = Keyboard.addListener('keyboardDidHide', () => setTeclado(false));
    return () => { abriu.remove(); fechou.remove(); };
  }, []);

  if (teclado) return null;

  const [nomeCentro, iconeCentro] = CENTRO[modo] || CENTRO.veiculos;
  const quarta = {
    veiculos: { k: 'cadastro', nome: 'Valores', icone: 'currency-brl' },
    pula: { k: 'valor', nome: 'Valores', icone: 'currency-brl' },
    cobranca: { k: 'mp', nome: 'Pix', icone: 'qrcode' },
  }[modo] || { k: 'cadastro', nome: 'Valores', icone: 'currency-brl' };

  return (
    <View style={e.area}>
      <View style={e.barra}>
        <Aba nome="Início" icone="home-outline" ativa={tela === 'inicio'} onPress={() => onIr('inicio')} />
        <Aba nome="Relatório" icone="chart-box-outline" ativa={tela === 'relatorio'} onPress={() => onIr('relatorio')} />
        <TouchableOpacity style={e.aba} onPress={onCentro} accessibilityRole="button" accessibilityLabel={nomeCentro}>
          <View style={e.centro}>
            <MaterialCommunityIcons name={iconeCentro} size={24} color={cor.branco} />
          </View>
          <Text style={[e.nome, { color: cor.tinta }]} numberOfLines={1} adjustsFontSizeToFit>{nomeCentro}</Text>
        </TouchableOpacity>
        <Aba nome={quarta.nome} icone={quarta.icone} ativa={tela === quarta.k} onPress={() => onIr(quarta.k)} />
        <Aba nome="Ajustes" icone="cog-outline" ativa={!['inicio', 'relatorio', quarta.k].includes(tela)} onPress={onMais} />
      </View>
    </View>
  );
}

const e = StyleSheet.create({
  area: { backgroundColor: cor.fundo, paddingHorizontal: 8, paddingTop: 4, paddingBottom: 8 },
  barra: { flexDirection: 'row', height: 90, backgroundColor: cor.branco, borderRadius: 22, paddingHorizontal: 20 },
  aba: { flex: 1, alignItems: 'center' },
  pingoArea: { position: 'absolute', top: 0, left: -20, right: -20, flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-start' },
  pingo: { width: 58, height: 60, backgroundColor: cor.fundo, borderBottomLeftRadius: 29, borderBottomRightRadius: 29 },
  ombro: { width: 13, height: 16, backgroundColor: cor.fundo },
  curva: { flex: 1, backgroundColor: cor.branco },
  centro: { width: 46, height: 46, marginTop: 13, borderRadius: 23, backgroundColor: cor.verde, alignItems: 'center', justifyContent: 'center' },
  nome: { position: 'absolute', top: 68, left: -4, right: -4, textAlign: 'center', fontSize: 11, fontWeight: '700', color: cor.suave },
  nomeAtivo: { fontSize: 12, fontWeight: '900', color: cor.tinta },
});