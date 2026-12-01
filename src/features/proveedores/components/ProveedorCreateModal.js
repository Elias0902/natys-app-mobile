import React, { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Modal, ScrollView, TextInput } from 'react-native';
import { useThemeStyles } from '../../../utils/theme';
import { digitsOnly, firstError, isBlank, isEmail, isPhone, isRif, inList, lengthBetween } from '../../../utils/validation';

export default function ProveedorCreateModal({ visible, onClose, onSubmit }) {
  const { colors, styles } = useThemeStyles(createStyles);
  const [form, setForm] = useState({
    id_proveedor: '',
    tipo_id: 'J',
    nombre_proveedor: '',
    tlf_proveedor: '',
    email_proveedor: '',
    direccion_proveedor: '',
  });

  const handleChange = (key, value) => {
    setForm({ ...form, [key]: value });
  };

  const handleSave = () => {
    const error = firstError([
      [isBlank(form.id_proveedor), 'El RIF del proveedor es obligatorio (*).'],
      [!isBlank(form.id_proveedor) && !isRif(digitsOnly(form.id_proveedor)), 'El RIF solo debe tener números.'],
      [!inList(String(form.tipo_id ?? '').trim().charAt(0), ['V', 'E', 'J', 'G', 'C']), 'Selecciona un tipo de RIF válido.'],
      [isBlank(form.nombre_proveedor), 'El nombre del proveedor es obligatorio (*).'],
      [!isBlank(form.nombre_proveedor) && !lengthBetween(form.nombre_proveedor, 2, 100), 'El nombre debe tener entre 2 y 100 caracteres.'],
      [isBlank(form.tlf_proveedor), 'El teléfono es obligatorio (*).'],
      [!isBlank(form.tlf_proveedor) && !isPhone(form.tlf_proveedor), 'Ingresa un teléfono válido de 11 dígitos (ej: 04163213495).'],
      [!isBlank(form.email_proveedor) && !isEmail(form.email_proveedor), 'Ingresa un correo electrónico válido.'],
      [!isBlank(form.direccion_proveedor) && !lengthBetween(form.direccion_proveedor, 5, 200), 'La dirección debe tener entre 5 y 200 caracteres.'],
    ]);
    if (error) { alert(error); return; }
    onSubmit({
      ...form,
      id_proveedor: digitsOnly(form.id_proveedor),
      tlf_proveedor: digitsOnly(form.tlf_proveedor),
      tipo_id: String(form.tipo_id ?? '').trim().charAt(0),
    });
    onClose();
  };

  return (
    <Modal visible={visible} transparent={true} animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Registrar Nuevo Proveedor</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.closeButton}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.modalBody}>
            <View style={styles.rowInputs}>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.label}>Tipo RIF</Text>
                <TextInput style={styles.input} value={form.tipo_id} onChangeText={(v) => handleChange('tipo_id', v)} />
              </View>
              <View style={[styles.inputGroup, { flex: 3 }]}>
                <Text style={styles.label}>RIF / ID *</Text>
                <TextInput style={styles.input} placeholder="Ej. 31039811" placeholderTextColor={colors.muted} value={form.id_proveedor} onChangeText={(v) => handleChange('id_proveedor', v)} keyboardType="numeric" />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Nombre del Proveedor *</Text>
              <TextInput style={styles.input} placeholder="Razón social o nombre" placeholderTextColor={colors.muted} value={form.nombre_proveedor} onChangeText={(v) => handleChange('nombre_proveedor', v)} />
            </View>

            <View style={styles.rowInputs}>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.label}>Teléfono *</Text>
                <TextInput style={styles.input} placeholder="02510000000" placeholderTextColor={colors.muted} value={form.tlf_proveedor} onChangeText={(v) => handleChange('tlf_proveedor', v)} keyboardType="phone-pad" />
              </View>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.label}>Correo Electrónico</Text>
                <TextInput style={styles.input} placeholder="correo@gmail.com" placeholderTextColor={colors.muted} value={form.email_proveedor} onChangeText={(v) => handleChange('email_proveedor', v)} keyboardType="email-address" />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Dirección</Text>
              <TextInput style={[styles.input, styles.textArea]} placeholder="Ubicación o dirección..." placeholderTextColor={colors.muted} value={form.direccion_proveedor} onChangeText={(v) => handleChange('direccion_proveedor', v)} multiline />
            </View>
          </ScrollView>

          <View style={styles.modalFooter}>
            <TouchableOpacity style={styles.btnCancel} onPress={onClose}>
              <Text style={styles.btnCancelText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.btnSubmit} onPress={handleSave}>
              <Text style={styles.btnSubmitText}>Guardar Proveedor</Text>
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
  textArea: { height: 70, textAlignVertical: 'top' },
  modalFooter: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 10, marginTop: 16, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 12 },
  btnCancel: { backgroundColor: colors.surface, paddingVertical: 10, paddingHorizontal: 16, borderRadius: 6 },
  btnCancelText: { color: colors.text, fontWeight: 'bold', fontSize: 13 },
  btnSubmit: { backgroundColor: colors.red, paddingVertical: 10, paddingHorizontal: 16, borderRadius: 6 },
  btnSubmitText: { color: '#ffffff', fontWeight: 'bold', fontSize: 13 },
});