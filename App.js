import { Provider } from 'react-redux';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';

import AppNavigator from './src/navigation/AppNavigator';
import { store } from './src/store';
import { ThemeProvider, useTheme } from './src/utils/theme';

function Navigation() {
  const { mode, colors } = useTheme();
  const theme = {
    ...(mode === 'dark' ? DarkTheme : DefaultTheme),
    colors: { ...(mode === 'dark' ? DarkTheme.colors : DefaultTheme.colors), background: colors.bg, card: colors.card, text: colors.text, border: colors.border, primary: colors.red },
  };
  return (
    <NavigationContainer theme={theme} documentTitle={{ formatter: (options) => `${options?.title || 'Inicio de sesión'} | Naty’s` }}>
      <AppNavigator />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <ThemeProvider>
        <Navigation />
      </ThemeProvider>
    </Provider>
  );
}
