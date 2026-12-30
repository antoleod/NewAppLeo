self.RELEASE = {"id":"34b434d8e2f2","base":"/NewAppLeo","precache":["/NewAppLeo/","/NewAppLeo/manifest.webmanifest","/NewAppLeo/icons/icon-192.png","/NewAppLeo/_expo/static/js/web/Print-6ed0b62d6edfb9f8fc48e16e2f89bb58.js","/NewAppLeo/_expo/static/js/web/entry-df9149e0f151e9c4c2a77e2e6878f394.js","/NewAppLeo/_expo/static/js/web/index-28e9482dbdb3214a92a9df2c4f1d37eb.js","/NewAppLeo/_expo/static/js/web/index-c1a57e5d21d1e46efa81ed2ff94e696a.js","/NewAppLeo/_expo/static/js/web/index-ded358c6a9d3899b16b11ccb1b06a16e.js","/NewAppLeo/assets/node_modules/@expo-google-fonts/bricolage-grotesque/700Bold/BricolageGrotesque_700Bold.2f7de7a336f650f9cee5ed919cc3b003.ttf","/NewAppLeo/assets/node_modules/@expo-google-fonts/dm-sans/400Regular/DMSans_400Regular.74f9bb7405caec741a24db735b2c5733.ttf","/NewAppLeo/assets/node_modules/@expo-google-fonts/dm-sans/500Medium/DMSans_500Medium.7da0c1626a365ce0164d2ae4ebb0573b.ttf","/NewAppLeo/assets/node_modules/@expo-google-fonts/dm-sans/700Bold/DMSans_700Bold.7a6c1a2c6196d4d0e617b57adb997b3b.ttf","/NewAppLeo/assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Ionicons.b4eb097d35f44ed943676fd56f6bdc51.ttf","/NewAppLeo/assets/node_modules/expo-router/assets/arrow_down.017bc6ba3fc25503e5eb5e53826d48a8.png","/NewAppLeo/assets/node_modules/expo-router/assets/error.d1ea1496f9057eb392d5bbf3732a61b7.png","/NewAppLeo/assets/node_modules/expo-router/assets/file.19eeb73b9593a38f8e9f418337fc7d10.png","/NewAppLeo/assets/node_modules/expo-router/assets/forward.d8b800c443b8972542883e0b9de2bdc6.png","/NewAppLeo/assets/node_modules/expo-router/assets/pkg.ab19f4cbc543357183a20571f68380a3.png","/NewAppLeo/assets/node_modules/expo-router/assets/react-navigation/elements/back-icon-mask.0a328cd9c1afd0afe8e3b1ec5165b1b4.png","/NewAppLeo/assets/node_modules/expo-router/assets/react-navigation/elements/back-icon.35ba0eaec5a4f5ed12ca16fabeae451d.png","/NewAppLeo/assets/node_modules/expo-router/assets/react-navigation/elements/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55.png","/NewAppLeo/assets/node_modules/expo-router/assets/react-navigation/elements/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55@2x.png","/NewAppLeo/assets/node_modules/expo-router/assets/react-navigation/elements/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55@3x.png","/NewAppLeo/assets/node_modules/expo-router/assets/react-navigation/elements/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55@4x.png","/NewAppLeo/assets/node_modules/expo-router/assets/react-navigation/elements/close-icon.808e1b1b9b53114ec2838071a7e6daa7.png","/NewAppLeo/assets/node_modules/expo-router/assets/react-navigation/elements/close-icon.808e1b1b9b53114ec2838071a7e6daa7@2x.png","/NewAppLeo/assets/node_modules/expo-router/assets/react-navigation/elements/close-icon.808e1b1b9b53114ec2838071a7e6daa7@3x.png","/NewAppLeo/assets/node_modules/expo-router/assets/react-navigation/elements/close-icon.808e1b1b9b53114ec2838071a7e6daa7@4x.png","/NewAppLeo/assets/node_modules/expo-router/assets/react-navigation/elements/search-icon.286d67d3f74808a60a78d3ebf1a5fb57.png","/NewAppLeo/assets/node_modules/expo-router/assets/sitemap.412dd9275b6b48ad28f5e3d81bb1f626.png","/NewAppLeo/assets/node_modules/expo-router/assets/unmatched.20e71bdf79e3a97bf55fd9e164041578.png"]};
/*
 * Lets the installed web app open without a connection. `prepare-pwa.mjs`
 * prepends `self.RELEASE` with the files of the build and writes dist/sw.js.
 *
 * A release is stored complete or not at all, and pages always come from the
 * network when there is one, so a deployment is never hidden by this cache.
 */
const { id, base, precache } = self.RELEASE;
const PREFIX = 'babyflow-';
const CACHE = `${PREFIX}${id}`;
const NAVIGATION_TIMEOUT_MS = 4000;

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(precache)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name.startsWith(PREFIX) && name !== CACHE).map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

async function openPage(request) {
  const shell = await caches.match(`${base}/`);
  if (!shell) return fetch(request);
  try {
    return await fetch(request, { signal: AbortSignal.timeout(NAVIGATION_TIMEOUT_MS) });
  } catch {
    return shell;
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  // Firebase and every other service keep talking to the network directly.
  if (request.method !== 'GET' || url.origin !== self.location.origin || !url.pathname.startsWith(`${base}/`)) return;

  if (request.mode === 'navigate') {
    event.respondWith(openPage(request));
    return;
  }
  event.respondWith(caches.match(request).then((cached) => cached ?? fetch(request)));
});
