import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Modal, ScrollView, TextInput } from 'react-native';
import { useThemeStyles } from '../../../utils/theme';
import { firstError, inList, isBlank, isInteger, isNonNegative } from '../../../utils/validation';

export default function CuentaCobrarEditModal({ visible, cuenta, onClose, onSubmit }) {
  const { colors, styles } = useThemeStyles(createStyles);
  const [form, setForm] = useState({
    id_cuenta_x_cobrar: '',
    saldo_pendiente: '',
    estado_cuenta: '',
  });

  useEffect(() => {
    if (cuenta) {
      setForm({
        id_cuenta_x_cobrar: cuenta.id_cuenta_x_cobrar || '',
        saldo_pendiente: String(cuenta.saldo_pendiente || ''),
        estado_cuenta: cuenta.estado_cuenta || '',
      });
    }
  }, [cuenta]);

  const handleChange = (key, value) => {
    setForm({ ...form, [key]: value });
  };

  const handleUpdate = () => {
    const error = firstError([
      [!isInteger(form.id_cuenta_x_cobrar), 'La cuenta seleccionada no es válida.'],
      [isBlank(form.saldo_pendiente), 'El saldo pendiente es obligatorio (*).'],
      [!isBlank(form.saldo_pendiente) && !isNonNegative(form.saldo_pendiente), 'El saldo pendiente debe ser un número mayor o igual a cero.'],
      [!inList(form.estado_cuenta, ['Por Cobrar', 'Cobrado', 'Pendiente', 'Anulado']), 'Selecciona un estado de cuenta válido.'],
    ]);
    if (error) { alert(error); return; }
    onSubmit(form);
    onClose();
  };

  if (!cuenta) return null;

  return (
    <Modal visible={visible} transparent={true} animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Editar Cuenta #{cuenta.id_cuenta_x_cobrar}</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.closeButton}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.modalBody}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Saldo Pendiente ($)</Text>
              <TextInput style={styles.input} placeholderTextColor={colors.muted} value={form.saldo_pendiente} onChangeText={(v) => handleChange('saldo_pendiente', v)} keyboardType="numeric" />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Estado de la Cuenta (Pagado / Pendiente)</Text>
              <TextInput style={styles.input} placeholderTextColor={colors.muted} value={form.estado_cuenta} onChangeText={(v) => handleChange('estado_cuenta', v)} />
            </View>
          </ScrollView>

          <View style={styles.modalFooter}>
            <TouchableOpacity style={styles.btnCancel} onPress={onClose}>
              <Text style={styles.btnCancelText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.btnSubmit} onPress={handleUpdate}>
              <Text style={styles.btnSubmitText}>Actualizar Cuenta</Text>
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
  inputGroup: { gap: 4 },
  label: { fontSize: 12, color: colors.muted, fontWeight: '600' },
  input: { backgroundColor: colors.input, borderWidth: 1, borderColor: colors.border, borderRadius: 6, paddingHorizontal: 12, paddingVertical: 10, color: colors.text, fontSize: 14 },
  modalFooter: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 10, marginTop: 16, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 12 },
  btnCancel: { backgroundColor: colors.surface, paddingVertical: 10, paddingHorizontal: 16, borderRadius: 6 },
  btnCancelText: { color: colors.text, fontWeight: 'bold', fontSize: 13 },
  btnSubmit: { backgroundColor: colors.red, paddingVertical: 10, paddingHorizontal: 16, borderRadius: 6 },
  btnSubmitText: { color: '#ffffff', fontWeight: 'bold', fontSize: 13 },
});