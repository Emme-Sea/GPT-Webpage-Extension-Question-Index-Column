// ==UserScript==
// @name         ChatGPT Question Sidebar
// @namespace    user/chatgpt-question-navigator
// @version      0.3
// @description  在 ChatGPT 页面右侧显示问题索引侧边栏，支持点击定位、收起展开、主题切换；保留主页面滚动条。
// @author       GPT
// @match        https://chat.openai.com/*
// @match        https://chatgpt.com/*
// @grant        none
// @run-at       document-end
// ==/UserScript==

(function() {
  'use strict';

  const SIDEBAR_ID = 'cg_qindex_sidebar';

  // 获取用户提问
  function getQuestions(){
    const nodes = document.querySelectorAll('[data-message-author-role="user"]');
    return Array.from(nodes).map(n => {
      return {
        text: n.innerText.trim().slice(0,50).replace(/\s+/g,' '),
        el: n
      };
    });
  }

  // 创建侧边栏
  function ensureSidebar(){
    if(document.getElementById(SIDEBAR_ID)) return document.getElementById(SIDEBAR_ID);
    const side = document.createElement('div');
    side.id = SIDEBAR_ID;
    side.style.cssText = `
      position:fixed;
      right:0; top:0;
      width:320px; height:100vh;
      background:#f7f7f7;
      border-left:1px solid #ccc;
      font-size:14px; color:#333;
      z-index:99999;
      display:flex; flex-direction:column;
    `;

    side.innerHTML = `
      <div id="cg_qindex_header" style="padding:4px; background:#eee; display:flex; align-items:center;">
        <button id="cg_qindex_toggle" style="margin-right:8px;">⇔</button>
        <button id="cg_qindex_theme" style="margin-right:8px;">🌙</button>
      </div>
      <div id="cg_qindex_list" style="flex:1; overflow-y:auto; padding:4px;"></div>
    `;
    document.body.appendChild(side);

    // 给主体留出右边距，保留滚动条
    document.body.style.marginRight = '320px';

    // 收起/展开逻辑
    const toggle = side.querySelector('#cg_qindex_toggle');
    let collapsed = false;
    toggle.addEventListener('click', ()=>{
      collapsed = !collapsed;
      if(collapsed){
        side.style.width = '36px';
        document.body.style.marginRight = '36px';
        side.querySelector('#cg_qindex_list').style.display='none';
        side.querySelector('#cg_qindex_theme').style.display='none';
      } else {
        side.style.width = '320px';
        document.body.style.marginRight = '320px';
        side.querySelector('#cg_qindex_list').style.display='';
        side.querySelector('#cg_qindex_theme').style.display='';
      }
    });

    // === 主题切换 ===
    let darkMode = false;
    function applyTheme(){
      const header = side.querySelector('#cg_qindex_header');
      const list   = side.querySelector('#cg_qindex_list');

      if(darkMode){
        side.style.background = '#111';
        side.style.color = '#eee';
        header.style.background = '#222';
        list.style.background = '#111';
      } else {
        side.style.background = '#f7f7f7';
        side.style.color = '#333';
        header.style.background = '#eee';
        list.style.background = '#f7f7f7';
      }
    }
    const themeBtn = side.querySelector('#cg_qindex_theme');
    themeBtn.addEventListener('click', ()=>{
      darkMode = !darkMode;
      applyTheme();
    });
    applyTheme(); // 初始化主题

    return side;
  }

  // 渲染列表
  let lastSignature = '';
  function renderList(){
    const qs = getQuestions();
    const sig = qs.map(q=>q.text).join('|');
    if(sig === lastSignature) return; // 无变更不刷新
    lastSignature = sig;

    const side = ensureSidebar();
    const list = side.querySelector('#cg_qindex_list');

    const prevScroll = list.scrollTop; // 保存滚动位置
    list.innerHTML = '';
    qs.forEach((q,i)=>{
      const item = document.createElement('div');
      item.textContent = `${i+1}. ${q.text}`;
      item.style.cssText = 'padding:2px 4px; margin:2px 0; cursor:pointer; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;';
      item.addEventListener('click', e=>{
        e.preventDefault();
        e.stopPropagation();
        q.el.scrollIntoView({behavior:'smooth', block:'center'});
        q.el.style.outline = '2px solid orange';
        setTimeout(()=>q.el.style.outline='',2000);
      });
      list.appendChild(item);
    });
    list.scrollTop = prevScroll; // 恢复滚动位置
  }

  // 监听 DOM 变化
  function observe(){
    const target = document.querySelector('main') || document.body;
    const observer = new MutationObserver(()=>{
      renderList();
    });
    observer.observe(target, {childList:true, subtree:true});
  }

  // 初始化
  function init(){
    ensureSidebar();
    observe();
    renderList();
  }

  window.addEventListener('load', init);
})();
