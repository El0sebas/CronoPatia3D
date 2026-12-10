// Se ejecuta desde una carpeta con lighthouse instalado (fuera del repositorio): npm i lighthouse puppeteer-core.
// puppeteer-core ya es dependencia de Lighthouse; no va dentro de la app.
// Lighthouse (snapshot de accesibilidad) con una enfermedad cargada: inicio y simulador.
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
await pagina.click('text/Órgano').catch(() => {});
await new Promise((r) => setTimeout(r, 2500));
const caja = await (await pagina.$('.vista canvas')).boundingBox();
for (const [fx, fy] of [[0.5, 0.45], [0.45, 0.4], [0.55, 0.5], [0.5, 0.6], [0.4, 0.5]]) {
  await pagina.mouse.click(caja.x + caja.width * fx, caja.y + caja.height * fy);
  await new Promise((r) => setTimeout(r, 300));
  if (await pagina.$('.tarjeta-parte:not([hidden])')) break;
}
console.log('tarjeta de parte:', !!(await pagina.$('.tarjeta-parte:not([hidden])')));
await flujo.snapshot({ name: 'Tarjeta de una parte' });
await pagina.evaluate(() => { const c = document.querySelector('[data-cursor-tiempo]'); c.value = 0.995; c.dispatchEvent(new Event('input')); c.dispatchEvent(new Event('change')); });
const play = await pagina.$('button[aria-label="Reproducir"]'); if (play) await play.click();
// La historia de la última etapa se cuenta antes del final: se espera hasta que aparezca la tarjeta de cierre.
for (let i = 0; i < 90 && !(await pagina.$('.cierre-viaje:not([hidden])')); i++) await new Promise((r) => setTimeout(r, 1000));
await new Promise((r) => setTimeout(r, 2500));
console.log('cierre:', !!(await pagina.$('.cierre-viaje:not([hidden])')));
await flujo.snapshot({ name: 'Final del viaje' });
const resultado = await flujo.createFlowResult();
fs.writeFileSync(`${salida}/lighthouse.html`, await flujo.generateReport());
for (const paso of resultado.steps) {
  const lhr = paso.lhr; const cat = lhr.categories.accessibility;
  const fallos = Object.values(lhr.audits).filter((a) => a.score !== null && a.score < 1 && a.scoreDisplayMode !== 'notApplicable' && a.scoreDisplayMode !== 'manual' && a.scoreDisplayMode !== 'informative');
  console.log(`${paso.name}: accesibilidad ${Math.round(cat.score * 100)} | fallos: ${fallos.map((a) => `${a.id} (${(a.details?.items ?? []).map((i) => i.node?.snippet ?? '').join(' ; ').slice(0, 300)})`).join(' || ') || 'ninguno'}`);
}
await navegador.close();
