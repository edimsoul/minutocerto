import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Keyboard, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { cor } from '../tema';

const CENTRO = {
  veiculos: ['Ler QR', 'qrcode-scan'],
  pula: ['Nova pessoa', 'account-plus-outline'],
  cobranca: ['Nova cobrança', 'cash-plus'],
};

function Aba({ nome, icone, ativa, onPress }) {
  return (
    <TouchableOpacity style={e.aba} onPress={onPress} accessibilityRole="tab" accessibilityState={{ selected: ativa }}>
      <View style={[e.pilula, ativa && e.pilulaAtiva]}>
        <MaterialCommunityIcons name={icone} size={24} color={ativa ? cor.branco : cor.suave} />
      </View>
      <Text style={[e.nome, ativa && { color: cor.tinta }]} numberOfLines={1}>{nome}</Text>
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
    <View style={e.barra}>
      <Aba nome="Início" icone="home-outline" ativa={tela === 'inicio'} onPress={() => onIr('inicio')} />
      <Aba nome="Relatório" icone="chart-box-outline" ativa={tela === 'relatorio'} onPress={() => onIr('relatorio')} />
      <TouchableOpacity style={e.aba} onPress={onCentro} accessibilityRole="button" accessibilityLabel={nomeCentro}>
        <View style={e.centro}>
          <MaterialCommunityIcons name={iconeCentro} size={30} color={cor.branco} />
        </View>
        <Text style={[e.nome, { color: cor.tinta }]} numberOfLines={1}>{nomeCentro}</Text>
      </TouchableOpacity>
      <Aba nome={quarta.nome} icone={quarta.icone} ativa={tela === quarta.k} onPress={() => onIr(quarta.k)} />
      <Aba nome="Ajustes" icone="cog-outline" ativa={!['inicio', 'relatorio', quarta.k].includes(tela)} onPress={onMais} />
    </View>
  );
}

const e = StyleSheet.create({
  barra: { flexDirection: 'row', alignItems: 'flex-end', backgroundColor: cor.branco, borderTopWidth: 1, borderColor: cor.linha, paddingTop: 8, paddingBottom: 10, paddingHorizontal: 4 },
  aba: { flex: 1, alignItems: 'center' },
  pilula: { width: 56, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  pilulaAtiva: { backgroundColor: cor.tinta },
  centro: { width: 64, height: 64, marginTop: -32, borderRadius: 32, borderWidth: 4, borderColor: cor.branco, backgroundColor: cor.verde, alignItems: 'center', justifyContent: 'center' },
  nome: { fontSize: 11, fontWeight: '700', color: cor.suave, marginTop: 4 },
});
