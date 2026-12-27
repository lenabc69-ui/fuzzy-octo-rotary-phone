// Turns the check-in into green, orange or red.
export function assess({sleep=null,quality=null,mood=null,energy=null,soreness=0,pain=0,ill=false}={}){
  const low=[];
  if(sleep!=null&&sleep<6)low.push('short night');
  if(quality!=null&&quality<=2)low.push('poor sleep');
  if(energy!=null&&energy<=2)low.push('low energy');
  if(soreness>=2)low.push('very sore');
  if(pain===1)low.push('mild joint pain');
  const choice=mood!=null&&mood<=2;
  if(pain>=2)return {light:'red',reasons:['strong joint pain'],choice};
  if(ill)return {light:'red',reasons:['feeling ill'],choice};
  if(sleep!=null&&sleep<5)return {light:'red',reasons:['under 5 hours of sleep'],choice};
  if(low.length>=3)return {light:'red',reasons:low,choice};
  return {light:low.length?'orange':'green',reasons:low,choice};
}
