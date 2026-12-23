'use strict';
// Shared by every page: saving files and yes/no questions, on a normal site or inside a private Claude link.
window.saveFile = async (blob, name) => {
  if (window.claude?.use) { const downloads = await claude.use('downloads'); if (downloads) { try { await downloads.save({ filename: name, data: blob }); } catch { /* declined */ } return; } }
  const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000);
};
window.askFirst = (question) => new Promise((resolve) => {
  const box = document.createElement('dialog'); const text = document.createElement('p'); const row = document.createElement('div'); text.textContent = question; box.setAttribute('style', 'max-width:min(360px,88vw);padding:20px;border:1px solid #3a4656;border-radius:14px;background:#141c27;color:#f4f6fa;font:16px/1.45 system-ui'); row.setAttribute('style', 'display:flex;gap:10px;margin-top:16px');
  [['Yes', true], ['Cancel', false]].forEach(([label, answer]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.setAttribute('style', 'flex:1;min-height:44px'); b.onclick = () => { box.close(); box.remove(); resolve(answer); }; row.append(b); });
  box.oncancel = () => { box.remove(); resolve(false); }; box.append(text, row); document.body.append(box); box.showModal();
});
