<?php
declare(strict_types=1);
defined('SITE') || define('SITE', __DIR__ . '/..');
defined('PRIVATE_DIR') || define('PRIVATE_DIR', __DIR__ . '/../../mantrium-studio-private');
const OWNER_EMAIL = 'laszlo@mantrium.io';
const MAP_KEY = './temple-pages-fluid248.js';
const ROOMS = [
 ['creation','Temple of Creation','projects',['3pm'=>'3PM','berg-buds'=>'Berg Buds','local-llm'=>'Sovereign AI OS','persona-vr'=>'Persona VR']],
 ['knowledge','Temple of Knowledge','case-studies',['football-careers'=>'Football Careers','true2nature'=>'True2Nature','jungle-laz'=>'Jungle Laz']],
 ['service','Temple of Service','services',['experience-design'=>'Experience Design','infrastructure-design'=>'Infrastructure Design','fully-managed-hosting'=>'Fully Managed Hosting']],
 ['origin','Temple of Origin','about',[''=>'About Mantrium']]
];
function layouts(): array {
    $result=[];
    foreach (ROOMS as $i=>[$id,$temple,$folder,$stories]) {
        $result[$id.'-gallery']=['room'=>$i,'item'=>null,'label'=>'Entrance tiles','temple'=>$temple,'path'=>'/'.$folder.'/'];
        $j=0;
        foreach ($stories as $slug=>$name) {
            $result[$id.'-'.$j]=['room'=>$i,'item'=>$j,'label'=>$name,'temple'=>$temple,'path'=>'/'.$folder.'/'.($slug===''?'':$slug.'/')];
            $j++;
        }
    }
    return $result;
}
function check(bool $ok,string $message,int $code=400): void {
    if(!$ok)throw new RuntimeException($message,$code);
}
function readfileStrict(string $path): string {
    $data=file_get_contents($path);check($data!==false,'Unable to read a site file.',500);return $data;
}
function atomic(string $path,string $data,int $mode=0600): void {
    $tmp=tempnam(dirname($path),'.studio-');
    check($tmp!==false && dirname($tmp)===realpath(dirname($path)), 'Unable to stage a file.',500);
    try {
        check(file_put_contents($tmp,$data)===strlen($data) && chmod($tmp,$mode) && rename($tmp,$path),'Unable to save changes.',500);
    }finally{if(is_file($tmp))unlink($tmp);}
}
function jsonOut($data): string {
    return json_encode($data,JSON_UNESCAPED_SLASHES|JSON_INVALID_UTF8_SUBSTITUTE|JSON_THROW_ON_ERROR);
}
function state(): array {
    $file=PRIVATE_DIR.'/layouts.json';
    return is_file($file)?json_decode(readfileStrict($file),true,64,JSON_THROW_ON_ERROR):[];
}
function locked(callable $fn) {
    $f=fopen(PRIVATE_DIR.'/studio.lock','c+');check($f!==false && flock($f,LOCK_EX),'Studio is busy. Try again.',503);
    try{return $fn();}finally{flock($f,LOCK_UN);fclose($f);}
}
function sessionStart(): void {
    header('Cache-Control: private, no-store');header('X-Robots-Tag: noindex, nofollow');header('X-Content-Type-Options: nosniff');
    header('Referrer-Policy: same-origin');header('X-Frame-Options: SAMEORIGIN');
    ini_set('session.use_strict_mode','1');session_name('mantrium_studio');
    session_set_cookie_params(['path'=>'/interior-studio/','secure'=>true,'httponly'=>true,'samesite'=>'Strict']);
    session_start();
    if(!empty($_SESSION['owner']) && time()-($_SESSION['active']??0)>43200)unset($_SESSION['owner']);
    if(!empty($_SESSION['owner']))$_SESSION['active']=time();
    $_SESSION['csrf']=$_SESSION['csrf']??bin2hex(random_bytes(24));
}
function owner(): void {check(!empty($_SESSION['owner']),'Sign in to Interior Studio.',401);}
function csrf(): void {check($_SERVER['REQUEST_METHOD']==='POST' && hash_equals($_SESSION['csrf'],(string)($_SERVER['HTTP_X_STUDIO_TOKEN']??$_POST['csrf']??'')),'Refresh the editor and try again.',403);}
function h(string $s): string {return htmlspecialchars($s,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');}
function baseline(string $path): array {
    $html=readfileStrict(SITE.$path.'index.html');
    check((bool)preg_match('~<script\s+type="importmap"[^>]*>(.*?)</script>~s',$html,$m),'The interior import map has changed.',409);
    $map=json_decode($m[1],true,32,JSON_THROW_ON_ERROR);
    $url=$map['imports'][MAP_KEY]??'';
    check((bool)preg_match('~^/themantrium/[A-Za-z0-9_.-]+\.js$~D',$url),'Unrecognized interior renderer.',409);
    $src=readfileStrict(SITE.$url);$original=$url;
    if(preg_match('~^// Mantrium Studio base: (/themantrium/[\w.-]+\.js)\n~',$src,$from)){
        $original=$from[1];$src=readfileStrict(SITE.$original);
    }
    $map['imports'][MAP_KEY]=$original;
    return compact('html','map','src','url','original')+['fingerprint'=>hash('sha256',$src)];
}
function editableUrl($url): bool {
    return is_string($url) && strlen($url)<=4096 && !preg_match('~[\x00-\x1F\\\\]~',$url) && (!preg_match('~^[a-z][a-z0-9+.-]*:~i',$url) || preg_match('~^https?://~i',$url));
}
function validId($v):bool{return is_string($v)&&(bool)preg_match('~^(intro|closing|(?:tile|choice)-[a-z0-9-]+|new-[a-z0-9-]+)$~D',$v)&&strlen($v)<100;}
function validatePlan($p): array {
    check(is_array($p) && strlen(jsonOut($p))<=750000,'Layout exceeds the editing limit.');
    foreach(['removed','order'] as $k){
        check(is_array($p[$k]??null)&&count($p[$k])<=400,'Invalid tile list.');
        foreach($p[$k] as $id)check(validId($id)&&!in_array($id,['intro','closing'],true),'Invalid tile.');
        check(count(array_unique($p[$k]))===count($p[$k]),'Duplicate tile.');
    }
    check(is_array($p['edits']??null)&&count($p['edits'])<=400,'Invalid layout.');
    foreach($p['edits'] as $id=>$e){
        check(validId($id)&&is_array($e),'Invalid tile.');
        foreach($e as $k=>$v){
            if($k==='fields'){
                check(is_array($v)&&count($v)<=700,'Invalid fields.');
                foreach($v as $key=>$val)check(preg_match('~^[a-z0-9]+-\d+$~D',(string)$key)&&is_string($val)&&strlen($val)<=32000,'Invalid text field.');
            }elseif($k==='blocks'){
                check(is_array($v)&&count($v)<=150,'Invalid blocks.');
                foreach($v as $b){
                    check(is_array($b)&&in_array($b['type']??'',['text','heading','callout','image','screenshot','video','comparison'],true),'Unknown block.');
                    foreach($b as $n=>$val){
                        check(in_array($n,['type','url','second','poster','body','caption','alt','after'],true)&&is_string($val)&&strlen($val)<=32000,'Invalid block value.');
                        if(in_array($n,['url','second','poster'],true))check(editableUrl($val),'Use a web URL or a site-relative file.');
                    }
                }
            }elseif($k==='omit'){
                check(is_array($v)&&count($v)<=700,'Invalid hidden content.');
                foreach($v as $key)check(is_string($key)&&preg_match('~^[a-z0-9]+-\d+$~D',$key),'Invalid content reference.');
            }elseif($k==='side'){check(in_array($v,['','left','right','full'],true),'Invalid alignment.');}
            else{check(in_array($k,['title','body','label','link'],true)&&is_string($v)&&strlen($v)<=32000,'Invalid tile setting.');if($k==='link')check(editableUrl($v),'Invalid link.');}
        }
    }
    return ['edits'=>$p['edits'],'order'=>array_values($p['order']),'removed'=>array_values($p['removed'])];
}
function emptyPlan():array{return ['edits'=>[],'order'=>[],'removed'=>[]];}
function planActive($p):bool{return !empty($p['edits'])||!empty($p['order'])||!empty($p['removed']);}
function entryPaths():array {
    $paths=['/','/themantrium/','/tech-stack/','/secret-sanctum/','/projects/drakensberg-cannabis/'];
    foreach(layouts() as $l)$paths[]=$l['path'];
    return array_values(array_unique(array_filter($paths,static function($p){return is_file(SITE.$p.'index.html');})));
}
function once(string $src,string $needle,string $value):string {
    check(substr_count($src,$needle)===1,'The live reader has changed. Publishing paused before activation.',409);
    return str_replace($needle,$value,$src);
}
function hooked(array $b):string {
    $s=$b['src'];
    $needle='reading.hidden=false;gallery.hidden=true;back.hidden=';
    $s=once($s,$needle,"if(studioRead(content,index,which)){stages=[...content.querySelectorAll('[data-orb-side]')];chapters=[...content.querySelectorAll('section')];}".$needle);
    $s=once($s,'let stages=[],chapters=[],galleryButtons=[];', 'let stages=[],chapters=[],galleryButtons=[],studioEditedGallery=false;');
    $needle="~initialize\(i\);galleryButtons=\[\.\.\.labels\.querySelectorAll\(('[^']+')\)\]~";
    $s=preg_replace($needle,"initialize(i);studioEditedGallery=studioGallery(root,index);galleryButtons=[...labels.querySelectorAll(studioEditedGallery?'.pedestal-choice':$1)]",$s,1,$count);
    check($count===1,'The entrance tile layout has changed.',409);
    $s=str_replace('galleryButtons[i]?.classList',"(studioEditedGallery?galleryButtons.find(el=>el.dataset.pedestal===String(i)):galleryButtons[i])?.classList",$s);
    $s=str_replace("return tile?Number(tile.dataset.pedestal||0):-1;", "return tile && !(studioEditedGallery && tile.dataset.studioAdded)?Number(tile.dataset.pedestal||0):-1;",$s);
    // Origin recreates its single entrance button each time the story closes.
    $s=str_replace('showGallery();const done=afterReaderClose;', "showGallery();if(index===3 && studioEditedGallery){studioGallery(root,index);galleryButtons=[...labels.querySelectorAll('.pedestal-choice')];}const done=afterReaderClose;",$s);
    return '// Mantrium Studio base: '.$b['original']."\nimport {studioRead,studioGallery} from '/interior-studio/published.php';\n".$s;
}
// During first activation every new reader still receives the old published state.
// All changed entry files have a verified reversible copy before the state commit.
function integrate(bool $write): array {
    $entries=[];$assets=[];$count=0;
    foreach(entryPaths() as $path){
        $b=baseline($path);$src=hooked($b);
        $url='/themantrium/studio-reader.'.substr(hash('sha256',$src),0,20).'.js';$assets[$url]=$src;
        if($url===$b['url'])continue;
        $pattern='~("\./temple-pages-fluid248\.js"\s*:\s*)"'.preg_quote($b['url'],'~').'"~';
        $new=preg_replace($pattern,'$1"'.$url.'"',$b['html'],-1,$n);
        check($n===1,'Could not identify the current reader.',409);
        $entries[SITE.$path.'index.html']=[$b['html'],$new];$count++;
    }
    if($write){
        foreach($assets as $url=>$src)if(!is_file(SITE.$url))atomic(SITE.$url,$src,0644);
        $changed=[];
        try{
            foreach($entries as $file=>[$old,$new]){
                check(readfileStrict($file)===$old,'The site changed while publishing. Retry.',409);
                $backup=PRIVATE_DIR.'/entry-'.hash('sha256',$old).'.html';
                if(!is_file($backup))atomic($backup,$old);
                atomic($file,$new,fileperms($file)&0777);$changed[$file]=[$old,$new];
            }
        }catch(Throwable $err){foreach($changed as $file=>[$old,$new])if(readfileStrict($file)===$new)atomic($file,$old,fileperms($file)&0777);throw $err;}
    }
    return ['entries'=>count(entryPaths()),'renderers'=>count($assets),'pending'=>$count];
}
