// One request for the nearby group; conversational history lives only in this tab.
let retryAfter=0;
export function createNpcDialogue({fetcher=fetch}={}){
 const history=[];let epoch=0,queue=Promise.resolve(),pending=0;
 return {clear(){epoch++;history.length=0;},ask(message,nearby,visited,context={}){
  if(Date.now()<retryAfter)return Promise.reject(new Error('Guides resting'));
  if(pending>=2)return Promise.reject(new Error('Conversation busy'));
  pending++;const activeEpoch=epoch;
  const task=queue.then(async()=>{
   if(activeEpoch!==epoch)throw new Error('Conversation cleared');
   if(context.personalise===false)history.length=0;
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),18000);
   try{
    const response=await fetcher('api/npc-phoenix-v2.php',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({message,nearby,visited:context.personalise===false?0:visited,context,history:context.personalise===false?[]:history.slice(-6)}),signal:controller.signal});
    if(!response.ok){
      const delay=Number(response.headers?.get('Retry-After'));
      if(delay>0)retryAfter=Date.now()+Math.min(delay,120)*1000;
      throw new Error('Guides unavailable');
    }
    const data=await response.json();
    if(!data.replies||nearby.some(name=>typeof data.replies[name]!=='string'))throw new Error('Invalid guide reply');
    if(activeEpoch!==epoch)throw new Error('Conversation cleared');
    history.push({role:'user',content:message},{role:'assistant',content:nearby.map(name=>name+': '+data.replies[name]).join('\n').slice(0,600)});history.splice(0,Math.max(0,history.length-6));
    return data.replies;
   }finally{clearTimeout(timer);}
  });
  queue=task.catch(()=>{});return task.finally(()=>pending--);
 }};
}
