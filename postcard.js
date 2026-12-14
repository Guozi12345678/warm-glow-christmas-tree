import { qrcode } from './vendor/qrcode.mjs';

function wrapMessage(ctx, message) {
  return message.trim().split(/\r?\n/).flatMap(paragraph=>{
    const lines=[];
    let line='';
    for(const character of paragraph){
      if(line && ctx.measureText(line+character).width>758){
        lines.push(line.trimEnd());
        line='';
      }
      if(line || !/\s/.test(character))line+=character;
    }
    if(line.trim())lines.push(line.trimEnd());
    return lines;
  });
}

export function createPostcard(canvas, filter, name, message, url) {
  const card = document.createElement('canvas');
  card.width = 900;
  const ctx = card.getContext('2d');
  const greetingFont = '29px system-ui, sans-serif';
  ctx.font = greetingFont;
  let lines = wrapMessage(ctx, message);
  if(lines.length>8)lines=wrapMessage(ctx,message.replace(/\s+/g,' '));
  const greetingHeight = lines.length ? 20 + lines.length * 42 : 0;
  card.height = 1480 + greetingHeight;
  ctx.fillStyle = '#1c1623';
  ctx.fillRect(0, 0, card.width, card.height);

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(28, 28, 844, 850, 24);
  ctx.clip();
  ctx.filter = filter;
  const alternateDesign = new URL(url).searchParams.get('design') === 'starlight';
  if (alternateDesign) ctx.drawImage(canvas, 319, 43, 1034, 1018, 28, 28, 844, 850);
  else ctx.drawImage(canvas, 525, 70, 870, 910, 28, 28, 844, 850);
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
  ctx.font = greetingFont;
  ctx.fillStyle = '#f4e3c4';
  lines.forEach((line,i)=>ctx.fillText(line,450,971+i*42));

  const qr = qrcode(0, 'M');
  qr.addData(url);
  qr.make();
  const modules = qr.getModuleCount();
  const cell = Math.floor(462 / (modules + 8));
  const size = (modules + 8) * cell;
  const left = Math.floor((900 - size) / 2);
  const top = 950 + greetingHeight + Math.floor((462 - size) / 2);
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
  ctx.fillText('用手机相机扫码打开互动圣诞树', 450, card.height - 30);
  return card.toDataURL('image/png');
}
