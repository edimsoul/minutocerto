import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { s } from '../estilos';
import { cor } from '../tema';

function Card({ icone, nome, tom, ativo, onPress }) {
  return (
    <TouchableOpacity style={[e.card, { borderColor: tom }, ativo && { backgroundColor: cor.fundo }]} onPress={onPress} accessibilityRole="button">
      <MaterialCommunityIcons name={icone} size={34} color={tom} />
      <Text style={e.nome}>{nome}</Text>
    </TouchableOpacity>
  );
}

function Opcao({ icone, nome, onPress }) {
  return (
    <TouchableOpacity style={e.opcao} onPress={onPress} accessibilityRole="button">
      <MaterialCommunityIcons name={icone} size={22} color={cor.tinta} />
      <Text style={e.opcaoTxt}>{nome}</Text>
    </TouchableOpacity>
  );
}

// onOutra(metodo, extra). Sem onDepois ou semIsencao, a opção não aparece.
export default function FormasPagamento({ onDinheiro, onPix, onOutra, onDepois, semIsencao }) {
  const [aberta, setAberta] = useState(false);
  const [texto, setTexto] = useState('');
  const semCobrar = (motivo) =>
    Alert.alert('Encerrar sem cobrar?', motivo, [
      { text: 'Voltar', style: 'cancel' },
      { text: 'Confirmar', onPress: () => onOutra('Sem cobrança', { motivo }) },
    ]);

  return (
    <View>
      <View style={e.linha}>
        <Card icone="cash" nome="Dinheiro" tom={cor.verde} onPress={onDinheiro} />
        <Card icone="qrcode" nome="Pix" tom={cor.azul} onPress={onPix} />
        <Card icone="dots-horizontal-circle-outline" nome="Outra" tom={cor.ambar} ativo={aberta} onPress={() => setAberta((v) => !v)} />
      </View>
      {aberta && (
        <View>
          <Opcao icone="credit-card-outline" nome="Maquininha" onPress={() => onOutra('Maquininha')} />
          {!!onDepois && <Opcao icone="clock-outline" nome="Pagar depois" onPress={onDepois} />}
          {!semIsencao && <Opcao icone="gift-outline" nome="Cortesia (sem cobrar)" onPress={() => semCobrar('Cortesia')} />}
          {!semIsencao && <Opcao icone="close-circle-outline" nome="Desistência (sem cobrar)" onPress={() => semCobrar('Desistência')} />}
          <TextInput style={[s.input, { marginTop: 8, color: '#000' }]} placeholder="Outro. Ex.: Fiado" placeholderTextColor="#6b7280" value={texto} onChangeText={setTexto} />
          {!!texto.trim() && <Opcao icone="check" nome={`Registrar como "${texto.trim()}"`} onPress={() => onOutra(texto.trim())} />}
        </View>
      )}
    </View>
  );
}

const e = StyleSheet.create({
  linha: { flexDirection: 'row', gap: 10, marginTop: 14, marginBottom: 6 },
  card: { flex: 1, minHeight: 96, borderWidth: 2, borderRadius: 16, backgroundColor: cor.branco, alignItems: 'center', justifyContent: 'center', gap: 6 },
  nome: { fontSize: 15, fontWeight: '800', color: cor.tinta },
  opcao: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 50, borderWidth: 1, borderColor: cor.linha, borderRadius: 12, paddingHorizontal: 14, marginTop: 8 },
  opcaoTxt: { fontSize: 15, fontWeight: '700', color: cor.tinta, flex: 1 },
});
