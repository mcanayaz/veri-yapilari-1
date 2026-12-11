'use strict';
const $=id=>document.getElementById(id);
let data,step=0,timer=null;
function stop(){clearInterval(timer);timer=null;$('play').textContent='▶ Oynat';}
function render(){
  const s=data.steps[step];$('step-count').textContent=`${String(step+1).padStart(2,'0')} / ${String(data.steps.length).padStart(2,'0')}`;$('description').textContent=s.description;
  $('tokens').replaceChildren(...data.tokens.map((t,i)=>{const el=document.createElement('span');el.className='token'+(i===s.index?' active':'');el.textContent=t;return el;}));
  $('stack-view').replaceChildren(...s.stack.slice().reverse().map(t=>{const el=document.createElement('div');el.className='stack-item';el.textContent=t;return el;}).reverse());
  $('output-view').textContent=s.output||'—';$('progress').value=step;$('prev').disabled=step===0;$('next').disabled=step===data.steps.length-1;
}
function run(){stop();try{data=StackEngine.convert($('expression').value,$('source').value,$('target').value);step=0;$('error').textContent='';$('result').textContent=data.result;$('result-label').textContent=$('target').value.toUpperCase()+' ÇIKTISI';$('progress').max=data.steps.length-1;$('trace-body').replaceChildren(...data.steps.map((s,i)=>{const tr=document.createElement('tr');[i+1,s.token,s.stack.join(' · ')||'∅',s.output||'—',s.description].forEach(t=>{const td=document.createElement('td');td.textContent=t;tr.append(td);});return tr;}));['play','progress'].forEach(id=>$(id).disabled=false);render();}catch(e){$('error').textContent=e.message;$('result').textContent='—';$('description').textContent='İfadeyi düzelterek tekrar dönüştür.';$('tokens').replaceChildren();$('stack-view').replaceChildren();$('output-view').textContent='—';$('trace-body').replaceChildren();$('step-count').textContent='—';['prev','next','play','progress'].forEach(id=>$(id).disabled=true);data=null;}}
$('convert').onclick=run;$('expression').onkeydown=e=>{if(e.key==='Enter')run();};
$('prev').onclick=()=>{stop();if(step>0){step--;render();}};$('next').onclick=()=>{stop();if(step<data.steps.length-1){step++;render();}};
$('progress').oninput=()=>{stop();step=Number($('progress').value);render();};
$('play').onclick=()=>{if(timer){stop();return;}if(step===data.steps.length-1)step=0;render();$('play').textContent='Ⅱ Duraklat';timer=setInterval(()=>{if(step<data.steps.length-1){step++;render();}if(step===data.steps.length-1)stop();},1000);};
$('source').onchange=()=>{stop();$('expression').placeholder={infix:'?rn: (A+B)*C veya 12+8/4',postfix:'?rn: A B + C *',prefix:'?rn: * + A B C'}[$('source').value];if($('expression').value.trim())run();};$('target').onchange=()=>{if($('expression').value.trim())run();};
$('clear-expression').onclick=()=>{$('expression').value='';run();$('error').textContent='';$('description').textContent='Kendi ifadeni yaz?p d?n???m? ba?lat.';$('expression').focus();};
$('swap').onclick=()=>{if(!data)return;const old=$('source').value;$('source').value=$('target').value;$('target').value=old;$('expression').value=data.result;run();};
document.querySelectorAll('[data-example]').forEach(b=>b.onclick=()=>{$('source').value='infix';$('expression').value=b.dataset.example;run();if(b.closest('.example-library')){$('expression').focus({preventScroll:true});$('laboratuvar').scrollIntoView({behavior:'smooth'});}});
$('copy').onclick=async()=>{if(!data)return;try{await navigator.clipboard.writeText(data.result);$('copy').textContent='Kopyalandı ✓';setTimeout(()=>$('copy').textContent='Kopyala ↗',1500);}catch{$('error').textContent='Otomatik kopyalama kullanılamıyor. Çıktıyı seçip kopyalayabilirsin.';}};
document.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-answer]').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');$('feedback').textContent=b.dataset.answer==='true'?'Doğru! Önce B C * oluşur; ardından A ile + uygulanır.':'Tekrar dene. Çarpmanın önceliği daha yüksek: önce B ve C birleştirilir.';});
run();
