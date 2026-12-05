<?php
declare(strict_types=1);
require __DIR__.'/core.php';
sessionStart();
$mailboxes=[
 'gmail'=>['label'=>'Gmail','address'=>'laszlovanleeuwen@gmail.com'],
 'mantrium'=>['label'=>'Mantrium','address'=>OWNER_EMAIL]
];
// An already-open sign-in form from the previous version targets the original inbox.
$mailbox=$_POST['mailbox']??($_SERVER['REQUEST_METHOD']==='POST'?'mantrium':'gmail');
$message='';
try{
 if($_SERVER['REQUEST_METHOD']==='POST'){
   csrf();$action=$_POST['action']??'';
   if($action==='logout'){$_SESSION=[];session_regenerate_id(true);header('Location: ./');exit;}
   locked(function()use($action,$mailboxes,$mailbox,&$message){
     $file=PRIVATE_DIR.'/login.json';$s=is_file($file)?json_decode(readfileStrict($file),true):[];
     $now=time();
     $s['attempts']=array_values(array_filter($s['attempts']??[],function($t)use($now){return $t>$now-600;}));
     if($action==='send'){
       check(is_string($mailbox)&&isset($mailboxes[$mailbox]),'Choose a sign-in inbox.');
       $destination=$mailboxes[$mailbox];
       check($now-($s['sent']??0)>=90,'A code was requested recently. Try again in a moment.',429);
       $code=(string)random_int(10000000,99999999);
       check(mail($destination['address'],'Your Mantrium Studio sign-in code',"Your Interior Studio sign-in code is ".$code.". It expires in 10 minutes.",'From: Mantrium Studio <ascend@mantrium.io>'),'Email delivery is unavailable. Use the private hosting sign-in code.',503);
       $s['hash']=password_hash($code,PASSWORD_DEFAULT);$s['sent']=$now;
       $message='Check your '.$destination['label'].' inbox for the sign-in code.';
     }else{
       check($action==='verify'&&count($s['attempts'])<12,'Try again in ten minutes.',429);
       $value=trim((string)($_POST['code']??''));check(strlen($value)<=160,'Invalid code.');
       $recovery=PRIVATE_DIR.'/hosting-sign-in.txt';
       $host=is_file($recovery)&&hash_equals(trim(readfileStrict($recovery)),$value);
       $email=isset($s['hash'])&&$now-($s['sent']??0)<600&&password_verify($value,$s['hash']);
       if(!$host&&!$email){$s['attempts'][]=$now;atomic($file,jsonOut($s));throw new RuntimeException('That code is incorrect or has expired.');}
       if($host)atomic($recovery,bin2hex(random_bytes(24))."\n");
       unset($s['hash']);$s['attempts']=[];session_regenerate_id(true);$_SESSION['owner']=true;$_SESSION['active']=$now;$_SESSION['csrf']=bin2hex(random_bytes(24));
     }
     atomic($file,jsonOut($s));
   });
   if(!empty($_SESSION['owner'])){header('Location: ./');exit;}
 }
}catch(Throwable $err){$message=$err->getMessage();}
$t=h($_SESSION['csrf']);
?><!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="studio-token" content="<?=$t?>"><title>Interior Studio · Mantrium</title><link rel="stylesheet" href="studio.css?v=4"></head><body>
<?php if(empty($_SESSION['owner'])): ?>
<main class="login"><div class="wordmark">M A N T R I U M</div><h1>Interior Studio</h1><p>Sign in to edit the temple interiors.</p><form method="post"><input type="hidden" name="csrf" value="<?=$t?>"><label>Send sign-in code to<select name="mailbox"><?php foreach($mailboxes as $id=>$inbox): ?><option value="<?=h($id)?>"<?=$mailbox===$id?' selected':''?>><?=h($inbox['label'])?></option><?php endforeach;?></select></label><button class="primary" name="action" value="send">Email me a sign-in code</button></form><form method="post"><input type="hidden" name="csrf" value="<?=$t?>"><label>Sign-in code<input name="code" type="password" autocomplete="one-time-code" required></label><button name="action" value="verify">Open studio</button></form><p role="status"><?=h($message)?></p></main>
<?php else: ?>
<header><div><span class="wordmark">MANTRIUM</span><h1>Interior Studio</h1></div><div class="actions"><span id="status" role="status">Opening studio…</span><button id="save" disabled>Save draft</button><button id="publish" class="primary" disabled>Publish</button><form method="post"><input type="hidden" name="csrf" value="<?=$t?>"><button name="action" value="logout">Sign out</button></form></div></header>
<main class="workspace"><aside><label>Interior<select id="layout"></select></label><div class="line"><h2>Tiles</h2><button id="add" disabled>+ Add tile</button></div><ol id="tiles" aria-label="Tiles"></ol><details><summary>Revisions</summary><div id="history"></div></details><button id="discard" class="discard" hidden>Discard draft</button></aside>
<section class="canvas"><div class="line canvasbar"><h2 id="pageName">Preview</h2><div class="actions" role="group" aria-label="Preview size"><button id="wide" aria-pressed="true">Desktop</button><button id="narrow" aria-pressed="false">Mobile</button></div></div><div class="framebox"><iframe id="preview" title="Interior layout preview"></iframe></div></section>
<aside class="inspector"><h2 id="selected">Tile settings</h2><div id="settings"></div></aside></main>
<dialog id="confirm"><form method="dialog"><h2 id="dialogTitle"></h2><p id="dialogText"></p><div class="actions"><button value="cancel">Cancel</button><button value="ok" class="primary" id="confirmAction">Continue</button></div></form></dialog>
<script type="module" src="studio.js?v=3"></script>
<?php endif;?></body></html>
