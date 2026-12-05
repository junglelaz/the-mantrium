<?php
// Only a request delivered by a Cloudflare edge can supply its client IP header.
function mpAddress($server) {
    $packed = static function ($text) {
        $ip = @inet_pton($text);
        if ($ip !== false && strlen($ip) === 16 && substr($ip,0,12) === str_repeat("\0",10)."\xff\xff") return substr($ip,12);
        return $ip;
    };
    $direct = $packed($server['REMOTE_ADDR'] ?? '');
    if (!$direct || empty($server['HTTP_CF_CONNECTING_IP'])) return $direct;
    // https://www.cloudflare.com/ips/
    $edges = strlen($direct) === 4
        ? ['173.245.48.0/20','103.21.244.0/22','103.22.200.0/22','103.31.4.0/22','141.101.64.0/18','108.162.192.0/18','190.93.240.0/20','188.114.96.0/20','197.234.240.0/22','198.41.128.0/17','162.158.0.0/15','104.16.0.0/13','104.24.0.0/14','172.64.0.0/13','131.0.72.0/22']
        : ['2400:cb00::/32','2606:4700::/32','2803:f800::/32','2405:b500::/32','2405:8100::/32','2a06:98c0::/29','2c0f:f248::/32'];
    foreach ($edges as $cidr) {
        [$net,$bits] = explode('/',$cidr);
        $prefix = inet_pton($net); $bytes = intdiv((int)$bits,8); $rest = $bits % 8;
        if (substr($direct,0,$bytes) !== substr($prefix,0,$bytes)) continue;
        if ($rest && ((ord($direct[$bytes]) ^ ord($prefix[$bytes])) >> (8-$rest))) continue;
        return $packed($server['HTTP_CF_CONNECTING_IP']) ?: $direct;
    }
    return $direct;
}
function mpPrefixes($ip,$key) {
    if (!$ip) return [];
    $tags = [];
    foreach (strlen($ip)===4 ? [4,3,2,1] : [16,8,6,4] as $len) {
        $tags[] = substr(hash_hmac('sha256',chr(strlen($ip)).substr($ip,0,$len),$key),0,24);
    }
    return $tags;
}
// Build the same partition for every viewer in a zone. First merge identical
// addresses, then progressively broader prefixes, then any nearby spare groups.
function mpCompanions($state,$id,$zone) {
    $groups = [];
    ksort($state,SORT_STRING);
    foreach ($state as $who=>$p) {
        if ($p['zone']===$zone && ($p['visible']??true)) $groups[$who]=[$who];
    }
    if (!isset($groups[$id])) return [];
    for ($level=0;$level<=4;$level++) {
        $buckets=[];
        foreach ($groups as $leader=>$members) {
            if (count($members)===4) continue;
            $tag=$level===4?'any':($state[$leader]['net'][$level]??null);
            if ($tag!==null) $buckets[$tag][]=$leader;
        }
        foreach ($buckets as $leaders) {
            foreach ($leaders as $i=>$a) {
                if (!isset($groups[$a])) continue;
                for ($j=$i+1;$j<count($leaders) && count($groups[$a])<4;$j++) {
                    $b=$leaders[$j];
                    if (!isset($groups[$b]) || count($groups[$a])+count($groups[$b])>4) continue;
                    foreach ($groups[$a] as $u) foreach ($groups[$b] as $v) {
                        if (($state[$u]['x']-$state[$v]['x'])**2+($state[$u]['z']-$state[$v]['z'])**2>=1225) continue 3;
                    }
                    $groups[$a]=array_merge($groups[$a],$groups[$b]); unset($groups[$b]);
                }
                if (count($groups[$a])===4 && in_array($id,$groups[$a],true)) return array_diff($groups[$a],[$id]);
            }
        }
    }
    foreach ($groups as $members) if (in_array($id,$members,true)) return array_diff($members,[$id]);
    return [];
}
