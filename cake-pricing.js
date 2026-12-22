(function(root){
 function cakeExtras(flavor,ribbon,gold){
  const flavorFee=flavor&&flavor!=='Vanilla'&&flavor!=='Chocolate'?10:0;
  const lines=[];
  if(flavorFee)lines.push(['Flavor upgrade',flavorFee]);
  if(ribbon)lines.push(['Ribbon',15]);
  if(gold)lines.push(['Gold flakes',15]);
  return {lines,total:lines.reduce((total,line)=>total+line[1],0)}
 }
 root.calculateCakeExtras=cakeExtras;
 if(typeof document!=='undefined')root.getSelectedCakeExtras=()=>cakeExtras(document.getElementById('cake-flavor')?.value,document.getElementById('ribbon')?.selectedOptions[0]?.dataset.extra==='15',document.getElementById('gold-flakes')?.selectedOptions[0]?.dataset.extra==='15');
 if(typeof module!=='undefined')module.exports={cakeExtras};
})(typeof window!=='undefined'?window:globalThis);
