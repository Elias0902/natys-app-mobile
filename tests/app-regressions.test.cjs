/* global __dirname */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test, afterEach } = require('node:test');
const { transformSync } = require('@babel/core');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const nativeWeb = require('react-native-web');

// Execute the real app modules in Node, adapting only native/host dependencies.
// These are render and API contract checks, not browser layout measurements.
function appLoader() {
  const cache = new Map();
  const storage = new Map();
  let width = 1440;
  const native = { ...nativeWeb, useWindowDimensions: () => ({ width, height: 900, scale: 1, fontScale: 1 }) };
  const asyncStorage = {
    getItem: async (key) => storage.get(key) ?? null,
    setItem: async (key, value) => { storage.set(key, value); },
    removeItem: async (key) => { storage.delete(key); },
  };
  const svg = Object.fromEntries(['Svg', 'Circle', 'Line', 'Path', 'Polyline', 'Rect', 'G', 'Ellipse'].map((name) => [name, (props) => React.createElement(name === 'Svg' ? 'svg' : name.toLowerCase(), props)]));
  function load(filename) {
    const absolute = path.resolve(__dirname, '..', filename);
    if (cache.has(absolute)) return cache.get(absolute).exports;
    const module = { exports: {} };
    cache.set(absolute, module);
    const code = transformSync(fs.readFileSync(absolute, 'utf8'), {
      filename: absolute, configFile: false, babelrc: false,
      plugins: [['@babel/plugin-transform-react-jsx', { runtime: 'automatic' }], '@babel/plugin-transform-modules-commonjs'],
    }).code;
    const localRequire = (name) => {
      if (name === 'react-native') return native;
      if (name === '@react-native-async-storage/async-storage') return asyncStorage;
      if (name === 'react-native-svg') return { __esModule: true, default: svg.Svg, ...svg };
      if (/\.(png|jpg)$/.test(name)) return { uri: 'https://example.test/logo.png', width: 70, height: 40 };
      if (name.startsWith('.')) return load(path.relative(path.resolve(__dirname, '..'), path.resolve(path.dirname(absolute), name + (path.extname(name) ? '' : '.js'))));
      return require(name);
    };
    new Function('require', 'module', 'exports', code)(localRequire, module, module.exports);
    return module.exports;
  }
  return { load, storage, setWidth: (value) => { width = value; } };
}

const originalFetch = global.fetch;
const originalWindow = global.window;
afterEach(() => { global.fetch = originalFetch; global.window = originalWindow; });

test('notifications consume authenticated API envelopes and legacy field names', async () => {
  const app = appLoader();
  app.storage.set('@natys_auth_token', 'test-token');
  const { getNotificaciones } = app.load('src/features/notificaciones/services/NotificacionServices.js');
  const row = { id: 7, titulo: 'Aviso de prueba', descripcion: 'Descripción completa', tipo: 'alerta', fecha: '2026-12-01' };
  for (const body of [{ status: true, data: [row] }, [{ status: true, data: [row] }], { success: true, data: [row] }, [row]]) {
    global.fetch = async (url, options) => {
      assert.match(url, /action=obtenerHeaderNotificacion/);
      assert.equal(options.headers.Authorization, 'Bearer test-token');
      return Response.json(body);
    };
    const [notification] = await getNotificaciones();
    assert.equal(notification.id_notificaciones, 7);
    assert.equal(notification.descripcion_notificacion, row.descripcion);
    assert.equal(notification.tipo_notificacion, 'alerta');
  }
});

test('empty notification lists succeed while server/database errors stay visible', async () => {
  const { notificacionesFromResponse: parse } = appLoader().load('src/features/notificaciones/services/NotificacionServices.js');
  for (const body of [[], { status: true, data: [] }, [{ status: true, data: [] }]]) assert.deepEqual(parse(body), []);
  for (const body of [{ success: false, message: 'Error al cargar las notificaciones.' }, [{ status: false, msj: 'Consulta fallida' }], { status: '0', data: [] }]) {
    assert.throws(() => parse(body), /Error al cargar|Consulta fallida|No se pudieron/);
  }
  assert.throws(() => parse({ status: true, data: {} }), /lista válida/);
});

test('HTTP errors preserve useful messages and 401 clears the expired session', async (t) => {
  const app = appLoader();
  const { request, setSessionExpiredHandler } = app.load('src/utils/http.js');
  t.mock.method(console, 'error', () => {});
  global.fetch = async () => Response.json({ message: 'Consulta denegada' }, { status: 403 });
  await assert.rejects(request('notificaciones'), { message: 'Consulta denegada', status: 403 });
  global.fetch = async () => new Response('', { status: 500 });
  await assert.rejects(request('notificaciones'), /respuesta vacía/);
  global.fetch = async () => new Response('<html>PHP failure</html>', { status: 500 });
  await assert.rejects(request('notificaciones'), /respuesta no válida/);
  app.storage.set('@natys_auth_token', 'expired-token');
  let expired = 0;
  setSessionExpiredHandler(() => { expired++; });
  global.fetch = async () => new Response('', { status: 401 });
  await assert.rejects(request('notificaciones'), /sesión ha expirado/);
  assert.equal(expired, 1);
  assert.equal(app.storage.has('@natys_auth_token'), false);
});

test('restore validates the token through the existing profile API; logout is local', async () => {
  const app = appLoader();
  const auth = app.load('src/features/auth/services/authApi.js');
  global.fetch = async () => { throw new Error('No network call expected without a token'); };
  assert.equal(await auth.restoreSession(), null);
  app.storage.set('@natys_auth_token', 'test-token');
  const user = { id_usuario: 7, nombre_usuario: 'usuario_prueba', id_rol_usuario: 2 };
  global.fetch = async (url) => {
    assert.match(url, /perfil&action=verPerfil/);
    return Response.json({ status: true, usuario: user });
  };
  assert.deepEqual(await auth.restoreSession(), user);
  global.fetch = async () => { throw new Error('Unsupported logout endpoint must not be called'); };
  await auth.logout();
  assert.equal(app.storage.has('@natys_auth_token'), false);
});

test('exchange rates keep USDT before BCV, including partial API failures', async () => {
  const { getTasas } = appLoader().load('src/api/tasaApi.js');
  global.fetch = async (url) => Response.json({ promedio: url.endsWith('/oficial') ? 930 : 1068.62 });
  assert.deepEqual((await getTasas()).map((row) => row.nombre), ['USDT', 'BCV']);
  global.fetch = async (url) => url.endsWith('/paralelo') ? new Response('', { status: 503 }) : Response.json({ promedio: 930 });
  assert.deepEqual((await getTasas()).map((row) => row.nombre), ['BCV']);
});

test('all CRUD tables render at mobile, tablet and desktop widths with both palettes', () => {
  const app = appLoader();
  const { ThemeProvider } = app.load('src/utils/theme.js');
  const { LayoutContext, computeLayout } = app.load('src/utils/layout.js');
  const tableCases = [
    ['clientes', 'Cliente', 'clientes'], ['proveedores', 'Proveedor', 'proveedores'],
    ['pedidos', 'Pedido', 'pedidos'], ['productos', 'Producto', 'productos'],
    ['compras', 'Compra', 'compras'], ['entregas', 'Entrega', 'entregas'],
    ['promociones', 'Promocion', 'promociones'], ['pagos', 'Pago', 'pagos'],
    ['cuentacobrar', 'CuentaCobrar', 'cuentas'], ['cuentapagar', 'CuentaPagar', 'cuentas'],
    ['notificaciones', 'Notificacion', 'notificaciones'],
  ];
  const row = { id: 1, id_cliente: 1, id_producto: 1, id_pedido: 1, id_notificaciones: 1, titulo: 'Aviso de prueba', tipo_notificacion: 'alerta', stock: 10 };
  for (const mode of ['dark', 'light']) {
    global.window = { localStorage: { getItem: () => mode } };
    for (const width of [320, 375, 768, 1024, 1440, 1920]) {
      app.setWidth(width);
      for (const [folder, name, prop] of tableCases) {
        const Table = app.load(`src/features/${folder}/components/${name}Table.js`).default;
        const element = React.createElement(ThemeProvider, null, React.createElement(LayoutContext.Provider, { value: computeLayout(width) }, React.createElement(Table, { [prop]: [row] })));
        const html = renderToStaticMarkup(element);
        assert.ok(html.startsWith('<div'), `${name} at ${width}px in ${mode}`);
        assert.match(html, /Acciones/, `${name} action area`);
      }
    }
  }
});

test('page and header share the saved theme and notifications have a real bell icon', () => {
  const app = appLoader();
  const theme = app.load('src/utils/theme.js');
  const { Page, PageHeader } = app.load('src/components/Page.js');
  const ThemeToggle = app.load('src/components/ThemeToggle.js').default;
  const Header = app.load('src/components/Header.js').default;
  for (const mode of ['dark', 'light']) {
    global.window = { localStorage: { getItem: () => mode } };
    let observed;
    function Probe() { observed = theme.useTheme(); return null; }
    const html = renderToStaticMarkup(React.createElement(theme.ThemeProvider, null,
      React.createElement(Probe), React.createElement(ThemeToggle),
      React.createElement(Header, { tasas: [], user: { nombre_usuario: 'prueba' } }),
      React.createElement(Page, null, React.createElement(PageHeader, { icon: 'bell', title: 'Notificaciones' }))));
    assert.equal(observed.mode, mode);
    assert.equal(observed.colors.card, mode === 'light' ? '#ffffff' : '#161c2e');
    assert.match(html, new RegExp(mode === 'light' ? 'Activar modo oscuro' : 'Activar modo claro'));
    assert.match(html, /M18 8a6 6/);
  }
});
