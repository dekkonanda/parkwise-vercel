import { sb } from './_supabase.js';
const allowed=new Set(Array.from({length:10},(_,i)=>`A${i+1}`).concat(Array.from({length:10},(_,i)=>`B${i+1}`),Array.from({length:10},(_,i)=>`C${i+1}`)));
export default async function handler(req,res){
  if(req.method!=='POST') return res.status(405).json({ok:false,error:'Method not allowed'});
  try{
    const {slot,door='B',category='standard'}=req.body||{};
    if(!allowed.has(String(slot||'').toUpperCase())) return res.status(400).json({ok:false,error:'Kode slot tidak valid.'});
    if(!['A','B','C'].includes(door)||!['ev','priority','standard'].includes(category)) return res.status(400).json({ok:false,error:'Data tiket tidak valid.'});
    const token=crypto.randomUUID().replaceAll('-','')+crypto.randomUUID().replaceAll('-','');
    const code=`PKW-${Math.floor(100000+Math.random()*900000)}-${String(slot).toUpperCase()}`;
    const rows=await sb('rpc/create_parkwise_ticket',{method:'POST',body:JSON.stringify({p_slot:String(slot).toUpperCase(),p_door:door,p_category:category,p_token:token,p_code:code})});
    const row=Array.isArray(rows)?rows[0]:rows;
    if(!row?.ok) return res.status(409).json({ok:false,error:row?.message||'Slot tidak tersedia.'});
    return res.status(200).json({ok:true,token,code,slot,door,category,navigationUrl:`${req.headers['x-forwarded-proto']||'https'}://${req.headers.host}/api/ticket?token=${token}`});
  }catch(e){console.error(e);return res.status(500).json({ok:false,error:e.message||'Server error'});}
}
