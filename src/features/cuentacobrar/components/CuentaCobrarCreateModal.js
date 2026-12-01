import React, { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Modal, ScrollView, TextInput } from 'react-native';
import { useThemeStyles } from '../../../utils/theme';
import { firstError, inList, isBlank, isDate, isInteger, isNonNegative } from '../../../utils/validation';

export default function CuentaCobrarCreateModal({ visible, onClose, onSubmit }) {
  const { colors, styles } = useThemeStyles(createStyles);
  const [form, setForm] = useState({
    id_pedido: '',
    id_cliente: '',
    monto_total: '',
    saldo_pendiente: '',
    fecha_emision: '',
    fecha_vencimiento: '',
    estado_cuenta: 'Por Cobrar',
  });

  const handleChange = (key, value) => {
    setForm({ ...form, [key]: value });
  };

  const handleSave = () => {
    const error = firstError([
      [!isInteger(form.id_pedido), 'El ID del pedido debe ser un número entero.'],
      [!isInteger(form.id_cliente), 'El ID del cliente debe ser un número entero.'],
      [isBlank(form.monto_total), 'El monto total es obligatorio (*).'],
      [!isBlank(form.monto_total) && !isNonNegative(form.monto_total), 'El monto total debe ser un número mayor o igual a cero.'],
      [!isBlank(form.saldo_pendiente) && !isNonNegative(form.saldo_pendiente), 'El saldo pendiente debe ser un número mayor o igual a cero.'],
      [!isBlank(form.fecha_emision) && !isDate(form.fecha_emision), 'La fecha de emisión no tiene un formato válido.'],
      [!isBlank(form.fecha_vencimiento) && !isDate(form.fecha_vencimiento), 'La fecha de vencimiento no tiene un formato válido.'],
      [!isBlank(form.fecha_emision) && !isBlank(form.fecha_vencimiento) && form.fecha_vencimiento < form.fecha_emision, 'La fecha de vencimiento no puede ser anterior a la de emisión.'],
      [!inList(form.estado_cuenta, ['Por Cobrar', 'Cobrado', 'Pendiente', 'Anulado']), 'Selecciona un estado de cuenta válido.'],
    ]);
    if (error) { alert(error); return; }
    onSubmit(form);
    onClose();
  };

  return (
    <Modal visible={visible} transparent={true} animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Registrar Nueva Cuenta por Cobrar</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.closeButton}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.modalBody}>
            <View style={styles.rowInputs}>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.label}>ID Pedido *</Text>
                <TextInput style={styles.input} placeholder="Ej. 1" placeholderTextColor={colors.muted} value={form.id_pedido} onChangeText={(v) => handleChange('id_pedido', v)} keyboardType="numeric" />
              </View>
              <View style={[styles.inputGroup, { flex: 2 }]}>
                <Text style={styles.label}>ID Cliente *</Text>
                <TextInput style={styles.input} placeholder="Ej. 30444555" placeholderTextColor={colors.muted} value={form.id_cliente} onChangeText={(v) => handleChange('id_cliente', v)} keyboardType="numeric" />
              </View>
            </View>

            <View style={styles.rowInputs}>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.label}>Monto Total ($) *</Text>
                <TextInput style={styles.input} placeholder="Ej. 500" placeholderTextColor={colors.muted} value={form.monto_total} onChangeText={(v) => handleChange('monto_total', v)} keyboardType="numeric" />
              </View>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.label}>Saldo Pendiente ($)</Text>
                <TextInput style={styles.input} placeholder="Ej. 500" placeholderTextColor={colors.muted} value={form.saldo_pendiente} onChangeText={(v) => handleChange('saldo_pendiente', v)} keyboardType="numeric" />
              </View>
            </View>

            <View style={styles.rowInputs}>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.label}>F. Emisión</Text>
                <TextInput style={styles.input} placeholder="AAAA-MM-DD" placeholderTextColor={colors.muted} value={form.fecha_emision} onChangeText={(v) => handleChange('fecha_emision', v)} />
              </View>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.label}>F. Vencimiento</Text>
                <TextInput style={styles.input} placeholder="AAAA-MM-DD" placeholderTextColor={colors.muted} value={form.fecha_vencimiento} onChangeText={(v) => handleChange('fecha_vencimiento', v)} />
              </View>
            </View>
          </ScrollView>

          <View style={styles.modalFooter}>
            <TouchableOpacity style={styles.btnCancel} onPress={onClose}>
              <Text style={styles.btnCancelText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.btnSubmit} onPress={handleSave}>
              <Text style={styles.btnSubmitText}>Guardar Cuenta</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const createStyles = (colors) => StyleSheet.create({
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.7)', justifyContent: 'center', alignItems: 'center', padding: 16 },
  modalContent: { backgroundColor: colors.card, width: '100%', maxWidth: 500, borderRadius: 12, borderWidth: 1, borderColor: colors.border, overflow: 'hidden', padding: 20, maxHeight: '90%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: colors.border, paddingBottom: 12, marginBottom: 12 },
  modalTitle: { flex: 1, minWidth: 0, marginRight: 12, fontSize: 16, fontWeight: 'bold', color: colors.text },
  closeButton: { fontSize: 18, color: colors.muted, fontWeight: 'bold' },
  modalBody: { gap: 12 },
  rowInputs: { flexDirection: 'row', gap: 10 },
  inputGroup: { gap: 4 },
  label: { fontSize: 12, color: colors.muted, fontWeight: '600' },
  input: { backgroundColor: colors.input, borderWidth: 1, borderColor: colors.border, borderRadius: 6, paddingHorizontal: 12, paddingVertical: 10, color: colors.text, fontSize: 14 },
  modalFooter: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 10, marginTop: 16, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 12 },
  btnCancel: { backgroundColor: colors.surface, paddingVertical: 10, paddingHorizontal: 16, borderRadius: 6 },
  btnCancelText: { color: colors.text, fontWeight: 'bold', fontSize: 13 },
  btnSubmit: { backgroundColor: colors.red, paddingVertical: 10, paddingHorizontal: 16, borderRadius: 6 },
  btnSubmitText: { color: '#ffffff', fontWeight: 'bold', fontSize: 13 },
});