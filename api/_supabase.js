export function config(res){
  const url=process.env.SUPABASE_URL;
  const key=process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!url||!key) throw new Error('Environment variable Supabase belum diatur di Vercel.');
  return {url:url.replace(/\/$/,''),key};
}
export async function sb(path, options={}){
  const res=await fetch(`${process.env.SUPABASE_URL.replace(/\/$/,'')}/rest/v1/${path}`,{
    ...options,headers:{apikey:process.env.SUPABASE_SERVICE_ROLE_KEY,Authorization:`Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,'Content-Type':'application/json',...(options.headers||{})}
  });
  const body=await res.text();
  let data; try{data=body?JSON.parse(body):null}catch{data=body}
  if(!res.ok) throw new Error(data?.message||data?.error||`Supabase error ${res.status}`);
  return data;
}
