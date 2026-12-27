// Dates are plain 'YYYY-MM-DD' text, so clock changes and time zones cannot shift them.
const num=s=>{const [y,m,d]=s.split('-').map(Number);return Date.UTC(y,m-1,d)/864e5};
const str=n=>new Date(n*864e5).toISOString().slice(0,10);
const DAYS=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],MONTHS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
export const addDays=(s,n)=>str(num(s)+n);
export const diffDays=(a,b)=>num(b)-num(a);
export const weekday=s=>(num(s)+3)%7; // Monday is 0
export const mondayOf=s=>addDays(s,-weekday(s));
export const isoToday=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export const dayName=s=>DAYS[weekday(s)];
export const niceDate=s=>{const [,m,d]=s.split('-').map(Number);return `${dayName(s)} ${d} ${MONTHS[m-1]}`};
const FULL=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
export const MONTH_NAMES=['January','February','March','April','May','June','July','August','September','October','November','December'];
export const longDay=s=>{const [,m,d]=s.split('-').map(Number);return `${FULL[weekday(s)]} ${d} ${MONTH_NAMES[m-1]}`};
export const longDate=s=>`${longDay(s)} ${s.slice(0,4)}`;
