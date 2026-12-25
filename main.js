const zh=document.documentElement.lang==='zh-TW';
// External websites, email links and explicitly marked research tools request a new tab.
document.querySelectorAll('a[href]:not([download])').forEach(a=>{
 const url=new URL(a.href,document.baseURI);
 const external=a.hasAttribute('data-open-tool') || url.protocol==='mailto:' ||
   (['http:','https:'].includes(url.protocol) && url.origin!==location.origin);
 if(external){
  a.target='_blank';
  a.relList.add('noopener','noreferrer');
 }else{
  a.removeAttribute('target');
  a.relList.remove('noopener','noreferrer');
 }
});
// 夜間閱讀設定
const get=id=>document.getElementById(id);
const theme=get('theme');
function mode(dark){
 document.body.classList.toggle('dark',dark);
 theme.textContent=dark?'☀':'☾';
 theme.setAttribute('aria-pressed',String(dark));
 try{localStorage.setItem('night',dark?'1':'0')}catch{}
}
try{mode(localStorage.getItem('night')==='1')}catch{mode(false)}
theme.onclick=()=>mode(!document.body.classList.contains('dark'));
// 依搜尋文字與三個欄位交叉篩選
if(get('list')){
 const filters=['year','field','kind'];
 function filter(){
 let total=0;
 for(const el of get('list').children){
 el.hidden=!el.textContent.toLowerCase().includes(get('query').value.trim().toLowerCase())||filters.some(k=>get(k).value&&get(k).value!==el.dataset[k]);
 if(!el.hidden)total++;
 }
 get('count').textContent=zh?(total?'共 '+total+' 筆':'查無符合的著作，請更換關鍵字或重設篩選條件。'):total?total+(total===1?' entry':' entries'):'No matches. Try a different keyword or reset the filters.';
 }
 for(const key of [...filters,'query'])get(key).oninput=filter;
 get('reset').onclick=()=>{for(const k of [...filters,'query'])get(k).value='';filter()};
 for(const btn of document.querySelectorAll('[data-copy]'))btn.onclick=async()=>{
 try{await navigator.clipboard.writeText(btn.dataset.copy);btn.textContent=(zh?'已複製':'Copied');setTimeout(()=>btn.textContent=(zh?'複製引用格式':'Copy citation'),1600)}
 catch{let box=btn.parentElement.querySelector('textarea');if(!box){box=document.createElement('textarea');box.readOnly=true;box.setAttribute('aria-label','Citation to copy manually');btn.parentElement.append(box)}box.value=btn.dataset.copy;box.select();btn.textContent=(zh?'請手動複製選取的文字':'Copy selected text manually')}
 };

}
// 互動教材
if(get('size')){
 const update=()=>{let n=Number(get('size').value),r=1200/n;
 get('n').textContent=n;get('bar').style.width=r+'%';
 get('rate').textContent=(zh?'乙班 · 12 / ':'Class B · 12 / ')+n+' = '+Number(r.toFixed(1))+'%';
 get('difference').textContent=zh?(n===20?'兩班答對率相同。':'乙班比甲班'+(n>20?'低':'高')+Number(Math.abs(r-60).toFixed(1))+' 個百分點。'):n===20?'Both classes have the same rate.':'Class B is '+Number(Math.abs(r-60).toFixed(1))+' percentage points '+(n>20?'below':'above')+' Class A.'};
 get('size').oninput=update;update();
 for(const radio of document.querySelectorAll('[name=claim]'))radio.onchange=()=>get('feedback').textContent=zh?['資料只有兩組的平均分數，沒有個別學生的前後測成績，也無法判斷插圖是否造成分數差異。','答對了！82 減去 74 等於 8。學生自行選擇版本，單憑這些資料還無法確定差異的原因。','這是可能的解釋。要檢驗這個推論，還需要學生在活動前的閱讀能力資料。'][radio.value]:['The scores describe groups. We have no individual before-and-after scores, and students chose their own texts.','Correct. Subtracting 74 from 82 gives eight points. Self-selection leaves the reason for that difference open.','That is a possible explanation. We would need a measure of reading ability from before the activity to test it.'][radio.value];
}
