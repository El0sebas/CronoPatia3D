// Se ejecuta desde una carpeta con lighthouse instalado (fuera del repositorio): npm i lighthouse puppeteer-core.
// puppeteer-core ya es dependencia de Lighthouse; no va dentro de la app.
// Lighthouse (snapshot de accesibilidad): portada, menú, bienvenida, simulador, ajustes y etapa 2 con una enfermedad real.
// Uso: node flujo.mjs <url> <carpeta-salida> [texto-tarjeta]
import fs from 'node:fs';
import puppeteer from 'puppeteer-core';
import { startFlow } from 'lighthouse';
const [url, salida, tarjeta] = process.argv.slice(2);
const navegador = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--window-size=1280,720'], defaultViewport: { width: 1280, height: 720 } });
const pagina = await navegador.newPage();
const config = { extends: 'lighthouse:default', settings: { onlyCategories: ['accessibility'], screenEmulation: { mobile: false, width: 1280, height: 720, deviceScaleFactor: 1, disabled: false }, formFactor: 'desktop' } };
const flujo = await startFlow(pagina, { config });
await flujo.navigate(url, { name: 'Portada' });
await pagina.waitForSelector('.heroe');
await pagina.click('.heroe button.principal');
await pagina.waitForSelector('.tarjeta');
await flujo.snapshot({ name: 'Menú' });
const tarjetas = await pagina.$$('.tarjeta');
let elegida = tarjetas[0];
if (tarjeta) for (const t of tarjetas) if ((await t.evaluate((e) => e.textContent)).includes(tarjeta)) elegida = t;
await elegida.click();
await pagina.waitForSelector('.simulador', { timeout: 30000 });
await new Promise((r) => setTimeout(r, 2500));
await flujo.snapshot({ name: 'Simulador con bienvenida' });
await pagina.keyboard.press('Escape');
await new Promise((r) => setTimeout(r, 800));
await flujo.snapshot({ name: 'Simulador' });
await pagina.click('.boton-ajustes');
await new Promise((r) => setTimeout(r, 500));
await flujo.snapshot({ name: 'Ajustes abiertos' });
await pagina.click('.cerrar-ajustes');
await pagina.click('.etapa-siguiente, button[aria-label="Etapa siguiente"]');
await new Promise((r) => setTimeout(r, 800));
await flujo.snapshot({ name: 'Simulador, etapa 2' });
const resultado = await flujo.createFlowResult();
fs.writeFileSync(`${salida}/lighthouse.html`, await flujo.generateReport());
for (const paso of resultado.steps) {
  const lhr = paso.lhr; const cat = lhr.categories.accessibility;
  const fallos = Object.values(lhr.audits).filter((a) => a.score !== null && a.score < 1 && a.scoreDisplayMode !== 'notApplicable' && a.scoreDisplayMode !== 'manual' && a.scoreDisplayMode !== 'informative');
  console.log(`${paso.name}: accesibilidad ${Math.round(cat.score * 100)} | fallos: ${fallos.map((a) => `${a.id} (${(a.details?.items ?? []).map((i) => i.node?.snippet ?? '').join(' ; ').slice(0, 300)})`).join(' || ') || 'ninguno'}`);
}
await navegador.close();
