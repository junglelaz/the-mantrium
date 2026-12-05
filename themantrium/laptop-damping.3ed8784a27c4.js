// Exact critically damped response to one target sample. A reversal changes
// acceleration while keeping the current position and velocity.
export function motionAxis(initial=NaN){
 return {value:initial,velocity:0};
}
export function resetAxis(axis,value){
 axis.velocity=0;
 return axis.value=value;
}
export function followAxis(axis,target,seconds,rate,precision){
 if(!Number.isFinite(axis.value))return resetAxis(axis,target);
 if(axis.value===target && axis.velocity===0)return target;
 const dt=Math.min(1/24,Math.max(0,seconds));
 const offset=axis.value-target, impulse=axis.velocity+rate*offset;
 const decay=Math.exp(-rate*dt);
 axis.value=target+(offset+impulse*dt)*decay;
 axis.velocity=(axis.velocity-rate*impulse*dt)*decay;
 if(Math.abs(axis.value-target)<precision && Math.abs(axis.velocity)<precision*rate){
  return resetAxis(axis,target);
 }
 return axis.value;
}
