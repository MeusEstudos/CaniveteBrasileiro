/* Gera todos os assets visuais do Canivete Brasileiro a partir do logotipo vetorial.
 *
 * Fontes:  icons/logo.svg (logotipo), favicon.svg (versão simplificada para tamanhos pequenos)
 *          e scripts/og-template.html (layout da imagem de compartilhamento).
 * Saídas:  icons/icon-192.png, icons/icon-512.png, icons/icon-maskable-192.png,
 *          icons/icon-maskable-512.png, apple-touch-icon.png, favicon.ico e og-image.png.
 *
 * Como usar (na raiz do projeto):
 *   npm install --no-save playwright && npx playwright install chromium
 *   node scripts/gerar-assets.js
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const file = (p) => path.join(ROOT, p);
const VERDE = '#2D4F3E';

const logo = fs.readFileSync(file('icons/logo.svg'), 'utf8');
// Conteúdo interno do logo, sem o recorte arredondado e sem o fundo verde.
const inner = logo.split('<g clip-path="url(#sq)">')[1].replace(/<\/g>\s*<\/svg>\s*$/, '')
  .replace('<rect width="512" height="512" fill="#2D4F3E"/>', '');
// Versão de fundo cheio (sem cantos transparentes), com o desenho reduzido para caber na área segura.
const fullBleed = (scale) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="${VERDE}"/><g transform="translate(256 256) scale(${scale}) translate(-256 -256)">${inner}</g></svg>`;

// Monta um .ico com imagens PNG dentro (formato aceito por todos os navegadores atuais).
function buildIco(pngs) {
  const header = Buffer.alloc(6 + 16 * pngs.length);
  header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(pngs.length, 4);
  let offset = header.length;
  pngs.forEach(({ size, data }, i) => {
    const e = 6 + 16 * i;
    header.writeUInt8(size >= 256 ? 0 : size, e);
    header.writeUInt8(size >= 256 ? 0 : size, e + 1);
    header.writeUInt16LE(1, e + 4);   // planos de cor
    header.writeUInt16LE(32, e + 6);  // bits por pixel
    header.writeUInt32LE(data.length, e + 8);
    header.writeUInt32LE(offset, e + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...pngs.map((p) => p.data)]);
}

(async () => {
  const browser = await chromium.launch();

  // Desenha um SVG em PNG do tamanho pedido (transparente, a não ser que haja cor de fundo).
  async function svgToPng(svg, size, bg) {
    const page = await browser.newPage({ viewport: { width: size, height: size } });
    await page.setContent(`<html><body style="margin:0;background:${bg || 'transparent'}">${svg.replace('<svg ', `<svg width="${size}" height="${size}" `)}</body></html>`);
    const png = await page.screenshot({ omitBackground: !bg, clip: { x: 0, y: 0, width: size, height: size } });
    await page.close();
    return png;
  }

  fs.writeFileSync(file('icons/icon-192.png'), await svgToPng(logo, 192));
  fs.writeFileSync(file('icons/icon-512.png'), await svgToPng(logo, 512));
  fs.writeFileSync(file('icons/icon-maskable-192.png'), await svgToPng(fullBleed(0.8), 192, VERDE));
  fs.writeFileSync(file('icons/icon-maskable-512.png'), await svgToPng(fullBleed(0.8), 512, VERDE));
  fs.writeFileSync(file('apple-touch-icon.png'), await svgToPng(fullBleed(0.92), 180, VERDE));

  const fav = fs.readFileSync(file('favicon.svg'), 'utf8');
  const icoParts = [];
  for (const size of [16, 32, 48]) icoParts.push({ size, data: await svgToPng(fav, size) });
  fs.writeFileSync(file('favicon.ico'), buildIco(icoParts));

  // Imagem de compartilhamento (Open Graph) 1200x630.
  const og = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await og.goto('file://' + path.join(__dirname, 'og-template.html'));
  await og.evaluate(() => document.fonts.ready);
  await og.waitForTimeout(300);
  await og.screenshot({ path: file('og-image.png') });

  await browser.close();
  console.log('Assets gerados. Dica: comprima og-image.png (ex.: TinyPNG) para ficar abaixo de 300 KB.');
})();
