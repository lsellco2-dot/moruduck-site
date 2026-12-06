// 환상코어 소개 페이지의 「소식」 칸: 게임 메시지함과 같은 파일(notices.json)을 읽어 보여 준다.
// 공지를 notices.json 한 곳에만 쓰면 게임과 이 페이지에 함께 뜬다. 언어는 <html lang>(ko · ja · en)을 따른다.
(function(){
  var box=document.getElementById("news-list");
  if(!box) return;
  var lang=document.documentElement.lang||"ko";
  var L={
    ko:{patch:"업데이트", notice:"공지", empty:"아직 올라온 소식이 없습니다.", more:"자세히 보기", android:"Android", ios:"iOS"},
    ja:{patch:"アップデート", notice:"お知らせ", empty:"まだお知らせはありません。", more:"くわしく見る", android:"Android", ios:"iOS"},
    en:{patch:"Update", notice:"Notice", empty:"No news yet.", more:"Read more", android:"Android", ios:"iOS"}
  }[lang]||{};
  function text(t){
    if(typeof t==="string") return t;
    if(!t||typeof t!=="object") return "";
    return t[lang]||t.en||t.ko||"";
  }
  function el(tag,cls,txt){
    var e=document.createElement(tag);
    if(cls) e.className=cls;
    if(txt!=null) e.textContent=txt;
    return e;
  }
  function empty(){ box.textContent=""; box.appendChild(el("p","empty",L.empty)); }
  fetch(box.dataset.src,{cache:"no-store"}).then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(function(data){
    var items=(data&&Array.isArray(data.items)?data.items:[]).filter(function(it){
      if(!it||typeof it!=="object"||it.hidden===true) return false;          // hidden = 게임 알림창 전용
      if(Array.isArray(it.langs)&&it.langs.length&&it.langs.indexOf(lang)<0) return false;
      return text(it.title)!=="";
    });
    items.sort(function(a,b){
      var da=String(a.date||""), db=String(b.date||"");
      if(da!==db) return da>db?-1:1;
      return (b.id|0)-(a.id|0);
    });
    items=items.slice(0,20);
    if(!items.length) return empty();
    box.textContent="";
    items.forEach(function(it,i){
      var d=el("details"); if(i===0) d.open=true;
      var s=el("summary");
      var kind=it.kind==="patch"?"patch":"notice";
      s.appendChild(el("span","kind "+kind,L[kind]));
      s.appendChild(el("span",null,text(it.title)));
      var meta=String(it.date||"").slice(0,10);
      if(it.platform==="android"||it.platform==="ios") meta+=(meta?" · ":"")+L[it.platform];
      if(meta) s.appendChild(el("time",null,meta));
      d.appendChild(s);
      var body=el("p","body",text(it.body));
      if(typeof it.link==="string"&&it.link.indexOf("https://")===0){
        body.appendChild(document.createElement("br"));
        var a=el("a",null,L.more); a.href=it.link; a.target="_blank"; a.rel="noopener";
        body.appendChild(a);
      }
      d.appendChild(body);
      box.appendChild(d);
    });
  }).catch(empty);
})();
