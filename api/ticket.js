import { sb } from './_supabase.js';
export default async function handler(req,res){
  const token=String(req.query.token||'');
  if(!/^[a-f0-9]{64}$/.test(token)) return res.status(400).send('QR tiket tidak valid.');
  try{
    const rows=await sb(`tickets?select=code,slot_id,door,category,expires_at,status&token=eq.${token}&limit=1`);
    const t=rows?.[0];
    if(!t||t.status!=='active'||new Date(t.expires_at).getTime()<Date.now()) return res.status(404).send('Tiket tidak ditemukan atau sudah kedaluwarsa.');
    const q=new URLSearchParams({slot:t.slot_id,code:t.code,door:t.door,cat:t.category,token});
    return res.redirect(302,`/hp_navigasi.html?${q.toString()}`);
  }catch(e){console.error(e);return res.status(500).send('Server tiket sedang bermasalah.');}
}
