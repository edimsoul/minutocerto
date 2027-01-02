import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { s } from '../estilos';
import { cor } from '../tema';
import { brl, decorrido, fmtTempo } from '../util';
import { valorPacote, valorACobrar, descontarPago, TOLERANCIA_MIN } from '../valores';

function Cartao({ titulo, valor, tom, sugerido, onPress }) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      accessibilityRole="button"
      style={{
        backgroundColor: sugerido ? tom : '#ffffff',
        borderRadius: 16,
        borderWidth: 2,
        borderColor: tom,
        paddingHorizontal: 16,
        marginTop: 12,
        flexDirection: 'row',
        alignItems: 'center',
        minHeight: 68,
      }}>
      <Text style={{ flex: 1, fontSize: 17, fontWeight: '900', color: sugerido ? '#ffffff' : cor.tinta }}>{titulo}</Text>
      <Text style={{ fontSize: 22, fontWeight: '900', color: sugerido ? '#ffffff' : tom }}>{brl(valor)}</Text>
    </TouchableOpacity>
  );
}

export default function EscolhaCobranca({ v, limite, rotulo, agora, preco, tabela, onEscolher, onCancelar }) {
  const ms = decorrido(v, agora);
  const limMs = limite * 60000;
  const tolMs = TOLERANCIA_MIN * 60000;
  const fase = ms < limMs ? 'antes' : ms <= limMs + tolMs ? 'tolerancia' : 'extra';
  const jaPago = Number(v.pago) || 0;

  // Todos os valores abaixo já descontam o que foi pago antecipado.
  const vIntegral = descontarPago(valorPacote(limite, preco, tabela), v);
  const vCorrido = valorACobrar(v, agora, preco, 'corrido', tabela);
  const vExtra = valorACobrar(v, agora, preco, undefined, tabela);

  return (
    <View>
      <Text style={[s.modalTitulo, { marginBottom: 2 }]}>Como cobrar?</Text>
      <Text style={[s.sub2, { marginBottom: 12 }]}>{rotulo}</Text>

      {jaPago > 0 && (
        <View
          style={{
            backgroundColor: cor.verde + '18',
            borderRadius: 12,
            padding: 10,
            marginBottom: 10,
            borderWidth: 1,
            borderColor: cor.verde + '55',
          }}>
          <Text style={{ color: cor.verde, fontWeight: '800', fontSize: 14 }}>
            ✔ Já pago antecipado: {brl(jaPago)}
          </Text>
          <Text style={{ color: cor.suave, fontSize: 12, marginTop: 2 }}>
            Os valores abaixo já estão descontados.
          </Text>
        </View>
      )}

      <Text style={{ textAlign: 'center', fontSize: 18, fontWeight: '800', color: cor.tinta }}>
        Tempo de uso: {fmtTempo(ms)}
      </Text>

      {fase === 'antes' && (
        <>
          <Cartao
            titulo="Tempo usado"
            valor={vCorrido}
            tom={cor.verde}
            sugerido
            onPress={() => onEscolher('corrido')}
          />
          <Cartao
            titulo={`Pacote de ${limite} min`}
            valor={vIntegral}
            tom={cor.azul}
            onPress={() => onEscolher('integral')}
          />
        </>
      )}

      {fase === 'tolerancia' && (
        <>
          <Cartao
            titulo={`Pacote de ${limite} min`}
            valor={vIntegral}
            tom={cor.azul}
            sugerido
            onPress={() => onEscolher('integral')}
          />
          <Cartao
            titulo="Tempo usado"
            valor={vCorrido}
            tom={cor.verde}
            onPress={() => onEscolher('corrido')}
          />
        </>
      )}

      {fase === 'extra' && (
        <>
          <Cartao
            titulo="Pacote + extra"
            valor={vExtra}
            tom={cor.vermelho}
            sugerido
            onPress={() => onEscolher(undefined)}
          />
          <Cartao
            titulo="Só o pacote"
            valor={vIntegral}
            tom={cor.azul}
            onPress={() => onEscolher('integral')}
          />
          <Cartao
            titulo="Tempo usado"
            valor={vCorrido}
            tom={cor.verde}
            onPress={() => onEscolher('corrido')}
          />
        </>
      )}

      <TouchableOpacity onPress={onCancelar}>
        <Text style={s.link}>Cancelar</Text>
      </TouchableOpacity>
    </View>
  );
}