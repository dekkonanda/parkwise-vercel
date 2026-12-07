import { sb } from './_supabase.js';
export default async function handler(req,res){
  if(req.method!=='POST')return res.status(405).json({ok:false,error:'Method not allowed'});
  if(!process.env.SENSOR_API_KEY||req.headers['x-sensor-key']!==process.env.SENSOR_API_KEY)return res.status(401).json({ok:false,error:'Unauthorized'});
  try{
    const {slots}=req.body||{}; if(!slots||typeof slots!=='object')return res.status(400).json({ok:false,error:'Payload slots wajib diisi.'});
    const allowed=['A1','A2','A3','A4'];
    for(const id of allowed){if(['free','occupied','fault'].includes(slots[id]))await sb(`slots?slot_id=eq.${id}`,{method:'PATCH',body:JSON.stringify({status:slots[id],updated_at:new Date().toISOString()}),headers:{Prefer:'return=minimal'}})}
    return res.status(200).json({ok:true});
  }catch(e){return res.status(500).json({ok:false,error:e.message});}
}
