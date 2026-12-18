<?php
declare(strict_types=1);
require_once __DIR__.'/core.php';
sessionStart();header('Content-Type: application/json; charset=utf-8');
try{
 owner();$action=$_GET['action']??'load';
 if($action==='catalog'){echo jsonOut(layouts());exit;}
 if($action==='check'){echo jsonOut(integrate(false));exit;}
 if($action==='upload'){
   csrf();$f=$_FILES['file']??[];check(($f['error']??-1)===UPLOAD_ERR_OK,'Upload failed. Check the hosting upload size limit.');
   check($f['size']>0&&$f['size']<=100*1024*1024,'Use a file smaller than 100 MB.');
   $type=(new finfo(FILEINFO_MIME_TYPE))->file($f['tmp_name']);
   $allowed=['image/png'=>'png','image/jpeg'=>'jpg','image/webp'=>'webp','image/gif'=>'gif','image/avif'=>'avif','video/mp4'=>'mp4','video/webm'=>'webm','video/quicktime'=>'mov'];
   check(isset($allowed[$type]),'Choose a JPG, PNG, WebP, GIF, AVIF, MP4, MOV or WebM file.');
   $dir=__DIR__.'/media';check(is_dir($dir)||mkdir($dir,0755),'Media folder unavailable.',500);
   $name=bin2hex(random_bytes(20)).'.'.$allowed[$type];check(move_uploaded_file($f['tmp_name'],$dir.'/'.$name),'Unable to store media.',500);chmod($dir.'/'.$name,0644);
   echo jsonOut(['url'=>'/interior-studio/media/'.$name]);exit;
 }
 $key=$_GET['key']??'';$layout=layouts()[$key]??null;check((bool)$layout,'Unknown interior.',404);
 $result=locked(function()use($key,$layout,$action){
   $all=state();$baseline=baseline($layout['path']);
   $e=$all[$key]??['version'=>0,'draft'=>null,'live'=>emptyPlan(),'history'=>[]];
   if($action!=='load'){
     csrf();$raw=file_get_contents('php://input',false,null,0,850001);check(strlen($raw)<=850000,'Layout is too large.');
     $p=json_decode($raw,true,32,JSON_THROW_ON_ERROR);check(($p['version']??-1)===$e['version'],'This layout was saved elsewhere. Reload before saving.',409);
     check(hash_equals($baseline['fingerprint'],$p['source']??''),'The live layout was updated. Reload to pick up its latest content.',409);
     if($action==='discard'){
       $e['draft']=null;
     }elseif($action==='restore'){
       $id=$p['revision']??''; $revs=array_column($e['history'],'plan','id');
       check(isset($revs[$id]),'Revision unavailable.',404);$e['draft']=$revs[$id];
     }else{
       check(in_array($action,['save','publish'],true),'Unknown operation.');
       $plan=validatePlan($p['plan']??null);
       if($action==='publish'){
         if(planActive($plan)||planActive($e['live']))integrate(true);
         array_unshift($e['history'],['id'=>bin2hex(random_bytes(8)),'date'=>gmdate('c'),'plan'=>$e['live']]);
         $e['history']=array_slice($e['history'],0,25);$e['live']=$plan;$e['draft']=null;
       }else{$e['draft']=$plan;}
     }
     $e['version']++;$all[$key]=$e;atomic(PRIVATE_DIR.'/layouts.json',jsonOut($all));
   }
   $history=array_map(function($r){return ['id'=>$r['id'],'date'=>$r['date']];},$e['history']);
   return ['version'=>$e['version'],'source'=>$baseline['fingerprint'],'plan'=>$e['draft']??$e['live'],'draft'=>$e['draft']!==null,'history'=>$history,'live'=>$e['live']];
 });
 echo jsonOut($result);
}catch(Throwable $e){$n=(int)$e->getCode();http_response_code($n>=400&&$n<=599?$n:400);echo jsonOut(['error'=>$e->getMessage()]);}
