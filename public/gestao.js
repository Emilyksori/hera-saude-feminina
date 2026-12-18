// Cartograma esquemático. Indicadores independentes do diário.
const zones=['Norte','Nordeste','Centro-Oeste','Sudeste','Sul']
const states=[
['AC',0,50,195,'12,169 57,183 116,194 85,211 57,212 52,202 34,209'],
['AM',0,116,128,'12,169 32,141 48,136 56,88 47,72 76,71 85,86 109,78 137,102 173,91 190,141 169,181 155,174 131,175 116,194 57,183'],
['RR',0,137,64,'100,37 121,40 146,26 151,13 161,27 155,54 173,91 137,102 109,78 116,55'],
['RO',0,146,202,'116,194 131,175 155,174 169,181 165,206 181,211 176,234 152,230 137,218 117,211'],
['AP',0,250,63,'216,53 242,54 261,19 270,50 287,66 265,91 250,81'],
['PA',0,224,130,'155,54 179,66 209,59 216,53 250,81 265,91 293,86 319,102 300,139 282,161 270,198 206,194 169,181 190,141 173,91'],
['TO',0,290,198,'282,161 300,139 304,160 310,177 324,205 309,222 274,219 270,198'],
['MA',1,323,135,'319,102 341,116 367,117 358,148 336,157 329,177 310,177 304,160 300,139'],
['PI',1,351,172,'367,117 379,115 372,158 389,176 372,195 349,200 324,205 310,177 329,177 336,157 358,148'],
['CE',1,399,141,'379,115 399,117 426,134 411,156 409,168 389,176 372,158'],
['RN',1,441,145,'426,134 452,137 461,154 430,154 411,156'],
['PB',1,444,164,'411,156 430,154 461,154 464,169 443,172 425,166 409,168'],
['PE',1,418,181,'389,176 409,168 425,166 443,172 464,169 459,186 432,191 408,185 395,191 372,195'],
['AL',1,437,198,'408,185 432,191 459,186 441,208 429,203'],
['SE',1,417,213,'408,185 429,203 441,208 421,226 410,213'],
['BA',1,373,232,'324,205 349,200 372,195 395,191 408,185 410,213 421,226 406,236 399,272 390,299 379,282 371,267 346,261 324,269 316,248 309,222'],
['MT',2,221,232,'169,181 206,194 270,198 274,219 264,243 250,266 239,279 215,271 190,271 190,249 176,234 181,211 165,206'],
['MS',2,234,310,'190,271 215,271 239,279 260,284 274,299 255,333 241,350 227,345 220,327 199,325 194,307'],
['GO',2,284,260,'274,219 309,222 316,248 324,269 312,284 296,280 274,299 260,284 239,279 250,266 264,243'],
['MG',3,340,303,'324,269 346,261 371,267 379,282 390,299 378,321 364,329 334,340 319,325 314,309 274,299 296,280 312,284'],
['ES',3,389,316,'390,299 399,309 387,333 378,321'],
['SP',3,294,336,'274,299 314,309 319,325 334,340 328,349 298,365 284,353 255,350 241,350 255,333'],
['RJ',3,361,342,'334,340 364,329 378,321 387,333 375,346 357,348 328,349'],
['PR',4,265,368,'241,350 255,350 284,353 298,365 286,385 258,379 238,387 223,379 230,363'],
['SC',4,268,394,'238,387 258,379 286,385 284,403 267,413 255,402 232,398'],
['RS',4,235,424,'232,398 255,402 267,413 247,441 219,468 225,449 198,431 210,416'],
['DF',2,305,254,'295,246 314,246 314,262 295,262']]
const indicators=['Dor com impacto na rotina','Dificuldade de acesso a absorventes','Gestantes em acompanhamento','Dificuldade de acesso a consultas','Absorventes distribuídos','Demanda por ginecologia']
const palette=['#e5f4f1','#b9e3dc','#80c9bc','#469d94','#19716d','#124950']
let geoChoice='SP',metric=0,periodIndex=2,compare='MG'
function stats(code,p){
 if(code==='Sorocaba')return [12480,2148,863,1205,3412,8760,1624].map((v,i)=>Math.round(v*[.84+i*.009,.93-i*.004,1][p]))
 let idx=states.findIndex(a=>a[0]===code)
 if(idx<0){let rows=states.filter(a=>code==='Brasil'||zones[a[1]]===code).map(x=>stats(x[0],p));return Array.from({length:7},(_,i)=>rows.reduce((n,r)=>n+r[i],0))}
 let n=Math.round((code==='SP'?183400:8600+(idx*9761)%50000)*[.87,.94,1][p])
 return [n,...[8,4,5,10,30,7].map((v,j)=>Math.round(n*(v+((idx*7+5*j+p*(idx%4+1))%19)*(j===4?3:1))/100))]
}
function rate(code,p=periodIndex){let r=stats(code,p);return r[metric+1]*100/r[0]}
function heatMap(){
 let vals=states.map(a=>rate(a[0])),lo=Math.min(...vals),hi=Math.max(...vals)
 return '<svg class="br" viewBox="0 0 475 480" aria-label="Mapa esquemático do Brasil por unidade federativa">'+states.map(([uf,z,x,y,poly],i)=>{let c=Math.floor((vals[i]-lo)/(hi-lo||1)*5),sel=geoChoice===uf||zones[z]===geoChoice||geoChoice==='Sorocaba'&&uf==='SP';return '<g tabindex="0" role="button" aria-label="'+uf+' '+vals[i].toFixed(1)+' por cem" onclick="selectUF('+i+')" onkeydown="if(event.key===&quot;Enter&quot;)selectUF('+i+')"><title>'+uf+' · '+num(stats(uf,periodIndex)[metric+1])+'</title><polygon points="'+poly+'" stroke="white" stroke-linejoin="round" stroke-width="1.7" fill="'+(sel?'#be2362':palette[c])+'"/><text x="'+x+'" y="'+y+'" text-anchor="middle" dominant-baseline="middle" fill="'+(sel||c>=3?'white':'#154448')+'">'+uf+'</text></g>'}).join('')+'</svg><div class="between"><small>'+lo.toFixed(1).replace('.',',')+'</small><div class="heat">'+palette.map(c=>'<i style="background:'+c+'"></i>').join('')+'</div><small>'+hi.toFixed(1).replace('.',',')+'</small></div><small>Por 100 participantes · Rosa indica a seleção. Limites esquemáticos, sem escala. A legenda varia por período e indicador.</small>'
}
function selectUF(i){geoChoice=states[i][0];if(geoChoice===compare)compare='Brasil';render()}
function changePeriod(i){periodIndex=i;render()}
function management(){
 document.body.dataset.theme=2
 $('header').innerHTML='<div class="bar">'+btn(logo+'HERA','go(0)','brand')+'<span class="tag">Dados simulados</span>'+btn('Voltar ao app','go(0)','pill',0)+'</div>'
 let all=['Brasil',...zones,...states.map(x=>x[0]).sort(),'Sorocaba'],r=stats(geoChoice,periodIndex),periods=['1º tri','2º tri','3º tri']
 let selector=(t,values,v,fn)=>sel(t,'sort',values,v).replace('<select','<select onchange="'+fn+';render()"')
 main.innerHTML=title('HERA Insights','Painel de gestão · Cenário fictício de 2026',tabs(periods,periodIndex,'changePeriod'))+'<div class="stack home"><div class="filters">'+selector('Território',all,geoChoice,'geoChoice=this.value')+selector('Indicador',indicators,indicators[metric],'metric=this.selectedIndex')+selector('Comparar com',all,compare,'compare=this.value')+'</div><div class="grid viz">'+card('<div class="between wrap"><h2>Brasil por estado</h2>'+link('Ver Sorocaba','sorocaba()')+'</div><p>'+indicators[metric]+'</p>'+heatMap())+'<div class="stack">'+card('<span class="kicker">'+geoChoice+' · '+periods[periodIndex]+' de 2026</span><h2 class="big">'+num(r[0])+' participantes</h2><div class="pair">'+indicators.map((v,i)=>btn('<b>'+num(r[i+1])+'</b><span>'+v+'</span>','selectMetric('+i+')','stat '+(metric===i?'sel':''))).join('')+'</div>')+card('<h2>Evolução trimestral</h2><small>'+geoChoice+' · '+indicators[metric]+'</small>'+bars(periods.map((x,i)=>[x,stats(geoChoice,i)[metric+1]])))+'</div></div><div class="grid">'+card('<h2>Comparação por 100 participantes</h2><p>'+indicators[metric]+'</p>'+[geoChoice,compare].map(x=>'<div><div class="between"><b>'+x+'</b>'+rate(x).toFixed(1).replace('.',',')+'</div><progress value="'+rate(x)+'" max="100"></progress></div>').join(''))+card('<h2>Planejamento de campanha</h2><p>'+['Roda de conversa sobre dor e impacto no trabalho','Orientação para acesso ao Programa Dignidade Menstrual','Grupo de apoio ao pré-natal','Mutirão de orientação sobre acesso à UBS','Acompanhamento da distribuição de absorventes','Orientação sobre acompanhamento ginecológico na atenção primária'][metric]+'</p><small>Proposta ilustrativa para '+geoChoice+'. Valide prioridades com a equipe e a comunidade.</small>'+btn('Exportar cenário CSV','exportStats()','pill'))+'</div><p class="mut">Base sintética independente do diário. Os indicadores podem se sobrepor. Sorocaba é um recorte simulado de SP. Os números não representam prevalência, filas reais ou dados oficiais do SUS.</p></div>'
}
function selectMetric(i){metric=i;render()}
function sorocaba(){geoChoice='Sorocaba';compare='SP';render()}
function exportStats(){let rows=[['Território','Trimestre 2026','Participantes',...indicators],...[...new Set([geoChoice,compare,...states.map(a=>a[0])])].map(x=>[x,periodIndex+1,...stats(x,periodIndex)])];let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.join(';')).join('\r\n')],{type:'text/csv'}));a.download='HERA_cenario_ficticio.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)}
render()

