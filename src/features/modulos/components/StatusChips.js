import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { useThemeStyles } from '../../../utils/theme';

// Status filter buttons inside the red band (Todos / Pendientes / Pagados ...)
export default function StatusChips({ statuses, selected, onSelect }) {
  const { colors, styles } = useThemeStyles(createStyles);
  if (statuses.length <= 2) return null;

  return (
    <View style={styles.group}>
      {statuses.map((st, i) => (
        <TouchableOpacity
          key={st}
          onPress={() => onSelect(st)}
          style={[styles.chip, i > 0 && styles.divider, selected === st && styles.chipOn]}>
          <Text style={[styles.chipText, selected === st && { color: colors.red }]}>{st}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const createStyles = (colors) => StyleSheet.create({
  group: { flexDirection: 'row', flexWrap: 'wrap', borderColor: 'rgba(255,255,255,0.6)', borderWidth: 1, borderRadius: 6, overflow: 'hidden' },
  chip: { paddingHorizontal: 11, paddingVertical: 6 },
  divider: { borderLeftColor: 'rgba(255,255,255,0.6)', borderLeftWidth: 1 },
  chipOn: { backgroundColor: '#fff' },
  chipText: { color: '#fff', fontSize: 11, fontWeight: '700' },
});
