'use client';
import { useEffect, useRef, useState } from 'react';

type Settings = { brightness: number; contrast: number; tolerance: number; whiten: boolean };
const FIXED_SETTINGS = 'Passport photo preparation: preserve the original person and identity. Do not reshape the face, alter age, hair, skin tone, or distinctive features. Use a neutral expression if already present. Keep natural texture. Prepare a centered vertical portrait on a plain white background with even lighting. This browser tool performs only basic image adjustments; it does not use generative AI.';

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [source, setSource] = useState('');
  const [result, setResult] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [settings, setSettings] = useState<Settings>({ brightness: 6, contrast: 4, tolerance: 38, whiten: true });
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!file) { setSource(''); return; }
    const url = URL.createObjectURL(file); setSource(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function renderPhoto() {
    if (!source || !canvasRef.current) return;
    setBusy(true); setError('');
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = canvasRef.current!; const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) throw new Error('Your browser does not support photo editing.');
        const W = 600, H = 800; canvas.width = W; canvas.height = H;
        const targetRatio = W / H; const imageRatio = img.width / img.height;
        let sx = 0, sy = 0, sw = img.width, sh = img.height;
        if (imageRatio > targetRatio) { sw = img.height * targetRatio; sx = (img.width - sw) / 2; }
        else { sh = img.width / targetRatio; sy = (img.height - sh) / 2; }
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
        ctx.filter = `brightness(${100 + settings.brightness}%) contrast(${100 + settings.contrast}%)`;
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, W, H); ctx.filter = 'none';
        if (settings.whiten) {
          const frame = ctx.getImageData(0, 0, W, H); const d = frame.data; const seen = new Uint8Array(W * H); const queue = new Int32Array(W * H); let head = 0, tail = 0;
          const tol = settings.tolerance;
          const isBg = (p: number) => { const r=d[p*4], g=d[p*4+1], b=d[p*4+2]; return r > 225 && g > 225 && b > 220 && Math.max(r,g,b)-Math.min(r,g,b) < tol + 12; };
          const add = (p: number) => { if (p < 0 || p >= W*H || seen[p] || !isBg(p)) return; seen[p]=1; queue[tail++]=p; };
          for (let x=0;x<W;x++){add(x);add((H-1)*W+x);} for(let y=0;y<H;y++){add(y*W);add(y*W+W-1);}
          while(head<tail){const p=queue[head++]; const x=p%W; d[p*4]=255;d[p*4+1]=255;d[p*4+2]=255; if(x>0)add(p-1);if(x<W-1)add(p+1);if(p>=W)add(p-W);if(p<W*(H-1))add(p+W);}
          ctx.putImageData(frame,0,0);
        }
        setResult(canvas.toDataURL('image/jpeg', .94));
      } catch (e) { setError(e instanceof Error ? e.message : 'Could not edit this image.'); }
      finally { setBusy(false); }
    };
    img.onerror = () => { setError('Could not read this image. Please choose another file.'); setBusy(false); };
    img.src = source;
  }

  function update<K extends keyof Settings>(key: K, value: Settings[K]) { setSettings(s => ({ ...s, [key]: value })); setResult(''); }
  return <main className="wrap">
    <header><div className="mark">ID</div><div><div className="brand">UAE PASSPORT PHOTO AI</div><div className="sub">Free browser-based passport photo editor</div></div><span className="free">100% FREE</span></header>
    <section className="hero"><span className="tag">PRIVATE · NO API KEY · NO UPLOAD TO SERVER</span><h1>Prepare your passport photo</h1><p>Select a photo and adjust it in your browser. Your image stays on your device; no AI service or paid API is used.</p></section>
    <section className="panel">
      <label className="upload" htmlFor="photo"><span className="uploadIcon">＋</span><strong>{file ? 'Choose a different photo' : 'Upload your photo'}</strong><small>JPG, PNG or WEBP · Maximum 15 MB</small><input id="photo" type="file" accept="image/jpeg,image/png,image/webp" onChange={e => { const f=e.target.files?.[0]; setError('');setResult(''); if(f && f.size>15*1024*1024){setError('Image must be 15 MB or smaller.');setFile(null);} else setFile(f||null); }} /></label>
      {source && <>
        <div className="preview"><div><b>Original photo</b><img src={source} alt="Original uploaded photo" /></div><div><b>{result ? 'Edited photo' : 'Preview after editing'}</b>{result ? <img src={result} alt="Edited passport photo" /> : <div className="placeholder">Your edited photo will appear here</div>}</div></div>
        <div className="controls"><h2>Photo adjustments</h2>
          <label className="check"><input type="checkbox" checked={settings.whiten} onChange={e=>update('whiten',e.target.checked)}/> Whiten near-white background areas</label>
          <label className="range">Background sensitivity <b>{settings.tolerance}</b><input type="range" min="10" max="75" value={settings.tolerance} onChange={e=>update('tolerance',Number(e.target.value))}/></label>
          <label className="range">Brightness <b>{settings.brightness}</b><input type="range" min="-20" max="25" value={settings.brightness} onChange={e=>update('brightness',Number(e.target.value))}/></label>
          <label className="range">Contrast <b>{settings.contrast}</b><input type="range" min="-20" max="25" value={settings.contrast} onChange={e=>update('contrast',Number(e.target.value))}/></label>
        </div>
        <button className="primary" disabled={busy} onClick={renderPhoto}>{busy ? 'Preparing photo…' : 'Prepare passport photo'}</button>
        {result && <a className="download" href={result} download="uae-passport-photo.jpg">Download edited photo ↓</a>}
      </>}
      {error && <p className="error">{error}</p>}
    </section>
    <section className="details"><h2>Fixed photo-preparation instructions</h2><p className="fixed">{FIXED_SETTINGS}</p><ul><li>Vertical 3:4 crop, exported at 600 × 800 pixels</li><li>Basic brightness and contrast adjustment</li><li>Optional whitening of near-white background pixels connected to image edges</li><li>Original facial features are not intentionally changed</li></ul></section>
    <section className="notice"><b>Important limitations</b><p>This is a basic image editor, not an AI face editor. It cannot automatically detect or reposition a face, remove a coloured/complex background perfectly, smooth skin, brighten eyes, or change expression. Background whitening may affect light clothing or hair if they touch the image edge. Review the result carefully. UAE ICA / visa authorities may have specific photo dimensions and rules; acceptance is not guaranteed.</p></section>
    <footer>Privacy: photo processing happens locally in your browser. This app does not send or store your selected image on a server. Your browser may keep a temporary local preview while this page is open.</footer>
    <canvas ref={canvasRef} className="hiddenCanvas" />
  </main>;
}
