import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Modal, ScrollView } from 'react-native';
import { useThemeStyles } from '../../../utils/theme';

export default function PagoViewModal({ visible, pago, onClose }) {
  const { colors, styles } = useThemeStyles(createStyles);
  if (!pago) return null;

  const idPago = pago.id_pago || pago.id_pago_proveedor;
  const monto = pago.monto_pago || pago.monto;

  return (
    <Modal visible={visible} transparent={true} animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Detalle del Pago #{idPago}</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.closeButton}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.modalBody}>
            <Text style={styles.detailLabel}>Entidad / Nombre:</Text>
            <Text style={styles.detailValue}>{pago.nombre}</Text>

            <Text style={styles.detailLabel}>Concepto:</Text>
            <Text style={styles.detailValue}>{pago.concepto}</Text>

            <Text style={styles.detailLabel}>Nro. Referencia:</Text>
            <Text style={styles.detailValue}>{pago.nro_referencia}</Text>

            <Text style={styles.detailLabel}>Método de Pago:</Text>
            <Text style={styles.detailValue}>{pago.nombre_metodo}</Text>

            <Text style={styles.detailLabel}>Monto:</Text>
            <Text style={[styles.detailValue, { color: colors.warning, fontWeight: 'bold' }]}>${monto}</Text>

            <Text style={styles.detailLabel}>Estado:</Text>
            <Text style={styles.detailValue}>{pago.nombre_estado}</Text>
          </ScrollView>

          <TouchableOpacity style={styles.modalCloseBtn} onPress={onClose}>
            <Text style={styles.modalCloseText}>Cerrar</Text>
          </TouchableOpacity>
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
  modalBody: { gap: 8, marginBottom: 16 },
  detailLabel: { fontSize: 12, color: colors.muted, fontWeight: '600', marginTop: 4 },
  detailValue: { fontSize: 14, color: colors.text, marginBottom: 4 },
  modalCloseBtn: { backgroundColor: colors.red, paddingVertical: 10, borderRadius: 6, alignItems: 'center' },
  modalCloseText: { color: '#ffffff', fontWeight: 'bold', fontSize: 14 },
});