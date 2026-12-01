import React, { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Modal, ScrollView, TextInput } from 'react-native';
import { useThemeStyles } from '../../../utils/theme';
import { firstError, isBlank, isInteger, isNonNegative, lengthBetween } from '../../../utils/validation';

export default function ProductoCreateModal({ visible, onClose, onSubmit }) {
  const { colors, styles } = useThemeStyles(createStyles);
  const [form, setForm] = useState({
    nombre_producto: '',
    id_categoria: '',
    precio_venta: '',
    stock: '',
  });

  const handleChange = (key, value) => {
    setForm({ ...form, [key]: value });
  };

  const handleSave = () => {
    const error = firstError([
      [isBlank(form.nombre_producto), 'El nombre del producto es obligatorio (*).'],
      [!isBlank(form.nombre_producto) && !lengthBetween(form.nombre_producto, 2, 100), 'El nombre debe tener entre 2 y 100 caracteres.'],
      [!isBlank(form.id_categoria) && !isInteger(form.id_categoria), 'El ID de categoría debe ser un número entero.'],
      [!isNonNegative(form.precio_venta), 'El precio de venta debe ser un número mayor o igual a cero.'],
      [!isInteger(form.stock), 'El stock debe ser un número entero mayor o igual a cero.'],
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
            <Text style={styles.modalTitle}>Registrar Nuevo Producto</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.closeButton}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.modalBody}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Nombre del Producto *</Text>
              <TextInput style={styles.input} placeholder="Ej. Galleta de Chocolate" placeholderTextColor={colors.muted} value={form.nombre_producto} onChangeText={(v) => handleChange('nombre_producto', v)} />
            </View>

            <View style={styles.rowInputs}>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.label}>Precio de Venta ($) *</Text>
                <TextInput style={styles.input} placeholder="0.00" placeholderTextColor={colors.muted} value={form.precio_venta} onChangeText={(v) => handleChange('precio_venta', v)} keyboardCategory="numeric" keyboardType="numeric" />
              </View>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.label}>Stock Inicial *</Text>
                <TextInput style={styles.input} placeholder="100" placeholderTextColor={colors.muted} value={form.stock} onChangeText={(v) => handleChange('stock', v)} keyboardType="numeric" />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>ID Categoría</Text>
              <TextInput style={styles.input} placeholder="Ej. 1" placeholderTextColor={colors.muted} value={form.id_categoria} onChangeText={(v) => handleChange('id_categoria', v)} keyboardType="numeric" />
            </View>
          </ScrollView>

          <View style={styles.modalFooter}>
            <TouchableOpacity style={styles.btnCancel} onPress={onClose}>
              <Text style={styles.btnCancelText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.btnSubmit} onPress={handleSave}>
              <Text style={styles.btnSubmitText}>Guardar Producto</Text>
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