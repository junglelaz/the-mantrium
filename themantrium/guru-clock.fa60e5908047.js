export function localInstants(date,time,zone){
 const [y,m,d]=date.split('-').map(Number),[hh,mm]=time.split(':').map(Number),wall=Date.UTC(y,m-1,d,hh,mm);
 if(!Number.isFinite(wall)||new Date(wall).toISOString().slice(0,10)!==date||hh>23||mm>59)throw Error('Check the date and time.');
 const format=new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
 const local=stamp=>{const p=Object.fromEntries(format.formatToParts(new Date(stamp)).map(v=>[v.type,v.value]));return Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute,+p.second);};
 const offsets=new Set([-370,-180,-2,-1,0,1,2,180,370].map(days=>{const t=wall+days*86400000;return local(t)-t;}));
 return [...offsets].map(offset=>wall-offset).filter(t=>local(t)===wall).sort((a,b)=>a-b);
}
