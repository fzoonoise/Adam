// Load esbuild without changing the module type of the entire Next.js package.
async function buildServiceWorker() {
  const { build } = await import('esbuild')

  // The worker runs in the browser, where process.env is not available.
  await build({
    entryPoints: ['service-worker/index.ts'],
    bundle: true,
    format: 'iife',
    target: 'es2017',
    define: {
      'process.env.NEXT_PUBLIC_ENV': JSON.stringify(
        process.env.NEXT_PUBLIC_ENV || 'local'
      ),
    },
    outfile: 'public/sw.js',
  })
}

buildServiceWorker()
