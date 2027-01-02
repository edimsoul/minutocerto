import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { s } from '../estilos';
import { cor } from '../tema';

function Card({ icone, nome, tom, onPress }) {
  return (
    <TouchableOpacity style={[e.card, { borderColor: tom }]} onPress={onPress} accessibilityRole="button">
      <MaterialCommunityIcons name={icone} size={34} color={tom} />
      <Text style={e.nome}>{nome}</Text>
    </TouchableOpacity>
  );
}

// onOutra(motivo)
export default function FormasPagamento({ onDinheiro, onPix, onOutra }) {
  const [aberta, setAberta] = useState(false);
  const [texto, setTexto] = useState('');
  const motivo = texto.trim();
  const voltar = () => { setAberta(false); setTexto(''); };

  if (!aberta) {
    return (
      <View style={e.linha}>
        <Card icone="cash" nome="Dinheiro" tom={cor.verde} onPress={onDinheiro} />
        <Card icone="qrcode" nome="Pix" tom={cor.azul} onPress={onPix} />
        <Card icone="dots-horizontal-circle-outline" nome="Outra" tom={cor.ambar} onPress={() => setAberta(true)} />
      </View>
    );
  }

  return (
    <View style={{ marginTop: 14 }}>
      <TextInput
        style={[s.input, { color: '#000' }]}
        placeholder="Obs: escreva o motivo"
        placeholderTextColor="#6b7280"
        value={texto}
        onChangeText={setTexto}
      />
      <TouchableOpacity
        style={[e.encerrar, !motivo && { opacity: 0.4 }]}
        onPress={() => onOutra(motivo)}
        disabled={!motivo}
        accessibilityRole="button"
      >
        <Text style={e.encerrarTxt}>Encerrar</Text>
      </TouchableOpacity>
      <TouchableOpacity style={e.voltar} onPress={voltar} accessibilityRole="button">
        <Text style={e.voltarTxt}>Cancelar ação</Text>
      </TouchableOpacity>
    </View>
  );
}

const e = StyleSheet.create({
  linha: { flexDirection: 'row', gap: 10, marginTop: 14, marginBottom: 6 },
  card: { flex: 1, minHeight: 96, borderWidth: 2, borderRadius: 16, backgroundColor: cor.branco, alignItems: 'center', justifyContent: 'center', gap: 6 },
  nome: { fontSize: 15, fontWeight: '800', color: cor.tinta },
  encerrar: { minHeight: 52, borderRadius: 12, backgroundColor: '#000000', alignItems: 'center', justifyContent: 'center', marginTop: 10 },
  encerrarTxt: { fontSize: 17, fontWeight: '900', color: '#ffffff' },
  voltar: { minHeight: 48, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  voltarTxt: { fontSize: 15, fontWeight: '700', color: cor.azul },
});
