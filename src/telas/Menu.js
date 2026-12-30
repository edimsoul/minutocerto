import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, StyleSheet,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { cor, VERSAO } from '../tema';

const PERFIS = [
  ['veiculos', 'Brinquedos', 'go-kart'],
  ['pula', 'Pula-pula', 'human-handsup'],
  ['cobranca', 'Cobrança avulsa', 'cash-plus'],
];

export default function Menu({ modo, escolhido, onModo, onIr, onSair }) {
  const [etapa, setEtapa] = useState(escolhido ? 'opcoes' : 'tipo');
  const atual = PERFIS.find((p) => p[0] === modo) || PERFIS[0];

  const escolher = (k) => {
    onModo(k);
    setEtapa('opcoes');
  };

  const itens = [
    { k: 'mp', n: 'Mercado Pago', d: 'Pix e token', icone: 'qrcode', c: cor.azul },
    { k: 'alarme', n: 'Notificações', d: 'Sons e vibração', icone: 'bell-ring-outline', c: cor.ambar },
    { k: 'acesso', n: 'Usuário e senha', d: 'Seu acesso', icone: 'account-lock', c: cor.tinta },
    { k: 'backup', n: 'Backup', d: 'Salvar na nuvem', icone: 'cloud-upload-outline', c: cor.azul },
    { k: 'conectar', n: 'Conectar aparelho', d: 'Sincronizar por código', icone: 'cellphone-link', c: cor.verde },
    { k: 'feedback', n: 'Feedback', d: 'Avalie pelo WhatsApp', icone: 'message-star-outline', c: '#1FA855' },
    { k: 'assinatura', n: 'Assinatura', d: 'Seu plano', icone: 'card-account-details-outline', c: cor.verde },
    { k: 'privacidade', n: 'Privacidade e dados', d: 'Seus dados', icone: 'shield-lock-outline', c: cor.tinta },
  ];

  return (
    <View style={e.tela}>
      {etapa === 'tipo' ? (
        <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 4, paddingBottom: 30 }}>
          <Text style={e.secao}>Tipo de aluguel</Text>
          <Text style={e.dica}>O que você vai alugar?</Text>
          <View style={e.grade}>
            {PERFIS.map(([k, n, ic]) => {
              const on = escolhido && modo === k;
              return (
                <TouchableOpacity key={k} style={[e.perfil, on && e.perfilOn]} onPress={() => escolher(k)}>
                  <MaterialCommunityIcons name={ic} size={30} color={on ? cor.branco : cor.tinta} />
                  <Text style={[e.perfilTxt, on && { color: cor.branco }]}>{n}</Text>
                  {on && <Text style={e.perfilAtivo}>Ativo</Text>}
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={e.versao}>Versão {VERSAO}</Text>
        </ScrollView>
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 4, paddingBottom: 30 }}>
          <TouchableOpacity style={e.atual} onPress={() => setEtapa('tipo')}>
            <View style={e.atualIcone}>
              <MaterialCommunityIcons name={atual[2]} size={26} color={cor.branco} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={e.atualRotulo}>Tipo de aluguel</Text>
              <Text style={e.atualNome}>{atual[1]}</Text>
            </View>
            <Text style={e.atualTrocar}>Trocar</Text>
            <MaterialCommunityIcons name="chevron-right" size={22} color={cor.suave} />
          </TouchableOpacity>

          <Text style={[e.secao, { marginTop: 18 }]}>Opções</Text>
          <View style={e.grade}>
            {itens.map((it) => (
              <TouchableOpacity key={it.k} style={e.cartao} onPress={() => onIr(it.k)}>
                <View style={[e.cartaoIcone, { backgroundColor: it.c + '22' }]}>
                  <MaterialCommunityIcons name={it.icone} size={30} color={it.c} />
                </View>
                <Text style={e.cartaoTitulo}>{it.n}</Text>
                <Text style={e.cartaoDesc}>{it.d}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={[e.cartao, { borderColor: cor.vermelho }]} onPress={onSair}>
              <View style={[e.cartaoIcone, { backgroundColor: cor.vermelho + '22' }]}>
                <MaterialCommunityIcons name="logout" size={30} color={cor.vermelho} />
              </View>
              <Text style={[e.cartaoTitulo, { color: cor.vermelho }]}>Sair</Text>
              <Text style={e.cartaoDesc}>Bloquear o app</Text>
            </TouchableOpacity>
          </View>
          <Text style={e.versao}>Versão {VERSAO}</Text>
        </ScrollView>
      )}
    </View>
  );
}

const e = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cor.fundo },
  secao: { fontSize: 13, fontWeight: '700', color: cor.suave, marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 },
  dica: { fontSize: 18, fontWeight: '800', color: cor.tinta, marginBottom: 14 },
  grade: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  perfil: { width: '31.5%', backgroundColor: cor.branco, borderRadius: 16, borderWidth: 1, borderColor: cor.linha, paddingVertical: 18, paddingHorizontal: 4, alignItems: 'center' },
  perfilOn: { backgroundColor: cor.tinta, borderColor: cor.tinta },
  perfilTxt: { fontSize: 13, fontWeight: '800', color: cor.tinta, marginTop: 8, textAlign: 'center' },
  perfilAtivo: { fontSize: 12, fontWeight: '700', color: '#3DDC97', marginTop: 2 },
  voltar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 18, paddingVertical: 14, backgroundColor: cor.branco, borderRadius: 16, borderWidth: 1, borderColor: cor.linha },
  voltarTxt: { fontSize: 16, fontWeight: '800', color: cor.tinta, marginLeft: 8 },
  atual: { flexDirection: 'row', alignItems: 'center', backgroundColor: cor.branco, borderRadius: 16, borderWidth: 1, borderColor: cor.linha, padding: 12 },
  atualIcone: { width: 48, height: 48, borderRadius: 14, backgroundColor: cor.tinta, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  atualRotulo: { fontSize: 12, color: cor.suave, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  atualNome: { fontSize: 17, fontWeight: '800', color: cor.tinta, marginTop: 2 },
  atualTrocar: { fontSize: 14, fontWeight: '800', color: cor.azul, marginRight: 2 },
  cartao: { width: '48%', backgroundColor: cor.branco, borderRadius: 16, borderWidth: 1, borderColor: cor.linha, padding: 14, marginBottom: 12, minHeight: 128 },
  cartaoIcone: { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  cartaoTitulo: { fontSize: 16, fontWeight: '800', color: cor.tinta },
  cartaoDesc: { fontSize: 12, color: cor.suave, marginTop: 2 },
  versao: { textAlign: 'center', fontSize: 12, color: cor.suave, paddingVertical: 10, marginBottom: 5 },
});