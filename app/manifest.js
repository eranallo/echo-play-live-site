// Next.js serves this as /manifest.webmanifest. Android uses it for the name
// and icon when someone saves the site to their home screen.
export default function manifest() {
  return {
    name: 'Echo Play Live',
    short_name: 'Echo Play',
    description: 'Four tribute and cover bands out of DFW, run by musicians.',
    start_url: '/',
    display: 'browser',
    background_color: '#11191D',
    theme_color: '#11191D',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
