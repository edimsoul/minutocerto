import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { cor } from '../tema';
import { brl } from '../util';
import { valorPacote } from '../valores';

// minutos dos pacotes que o usuário criou, do menor para o maior
export const listarPacotes = (tabela) =>
  Object.keys(tabela || {}).filter((m) => tabela[m] > 0).map(Number).sort((a, b) => a - b);

function Cartao({ titulo, detalhe, ativo, largo, onPress }) {
  return (
    <TouchableOpacity
      style={[e.cartao, largo && e.largo, ativo && e.ativo]} onPress={onPress} activeOpacity={0.8}
      accessibilityRole="radio" accessibilityState={{ selected: ativo }}>
      {ativo && <MaterialCommunityIcons name="check-circle" size={20} color={cor.azul} style={e.marca} />}
      <Text style={e.titulo}>{titulo}</Text>
      <Text style={e.detalhe}>{detalhe}</Text>
    </TouchableOpacity>
  );
}

// comLivre mostra a opção de tempo livre (valor null); somando mostra "+ 10 min" sem preço
export default function SeletorPacotes({ tabela, preco, valor, onChange, comLivre, somando }) {
  const pacotes = listarPacotes(tabela);
  return (
    <View style={e.grade}>
      {pacotes.map((m) => (
        <Cartao
          key={m} ativo={valor === m} onPress={() => onChange(m)}
          titulo={`${somando ? '+ ' : ''}${m} min`}
          detalhe={somando ? 'somar ao tempo' : brl(valorPacote(m, preco, tabela))}
        />
      ))}
      {pacotes.length === 0 && (
        <Text style={e.vazio}>Nenhum pacote criado. Toque em Valores na barra inferior para criar.</Text>
      )}
      {comLivre && (
        <Cartao largo ativo={valor === null} onPress={() => onChange(null)}
          titulo="Tempo livre" detalhe={`${brl(preco)} por minuto`} />
      )}
    </View>
  );
}

const e = StyleSheet.create({
  grade: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10, marginBottom: 12 },
  cartao: { width: '48%', minHeight: 84, borderRadius: 14, borderWidth: 2, borderColor: cor.linha, backgroundColor: cor.branco, alignItems: 'center', justifyContent: 'center', padding: 10 },
  largo: { width: '100%' },
  ativo: { borderColor: cor.azul, backgroundColor: '#EAF3FC' },
  marca: { position: 'absolute', top: 6, right: 6 },
  titulo: { fontSize: 22, fontWeight: '800', color: cor.tinta },
  detalhe: { fontSize: 17, fontWeight: '800', color: cor.verde, marginTop: 2 },
  vazio: { width: '100%', textAlign: 'center', color: cor.suave, fontWeight: '600', paddingVertical: 8 },
});
