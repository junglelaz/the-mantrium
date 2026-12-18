<?php
declare(strict_types=1);
require_once __DIR__.'/core.php';
header('Content-Type: text/javascript; charset=utf-8');header('Cache-Control: no-store');header('X-Content-Type-Options: nosniff');
$data=[];foreach(state() as $k=>$entry)if(planActive($entry['live']??[]))$data[$k]=$entry['live'];
echo 'import {apply,layoutKey,finishClosing} from "/interior-studio/layout.js?v=3";', "\nconst layouts=",jsonOut((object)$data),";\n";
?>
export function studioRead(root,room,item){
 const plan=layouts[layoutKey(room,item)];if(!plan)return;
 apply(root,plan);if(plan.edits?.closing)queueMicrotask(()=>finishClosing(root,plan.edits.closing));return true;
}
export function studioGallery(root,room){
 const plan=layouts[layoutKey(room,null)];if(!plan)return false;apply(root.querySelector('.pedestal-ui'),plan,true);return true;
}
