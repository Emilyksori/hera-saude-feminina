const categories=['Exame','Receita','Encaminhamento','Solicitação de exame','Documento de consulta']
let readJob=0
function captureDoc(){pop('HERA Vision','<p>Fotografe ou escolha uma imagem de demonstração com texto impresso. A leitura acontece no navegador. Não use documentos reais.</p><label class="pill">Usar câmera<input type="file" accept="image/*" capture="environment" onchange="imageInput(this)"></label><label>Escolher imagem<input type="file" accept="image/*" onchange="imageInput(this)"></label><small>O reconhecimento pode errar acentos, nomes, unidades e números. Revise antes de salvar. A foto não é salva na linha do tempo.</small><h3>Testar sem câmera</h3>'+btn('Ler encaminhamento de exemplo','samplePhoto()','btn',14)+btn('Laudo com valor ambíguo','scan(1)','pill')+link('Cadastrar manualmente','reviewPhoto()'))}
function samplePhoto(){let c=document.createElement('canvas');c.width=1050;c.height=470;let h=c.getContext('2d');h.fillStyle='white';h.fillRect(0,0,1050,470);h.fillStyle='#383045';h.font='bold 36px Arial';h.fillText('ENCAMINHAMENTO',50,75);h.font='32px Arial';['Data: 10/12/2026','Especialidade: Ginecologia','Motivo: dor recorrente em tres ciclos.','Levar exames anteriores e diario de sintomas.','HERA  |  DOCUMENTO FICTICIO'].forEach((l,i)=>h.fillText(l,50,150+i*65));recognize(c)}
async function imageInput(el){let f=el.files[0];if(!f)return;try{let im=await createImageBitmap(f),c=document.createElement('canvas'),scale=Math.min(1800/Math.max(im.width,im.height),2);c.width=im.width*scale;c.height=im.height*scale;let h=c.getContext('2d');h.fillStyle='white';h.fillRect(0,0,c.width,c.height);h.drawImage(im,0,0,c.width,c.height);im.close();recognize(c)}catch{pop('Não consegui abrir a imagem','<p>Escolha uma foto JPEG ou PNG nítida.</p>'+btn('Tentar de novo','captureDoc()')+link('Digitar dados','reviewPhoto()'))}}
function loadVision(){if(window.Tesseract)return Promise.resolve();return new Promise((yes,no)=>{let script=document.createElement('script');script.src='ocr/tesseract.min.js';script.onload=yes;script.onerror=no;document.head.append(script)})}
async function recognize(canvas){
 const job=++readJob
 pop('Lendo o documento','<div id="reading" class="stack"><progress></progress><p>Carregando o leitor local…</p></div>'+link('Continuar manualmente','reviewPhoto()'))
 let worker,alive=()=>job===readJob&&dlg.open&&$('#reading')
 try{
 await loadVision()
 let base=new URL('ocr/',location.href).href
 let timeout=new Promise((_,reject)=>setTimeout(()=>reject('timeout'),45000))
 worker=await Promise.race([Tesseract.createWorker('eng',1,{workerPath:base+'worker.min.js',workerBlobURL:false,corePath:base+'tesseract-core-lstm.js',langPath:base,gzip:false,cacheMethod:'none',logger:m=>{if(alive()&&m.status==='recognizing text')$('#reading p').textContent='Lendo texto · '+Math.round(100*m.progress)+'%'}}),timeout])
 if(!alive())return
 let {data}=await Promise.race([worker.recognize(canvas),timeout])
 if(!data.text.trim())throw Error()
 if(alive())reviewPhoto(data.text,canvas,data.confidence)
 }catch{if(alive())reviewPhoto('',canvas,0)}finally{worker?.terminate()}
}
function reviewPhoto(raw='',canvas=null,confidence=0){
 readJob++
 let text=clean(raw),kind=/encaminh/.test(text)?2:/receita|prescri/.test(text)?1:/solicita/.test(text)?3:/consulta/.test(text)?4:0
 let date=raw.match(/(\d\d)[./-](\d\d)[./-](20\d\d)/),name=raw.match(/(?:especialidade|exame|medicamento)\s*[:\-]\s*([^\n]+)/i)?.[1]||'',d=date?[date[3],date[2],date[1]].join('-'):''
 pop('Revisar documento',(canvas?'<div id="paper"></div><small>'+(raw?(confidence<80?'Leitura incerta. ':'')+'Compare cada campo com a imagem original.':'Não foi possível extrair o texto. Preencha os campos abaixo.')+'</small>':'')+form(sel('Tipo de documento','category',categories,categories[kind])+field('Título ou especialidade','name',name.slice(0,55),'text','required maxlength="55"')+field('Data do documento','date',d,'date','required max="'+today+'"')+'<label>Texto revisado<textarea rows="6" name="text" required maxlength="2400">'+esc(raw.slice(0,2400))+'</textarea></label><label class="row"><input type="checkbox" required>Conferi os dados fictícios e corrigi os erros.</label>','storeDoc','Salvar na linha do tempo'))
 if(canvas){canvas.className='frame';$('#paper').append(canvas)}
}
function storeDoc(x){s.docs.push(x);historyTab=0;finish('Documento salvo')}
function openDoc(i){let d=s.docs[i];pop(esc(d.name),'<b>'+d.category+' · '+fmt(d.date)+'</b><p style="white-space:pre-wrap">'+esc(d.text)+'</p>'+btn('Criar acompanhamento','trackDocument('+i+')')+link('Excluir documento','removeDoc('+i+')'))}
function trackDocument(i){trackForm();let d=s.docs[i];dlg.querySelector('[name=name]').value=d.name;dlg.querySelector('[name=kind]').value=d.category==='Encaminhamento'?'Encaminhamento':d.category.includes('xame')?'Exame':'Consulta';dlg.querySelector('[name=status]').value='Aguardando'}
function removeDoc(i){if(confirm('Remover este documento fictício?')){s.docs.splice(i,1);finish('Documento removido')}}

