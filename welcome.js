(()=>{
'use strict';
const key="denken4423-welcome-hidden";
const hidden=()=>{try{return localStorage.getItem(key)==='1'}catch{return false}};
const dialog=document.createElement('dialog');dialog.className='welcome-dialog';dialog.setAttribute('aria-label','ゲーム紹介');
dialog.innerHTML=`<div class="welcome-inner"><img src="assets/guide/welcome.webp" alt="電験三種 公式マスター。全4科目998問。勉強でキャラクターが進化。iPhoneはSafariの共有からホーム画面に追加。AndroidはChromeのメニューからホーム画面に追加またはインストール。"><div class="welcome-controls"><label><input type="checkbox" id="welcome-hide"> 次回から表示しない</label><button type="button" id="welcome-start">勉強をはじめる！ ›</button></div><p id="welcome-error" role="status"></p></div>`;document.body.append(dialog);
const check=dialog.querySelector('#welcome-hide'),error=dialog.querySelector('#welcome-error');
function open(){check.checked=hidden();error.textContent='';if(!dialog.open){dialog.showModal();dialog.scrollTop=0;}}
check.addEventListener('change',()=>{try{if(check.checked)localStorage.setItem(key,'1');else localStorage.removeItem(key);error.textContent=''}catch{error.textContent='設定を保存できませんでした。'}});
dialog.querySelector('#welcome-start').addEventListener('click',()=>dialog.close());
dialog.addEventListener('cancel',e=>{e.preventDefault();dialog.close()});
document.addEventListener('click',e=>{if(e.target.closest('[data-act="welcome"]')){e.preventDefault();e.stopImmediatePropagation();open()}},true);
if(!hidden())open();
})();
