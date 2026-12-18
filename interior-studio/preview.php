<?php
declare(strict_types=1);
require __DIR__.'/core.php';sessionStart();
try {
owner(); $key=$_GET['key']??'';$l=layouts()[$key]??null;check((bool)$l,'Unknown interior.',404);
$b=baseline($l['path']);$html=$b['html'];
preg_match_all('~<link\b[^>]*rel="stylesheet"[^>]*>|<style\b[^>]*>.*?</style>~is',$html,$styles);
preg_match_all('~<script>(.*?)</script>~s',$html,$scripts);
$cta='';foreach($scripts[1] as $script)if(strpos($script,'function addContactButton(')!==false)$cta=$script;
?><!doctype html><html><head><base href="/themantrium/"><meta name="viewport" content="width=device-width,initial-scale=1"><script type="importmap"><?=jsonOut($b['map'])?></script><?=implode("\n",$styles[0])?><style>
html,body{margin:0;background:#111b20!important}.temple-toolbar,.temple-exit-label,.reading-progress{display:none!important}#temple-pages:not([hidden]){visibility:visible!important;opacity:1!important}.studio-selected{outline:2px solid #b7d9cd!important;outline-offset:-3px}.pedestal-choice{pointer-events:auto!important}.chapter{opacity:1!important}.pedestal-ui .pedestal-labels{pointer-events:auto}.studio-error{color:white;padding:2rem}
</style></head><body><button id="contact-toggle" hidden></button><script><?=$cta?></script><script type="module">
try{
 const {createTemplePages}=await import('./temple-pages-fluid248.js');
 const room=<?=jsonOut($l['room'])?>, item=<?=jsonOut($l['item'])?>;
 const pages=createTemplePages({leave(){},select(){}});
 const render=()=>{pages.reset();pages.update(room,true);if(item!==null){pages.openPage(item);pages.setInputReady(true);}};
 render();
 parent.dispatchEvent(new CustomEvent('studio-preview',{detail:{frame:window,render,room,item,key:<?=jsonOut($key)?>}}));
}catch(e){const p=document.createElement('p');p.className='studio-error';p.textContent='Preview unavailable: '+e.message;document.body.append(p);parent.dispatchEvent(new CustomEvent('studio-error',{detail:e.message}));}
</script></body></html>
<?php }catch(Throwable $e){http_response_code($e->getCode()===401?401:400);echo h($e->getMessage());}
