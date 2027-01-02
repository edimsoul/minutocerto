// E-mail já usado em outro celular: parear, transferir ou usar outro e-mail.
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import ConectarAparelho from './ConectarAparelho';
import { pedirCodigo, confirmarCodigo, mascarar } from '../recuperacao';
import { transferirConta } from '../conta';
import { s } from '../estilos';
import { cor } from '../tema';

export default function PrecisaParear({ email, aoParear, aoTransferir, aoTrocarEmail }) {
  const [passo, setPasso] = useState('parear');
  const [codigo, setCodigo] = useState('');
  const [msg, setMsg] = useState('');
  const [carreg, setCarreg] = useState(false);

  const enviar = async () => {
    setCarreg(true); setMsg('');
    const r = await pedirCodigo(email, 'cadastro');
    setCarreg(false);
    if (!r.ok) return setMsg(r.erro);
    setPasso('codigo');
    setMsg(`Enviamos um código para ${mascarar(email)}.`);
  };

  const transferir = async () => {
    setCarreg(true); setMsg('');
    let r = await confirmarCodigo(email, codigo.trim());
    if (r.ok) r = await transferirConta(r.token);
    setCarreg(false);
    if (!r.ok) return setMsg(r.erro);
    aoTransferir();
  };

  return (
    <View style={{ flex: 1 }}>
      <Text style={[s.link, { paddingHorizontal: 20 }]}>Este e-mail já está em uso em outro celular.</Text>
      <View style={{ flex: 1 }}>
        {passo === 'parear' ? <ConectarAparelho somenteEntrar aoEntrar={aoParear} /> : (
          <View style={{ padding: 20 }}>
            <Text>Transferir desconecta o celular antigo. Só é possível uma vez a cada 30 dias.</Text>
            <TextInput
              style={[s.input, { marginTop: 12 }]}
              placeholder="Código do e-mail"
              keyboardType="number-pad"
              maxLength={8}
              value={codigo}
              onChangeText={setCodigo}
            />
            <TouchableOpacity style={[s.botaoGrande, { backgroundColor: cor.verde }]} onPress={transferir} disabled={carreg}>
              <Text style={s.botaoGrandeTxt}>Transferir para este celular</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => { setPasso('parear'); setMsg(''); }}>
              <Text style={s.link}>Voltar ao pareamento</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
      {!!msg && <Text style={{ color: cor.azul, textAlign: 'center', padding: 8 }}>{msg}</Text>}
      {carreg && <ActivityIndicator />}
      {passo === 'parear' && (
        <TouchableOpacity onPress={enviar} disabled={carreg}>
          <Text style={s.link}>Perdi ou reinstalei o principal: transferir</Text>
        </TouchableOpacity>
      )}
      <TouchableOpacity onPress={aoTrocarEmail} style={{ paddingBottom: 12 }}>
        <Text style={s.link}>Criar conta com outro e-mail</Text>
      </TouchableOpacity>
    </View>
  );
}
