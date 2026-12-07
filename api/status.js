import { sb } from './_supabase.js';
export default async function handler(req,res){
  if(req.method!=='GET')return res.status(405).json({ok:false,error:'Method not allowed'});
  try{const rows=await sb('slots?select=slot_id,status&order=slot_id.asc');const slots={};for(const r of rows)slots[r.slot_id]=r.status;return res.status(200).json({ok:true,slots});}
  catch(e){return res.status(500).json({ok:false,error:e.message});}
}
