(function(root){
const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').toLowerCase();
const numbers={zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90,bir:1,iki:2,uc:3,dort:4,bes:5,alti:6,yedi:7,sekiz:8,dokuz:9,on:10,yirmi:20,otuz:30,kirk:40,elli:50,altmis:60,yetmis:70,seksen:80,doksan:90};
const wordPattern=new RegExp('\\b(?:'+Object.keys(numbers).concat(['hundred','thousand','yuz','bin']).sort((a,b)=>b.length-a.length).join('|')+')(?:[ -]+(?:'+Object.keys(numbers).concat(['hundred','thousand','yuz','bin']).join('|')+'))*\\b','g');
function numericWords(s){s=s.replace(/(hundred|thousand)\s+and\s+/g,'$1 ');return s.replace(wordPattern,phrase=>{let total=0,n=0;for(const w of phrase.split(/[ -]+/)){if(w==='hundred'||w==='yuz')n=(n||1)*100;else if(w==='thousand'||w==='bin'){total+=(n||1)*1000;n=0}else n+=numbers[w]}return String(total+n)})}
function parse(text){
 const raw=String(text||'').slice(0,6000),t=numericWords(fold(raw)),out={fields:{},products:[],uncertain:[]};
 const set=(key,values)=>{values=[...new Set(values.filter(Boolean))];if(values.length===1)out.fields[key]=values[0];else if(values.length>1)out.uncertain.push(key)};
 let values=[];
 for(const r of [/\b(\d{1,6})\s*(?:guests?|people|attendees|participants?|employees?|team members?|kisilik|kisi|davetli)\b/g,/(?:guest count|kisi sayisi)\s*(?:is|of|:)?\s*(\d{1,6})\b/g])for(const m of t.matchAll(r))if(+m[1]>0&&+m[1]<=100000)values.push(m[1]);
 set('guests',values);
 if(/\b\d+\s*(?:to|or|[-–])\s*\d+\s*(?:guests?|people|kisilik|kisi|davetli)\b/.test(t)){delete out.fields.guests;out.uncertain.push('guests')}
 const dates=[];function date(y,m,d){y=+y;m=+m;d=+d;const dt=new Date(Date.UTC(y,m-1,d));if(y>=2026&&y<=2100&&dt.getUTCFullYear()===y&&dt.getUTCMonth()===m-1&&dt.getUTCDate()===d)dates.push(y+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0'))}
 for(const m of t.matchAll(/\b(20\d{2})-(\d{1,2})-(\d{1,2})\b/g))date(m[1],m[2],m[3]);
 const months={january:1,jan:1,ocak:1,february:2,feb:2,subat:2,march:3,mar:3,mart:3,april:4,apr:4,nisan:4,may:5,mayis:5,june:6,jun:6,haziran:6,july:7,jul:7,temmuz:7,august:8,aug:8,agustos:8,september:9,sep:9,sept:9,eylul:9,october:10,oct:10,ekim:10,november:11,nov:11,kasim:11,december:12,dec:12,aralik:12};
 const mon=Object.keys(months).join('|');
 for(const m of t.matchAll(new RegExp('\\b('+mon+')\\s+(\\d{1,2})(?:st|nd|rd|th)?[,]?\\s+(20\\d{2})\\b','g')))date(m[3],months[m[1]],m[2]);
 for(const m of t.matchAll(new RegExp('\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+('+mon+')[,]?\\s+(20\\d{2})\\b','g')))date(m[3],months[m[2]],m[1]);
 for(const m of t.matchAll(/\b(\d{1,2})[/.](\d{1,2})[/.](20\d{2})\b/g)){if(+m[1]>12)date(m[3],m[2],m[1]);else if(+m[2]>12)date(m[3],m[1],m[2]);else out.uncertain.push('date')}
 set('date',dates);if(out.uncertain.includes('date'))delete out.fields.date;
 let budgets=[];
 const amount='([0-9]+(?:,[0-9]{3})*(?:\\.[0-9]{1,2})?)';
 for(const r of [new RegExp('\\$\\s*'+amount,'g'),new RegExp('(?:budget|butce[mizn]*)[^.;\\n$0-9]{0,25}'+amount,'g'),new RegExp(amount+'\\s*(?:dollars?|dolar|usd)\\b','g')])for(const m of t.matchAll(r)){if(+m[1].replace(/,/g,'')>0){let after=t.slice(m.index+m[0].length,m.index+m[0].length+35);budgets.push('$'+m[1].replace(/,/g,'')+(/per (?:guest|person)|kisi basi/.test(after)?' per guest':/total|toplam/.test(after)||/total budget|toplam butce/.test(t.slice(Math.max(0,m.index-20),m.index))?' total':' (basis to confirm)'))}}
 set('budget',budgets);
 const email=raw.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);if(email)out.fields.email=email[0];
 const phone=raw.match(/(?:\+1[ .-]?)?\(?\d{3}\)?[ .-]?\d{3}[ .-]?\d{4}\b/);if(phone)out.fields.phone=phone[0];
 const name=raw.match(/(?:my name is|adım|adim)\s+([^,.;\n]+)/i);if(name){const s=name[1].split(/\s+(?:and|ve|we|my)\s+/i)[0].trim();if(s.split(/\s+/).length<=4)out.fields.customer=s}
 function positive(regex){const m=t.match(regex);if(!m)return false;const preceding=t.slice(Math.max(0,m.index-35),m.index).split(/[,.;]|\band\b|\bve\b/).pop();return !/(?:\bno\b|\bnot\b|don't want|do not want|istemiyoruz|istemiyorum|olmasin)/.test(preceding)}
 const types=[['Gender reveal',/gender reveal|cinsiyet/],['Graduation',/graduation|mezuniyet/],['Anniversary',/anniversary|yildonumu/],['Wedding',/\bwedding\b|\bdugun/],['Engagement',/\bengagement\b|\bnisan toreni\b/],['Birthday',/\bbirthday\b|dogum gun/],['Baby shower',/baby shower/],['Corporate event',/corporate|office|kurumsal|ofis/]];
 set('event',types.filter(([,r])=>positive(r)).map(([label])=>label));
 const products=[['Wedding cake',/wedding cake|dugun pasta/],['Celebration cake',/birthday cake|celebration cake|dogum gunu pasta/],['Chocolate-covered strawberries',/chocolate.covered strawberr|chocolate.dipped strawberr|cikolatali cilek|cikolataya.*cilek/],['Mini cheesecakes',/mini cheesecakes?|cheesecake bites?|cheesecake/],['Mini desserts',/mini desserts?|dessert table|mousse|tartlets?|red velvet|mini tatli|tatli masa/],['Savory bites',/savory|quiche|tuzlu|milfoy/],['Breakfast pastries',/breakfast|croissant|kahvalti|kruvasan/]];
 out.products=products.filter(([,r])=>positive(r)).map(([name])=>name);
 const colors=[['pink',/\bpink\b|pembe/],['gold',/\bgold\b|altin/],['white',/\bwhite\b|beyaz/],['sage green',/sage green|ada ?cayi yesil/],['green',/\bgreen\b|yesil/],['blue',/\bblue\b|mavi/],['ivory',/ivory|fildisi/],['red',/\bred\b|kirmizi/],['purple',/\bpurple\b|\bmor\b/],['rustic',/rustic|rustik/],['floral',/floral|cicekli/]];
 const theme=colors.filter(([,r])=>positive(r)).map(([name])=>name).filter(x=>!(x==='green'&&/sage green|ada ?cayi yesil/.test(t)));if(theme.length)out.fields.theme=theme.join(', ');
 const tiers=t.match(/\b(\d+)\s*(?:tiers?|katli)\b/);if(tiers&&+tiers[1]<=10)out.fields.tiers=tiers[1]+' tiers';
 const venue=raw.match(/(?:venue\s*(?:is|:)|at the venue|mekan(?:ımız|imiz)?\s*[:]?|venue name\s*[:])\s*([^.;\n]+)/i);if(venue)out.fields.venue=venue[1].trim().slice(0,200);
 if(positive(/delivery|deliver|teslimat/)&&positive(/setup|set up|kurulum/))out.fields.service='setup';else if(positive(/delivery|deliver|teslimat/))out.fields.service='delivery';else if(positive(/pick.?up|elden teslim|dukkandan/))out.fields.service='pickup';
 const allergy=raw.split(/[.;\n]/).filter(s=>/allerg|alerji|gluten.free|dairy.free|nut.free|vegan/i.test(s));if(allergy.length)out.fields.allergies=allergy.join('. ').trim().slice(0,300);
 const company=raw.match(/(?:our company is|my company is|company\s*[:]|organization\s*[:]|sirket(?:imiz|im)?\s*[:])\s*([^.;\n]+)/i);if(company)out.fields.company=company[1].trim().slice(0,150);
 if(positive(/weekly|every week|haftalik|her hafta/))out.fields.frequency='weekly';
 else if(positive(/monthly|every month|aylik|her ay/))out.fields.frequency='monthly';
 else if(positive(/one.time|single order|tek sefer/))out.fields.frequency='one-time';
 if(positive(/individual (?:boxes|portions|packaging)|individually (?:boxed|packed)|tek kisilik|kisi basi kutu/))out.fields.packaging='individual';
 else if(positive(/shared trays|sharing trays|shared boxes|ortak tepsi/))out.fields.packaging='shared';
 if(positive(/boxed selections|boxed catering/))out.fields['serving-style']='boxed';
 else if(positive(/dessert table|tatli masasi/))out.fields['serving-style']='dessert-table';
 function timeValue(m){if(!m)return '';let h=+m[1],min=+(m[2]||0),ap=(m[3]||'').toLowerCase();if(ap){if(h<1||h>12)return '';h=h%12+(ap==='pm'?12:0)}if(h>23||min>59)return '';return String(h).padStart(2,'0')+':'+String(min).padStart(2,'0')}
 const ready=t.match(/(?:ready by|ready at|hazir olma saati)\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/);
 if(ready)out.fields['ready-by']=!ready[2]&&!ready[3]&&+ready[1]<=12?ready[1]+' (AM/PM to confirm)':timeValue(ready);
 const starts=t.match(/(?:meeting starts at|meeting begins at|toplanti saati)\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/);
 if(starts&&(starts[2]||starts[3]||+starts[1]>12))out.fields['event-time']=timeValue(starts);
 const flavors=[['Vanilla',/vanilla (?:cake|sponge)|vanilyali kek/],['Chocolate',/chocolate (?:cake|sponge)|cikolatali kek/],['Red velvet',/red velvet cake/],['Lemon',/lemon (?:cake|sponge)|limonlu kek/],['Strawberry',/strawberry (?:cake|sponge)|cilekli kek/],['Oreo',/oreo (?:cake|sponge)/]];
 set('cake-flavor',flavors.filter(([,r])=>positive(r)).map(([name])=>name));
 const fillings=[['Vanilla cream',/vanilla (?:cream )?filling|vanilyali dolgu/],['Chocolate cream',/chocolate (?:cream )?filling|cikolatali dolgu/],['Strawberry',/strawberry filling|cilekli dolgu/],['Raspberry',/raspberry filling|frambuazli dolgu/],['Banana pudding',/banana pudding filling|muzlu puding dolgu/],['Lotus Biscoff',/biscoff filling|biscoff dolgu/]];
 set('cake-filling',fillings.filter(([,r])=>positive(r)).map(([name])=>name));
 return out
}
root.parseEventStory=parse;if(typeof module!=='undefined')module.exports={parseEventStory:parse};
})(typeof window!=='undefined'?window:globalThis);
