"""Offline three-file UI overlay. Never import or deploy."""
from pathlib import Path
import tarfile,hashlib,json,io,copy,gzip
root=Path(__file__).resolve().parent
base=Path('/srv/homelab/wt/pclip-wrapper-serving-compose-20261116/.wrapper-build-proof/oci-candidate/candidate.delta.oci.tar')
sha=lambda b:hashlib.sha256(b).hexdigest()
canon=lambda o:json.dumps(o,sort_keys=True,separators=(',',':')).encode()
assert sha(base.read_bytes())=='d5d4f593a52d71ad95040ee9a349b9d8c07f62710427adb1bd36738cfc72a5c4'
with tarfile.open(base) as t:
 index=json.load(t.extractfile('index.json'));md=index['manifests'][0]['digest'].split(':')[1]
 assert md=='67150cf452e245db81109ff9140b582826332c992436eec68383d0ad7a0091bd'
 raw=t.extractfile('blobs/sha256/'+md).read();assert sha(raw)==md;manifest=json.loads(raw)
 cd=manifest['config']['digest'].split(':')[1];raw=t.extractfile('blobs/sha256/'+cd).read();assert sha(raw)==cd;config=json.loads(raw)
assert len(manifest['layers'])==39
pins={'planning-live.html':'ae2a5f9f9b8c5b7531680deb15489ef83049ea38136d686ef026628c2674d96f','planning-live.js':'575321340622a6f8c8fd315402824e40bd43d8b6ee4028b9fedf3b77a39006ba','planning-live.css':'1cf5d8dcea8725742dd13c6ab3850a81036ed8a9fb3e6e61eac2938397d1a4fd'}
def tar(files,uid=1000):
 out=io.BytesIO()
 with tarfile.open(fileobj=out,mode='w',format=tarfile.PAX_FORMAT) as t:
  for name,raw in sorted(files.items()):
   info=tarfile.TarInfo(name);info.size=len(raw);info.mode=0o644;info.uid=info.gid=uid;info.mtime=0;t.addfile(info,io.BytesIO(raw))
 return out.getvalue()
files={}
for name,digest in pins.items():
 raw=(root/name).read_bytes();assert sha(raw)==digest;files['app/server/ui-dist/'+name]=raw
plain=tar(files);layer=gzip.compress(plain,mtime=0)
c=copy.deepcopy(config);c['rootfs']['diff_ids'].append('sha256:'+sha(plain));c.setdefault('history',[]).append({'created':'1970-01-01T00:00:00Z','created_by':'reviewed-additive-planning-61d532eda','comment':'Three new read-only static UI files only'})
assert c['config']==config['config'];cr=canon(c)
m=copy.deepcopy(manifest);m['config'].update(digest='sha256:'+sha(cr),size=len(cr));m['layers'].append({'mediaType':'application/vnd.oci.image.layer.v1.tar+gzip','digest':'sha256:'+sha(layer),'size':len(layer)})
assert m['layers'][:-1]==manifest['layers'];mr=canon(m)
i=copy.deepcopy(index);i['manifests'][0].update(digest='sha256:'+sha(mr),size=len(mr));i['manifests'][0]['annotations']={'org.opencontainers.image.ref.name':'localhost/homelab-paperclip:planning-61d532eda-local'}
archive=tar({'oci-layout':canon({'imageLayoutVersion':'1.0.0'}),'index.json':canon(i),'blobs/sha256/'+sha(mr):mr,'blobs/sha256/'+sha(cr):cr,'blobs/sha256/'+sha(layer):layer},0)
out=root/'oci-candidate';out.mkdir(exist_ok=False);(out/'candidate.delta.oci.tar').write_bytes(archive)
report={'parent':md,'manifest':sha(mr),'archive':sha(archive),'layers':len(m['layers']),'runtime_config_unchanged':True,'files':pins,'deployment':False,'sparse_requires_cached_parent_layers':True}
(out/'report.json').write_text(json.dumps(report,indent=2));print(json.dumps(report))
