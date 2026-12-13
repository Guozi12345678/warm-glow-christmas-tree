import { qrcode } from './vendor/qrcode.mjs';

export function createPostcard(canvas, filter, name, url) {
  const card = document.createElement('canvas');
  card.width = 900;
  card.height = 1480;
  const ctx = card.getContext('2d');
  ctx.fillStyle = '#1c1623';
  ctx.fillRect(0, 0, card.width, card.height);

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(28, 28, 844, 850, 24);
  ctx.clip();
  ctx.filter = filter;
  ctx.drawImage(canvas, 525, 70, 870, 910, 28, 28, 844, 850);
  ctx.restore();

  const shade = ctx.createLinearGradient(0, 690, 0, 890);
  shade.addColorStop(0, '#1c162300');
  shade.addColorStop(1, '#1c1623');
  ctx.fillStyle = shade;
  ctx.fillRect(28, 690, 844, 200);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff1cc';
  ctx.font = 'italic 65px Georgia, serif';
  ctx.fillText('Merry Christmas', 450, 861, 784);
  ctx.font = '36px system-ui, sans-serif';
  ctx.fillText('To ' + name, 450, 921, 770);

  const qr = qrcode(0, 'M');
  qr.addData(url);
  qr.make();
  const modules = qr.getModuleCount();
  const cell = Math.floor(462 / (modules + 8));
  const size = (modules + 8) * cell;
  const left = Math.floor((900 - size) / 2);
  const top = 950 + Math.floor((462 - size) / 2);
  ctx.fillStyle = '#fff';
  ctx.fillRect(left, top, size, size);
  ctx.fillStyle = '#161616';
  for (let row = 0; row < modules; row++) {
    for (let column = 0; column < modules; column++) {
      if (qr.isDark(row, column)) {
        ctx.fillRect(left + (column + 4) * cell, top + (row + 4) * cell, cell, cell);
      }
    }
  }
  ctx.fillStyle = '#f4e3c4';
  ctx.font = '27px system-ui, sans-serif';
  ctx.fillText('扫码打开互动圣诞树', 450, 1450);
  return card.toDataURL('image/png');
}
