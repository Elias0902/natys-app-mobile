import { StyleSheet, TouchableOpacity } from 'react-native';
import { useThemeStyles } from '../utils/theme';
import Icon from './Icon';

export default function ThemeToggle() {
  const { mode, colors, toggleTheme, styles } = useThemeStyles(createStyles);
  const label = mode === 'dark' ? 'Activar modo claro' : 'Activar modo oscuro';
  return (
    <TouchableOpacity onPress={toggleTheme} style={styles.button} accessibilityRole="button" accessibilityLabel={label} title={label}>
      <Icon name={mode === 'dark' ? 'sun' : 'moon'} size={20} color={colors.text} />
    </TouchableOpacity>
  );
}

const createStyles = (colors) => StyleSheet.create({
  button: { width: 36, height: 36, flexShrink: 0, alignItems: 'center', justifyContent: 'center', borderRadius: 18, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card },
});
