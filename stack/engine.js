(function(root){
  'use strict';
  const precedence={'+':1,'-':1,'*':2,'/':2,'^':3};
  const operator=t=>Object.hasOwn(precedence,t);
  const operand=t=>/^(?:[A-Za-z_][A-Za-z_0-9]*|\d+(?:\.\d+)?)$/.test(t);
  function tokenize(value,mode){
    value=value.trim();
    if(!value)throw Error('Önce bir ifade yaz.');
    if(mode!=='infix'){
      // Compact notation is unambiguous only for single-character operands.
      const tokens=/\s/.test(value)?value.split(/\s+/):(/^[A-Za-z0-9+*/^\-]+$/.test(value)&&/[+*/^\-]/.test(value)?[...value]:[value]);
      if(tokens.some(t=>!operator(t)&&!operand(t)))throw Error('Geçersiz sembol. Operandları ve operatörleri boşlukla ayır.');
      return tokens;
    }
    const tokens=value.match(/[A-Za-z_][A-Za-z_0-9]*|\d+(?:\.\d+)?|[()+*/^\-]/g)||[];
    if(tokens.join('')!==value.replace(/\s/g,''))throw Error('Desteklenmeyen sembol. + - * / ^ ve parantez kullan.');
    return tokens;
  }
  const leaf=t=>({value:t});
  const node=(op,left,right)=>({value:op,left,right});
  function format(n,mode){if(!n.left)return n.value;const a=format(n.left,mode),b=format(n.right,mode);return mode==='prefix'?`${n.value} ${a} ${b}`:mode==='postfix'?`${a} ${b} ${n.value}`:`(${a} ${n.value} ${b})`;}
  function convert(value,source,target){
    const tokens=tokenize(value,source),steps=[];let tree;
    function record(index,token,stack,output,description){steps.push({index,token,stack:[...stack],output,description});}
    if(source==='infix'){
      const ops=[],out=[];let needOperand=true;
      tokens.forEach((t,i)=>{
        if(operand(t)){if(!needOperand)throw Error('İki operand arasında bir operatör olmalı.');out.push(t);needOperand=false;record(i,t,ops,out.join(' '),`${t} bir operand: doğrudan çıktıya eklenir.`);}
        else if(t==='('){if(!needOperand)throw Error('Parantezden önce bir operatör olmalı.');ops.push(t);record(i,t,ops,out.join(' '),'Açılan parantez yığına eklenir.');}
        else if(t===')'){
          if(needOperand)throw Error('Kapanan parantezden önce bir operand bekleniyor.');
          while(ops.length&&ops.at(-1)!=='('){const op=ops.pop();out.push(op);record(i,t,ops,out.join(' '),`${op} yığından çıkarılıp çıktıya eklenir.`);}
          if(ops.pop()!=='(')throw Error('Parantezler eşleşmiyor.');record(i,t,ops,out.join(' '),'Eşleşen parantez kaldırılır; parantezler çıktıya yazılmaz.');
        }else{
          if(needOperand)throw Error('Operatörden önce bir operand bekleniyor. Tekli eksi desteklenmiyor.');
          while(ops.length&&operator(ops.at(-1))&&(precedence[ops.at(-1)]>precedence[t]||(precedence[ops.at(-1)]===precedence[t]&&t!=='^'))){const op=ops.pop();out.push(op);record(i,t,ops,out.join(' '),`${op}, öncelik ve birleşme yönüne göre çıktıya aktarılır.`);}
          ops.push(t);needOperand=true;record(i,t,ops,out.join(' '),`${t} operatörü yığına eklenir.`);
        }
      });
      if(needOperand)throw Error('İfade bir operand ile bitmeli.');
      while(ops.length){const op=ops.pop();if(op==='(')throw Error('Parantezler eşleşmiyor.');out.push(op);record(tokens.length,'—',ops,out.join(' '),`Okuma tamamlandı: ${op} yığından çıktıya aktarılır.`);}
      const nodes=[];out.forEach(t=>{if(operand(t))nodes.push(leaf(t));else{const b=nodes.pop(),a=nodes.pop();nodes.push(node(t,a,b));}});tree=nodes[0];
    }else{
      const stack=[],indices=tokens.map((_,i)=>i);if(source==='prefix')indices.reverse();
      indices.forEach(i=>{const t=tokens[i];if(operand(t))stack.push(leaf(t));else{if(stack.length<2)throw Error(`${t} operatörü için yığında iki operand bulunmalı.`);const first=stack.pop(),second=stack.pop();stack.push(source==='prefix'?node(t,first,second):node(t,second,first));}record(i,t,stack.map(n=>format(n,target)),stack.map(n=>format(n,target)).join('  |  '),operand(t)?`${t} operandı yığına eklenir.`:`${t}: iki alt ifade yığından alınır, birleştirilir ve tekrar eklenir.`);});
      if(stack.length!==1)throw Error('İfadede fazla operand var; operatör sayısını kontrol et.');tree=stack[0];
    }
    const result=format(tree,target);
    record(tokens.length,'—',[],result,source==='infix'&&target!=='postfix'?'Postfix adımlarından oluşan ifade ağacı hedef sırayla okunur. Dönüşüm tamamlandı.':'Dönüşüm tamamlandı.');
    return {tokens,steps,result};
  }
  root.StackEngine={convert};if(typeof module!=='undefined')module.exports=root.StackEngine;
})(typeof window!=='undefined'?window:globalThis);
