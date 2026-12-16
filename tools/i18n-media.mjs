// SNS の共有用の画像（1200×630。キービジュアル＋その言語のロゴ）を作る。tools/sync-game-assets.mjs が使う
export async function makeOg(sharp, kvWide, logo) {
  // 共有用: 縦長のキービジュアルの上側（カード3枚）を右に、ロゴを左に置くと小さくなるので、カードの下に中央でロゴを重ねる
  const bg = await sharp(kvWide).resize(1200, 630, { fit: 'cover', position: 'right' }).modulate({ brightness: 0.72 }).toBuffer();
  const l = await sharp(logo).resize({ width: 860, height: 300, fit: 'inside' }).png().toBuffer();
  const lm = await sharp(l).metadata();
  const shade = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset=".3" stop-color="#05040a" stop-opacity="0"/><stop offset=".72" stop-color="#05040a" stop-opacity=".86"/></linearGradient></defs><rect width="1200" height="630" fill="url(#g)"/></svg>');
  return sharp(bg).composite([{ input: shade }, { input: l, left: Math.round((1200 - lm.width) / 2), top: 600 - lm.height }]).jpeg({ quality: 86, mozjpeg: true }).toBuffer();
}
