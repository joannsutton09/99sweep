# Derive media-kit logo/icon files from the exact approved logo art only (crop, key out the
# flat background like /workspace/brand/final/make.py, resize). No redrawing, no recolouring.
from PIL import Image; import numpy as np, shutil, os
R='/workspace/99sweepstakes-repo/public/media-kit'
F='/workspace/brand/final'
for d in ('logos','icons','social','screenshots/desktop','screenshots/mobile','screenshots/standard','team'): os.makedirs(f'{R}/{d}',exist_ok=True)
src=Image.open(f'{F}/source.png').convert('RGB'); BG=np.array([2,9,27.])
def key(im):
    a=np.asarray(im).astype(float);d=np.abs(a-BG).max(2)
    al=np.clip((d-12)/(60-12),0,1)
    c=(a-(1-al[...,None])*BG)/np.maximum(al[...,None],1e-3)
    return Image.fromarray(np.dstack([np.clip(c,0,255),al*255]).astype(np.uint8),'RGBA')
def trim(im,pad=6):
    x0,y0,x1,y1=im.getbbox(); return im.crop((max(0,x0-pad),max(0,y0-pad),x1+pad,y1+pad))
def up(im,s): return im.resize((im.width*s,im.height*s),Image.LANCZOS)
stacked=trim(key(src.crop((300,38,1000,360))))
word=trim(key(src.crop((300,295,1000,360))))
print('stacked',stacked.size,'word',word.size)
out={}
def save(im,name): im.save(f'{R}/{name}',optimize=True); out[name]=im.size
save(Image.open(f'{F}/99-logo-horizontal@1x.png'),'logos/99sweepstakes-logo-horizontal-color-797x141.png')
save(Image.open(f'{F}/99-logo-horizontal@2x.png'),'logos/99sweepstakes-logo-horizontal-color-1594x282.png')
save(Image.open(f'{F}/99-logo-horizontal@3x.png'),'logos/99sweepstakes-logo-horizontal-color-2391x423.png')
s2=up(stacked,2); save(s2,f'logos/99sweepstakes-logo-stacked-color-{s2.width}x{s2.height}.png')
w2=up(word,2); save(w2,f'logos/99sweepstakes-wordmark-white-{w2.width}x{w2.height}.png')
save(Image.open(f'{F}/99-mark@3x.png'),'logos/99sweepstakes-mark-color-984x678.png')
save(Image.open(f'{F}/99-mark@1x.png'),'logos/99sweepstakes-mark-color-328x226.png')
ic=Image.open(f'{F}/99-icon-1024.png').convert('RGBA')
for n in (1024,512,256,128,64,32,16):
    save(ic if n==1024 else ic.resize((n,n),Image.LANCZOS),f'icons/99sweepstakes-icon-{n}x{n}.png')
save(ic.resize((180,180),Image.LANCZOS),'icons/apple-touch-icon-180x180.png')
ic.resize((256,256),Image.LANCZOS).save(f'{R}/icons/favicon.ico',sizes=[(16,16),(32,32),(48,48)])
save(ic.resize((240,240),Image.LANCZOS),'social/producthunt-thumbnail-240x240.png')
SC='/workspace/brand/social-covers'
shutil.copy(f'{SC}/pinterest-og-banner-1200x630.png',f'{R}/social/og-image-1200x630.png')
shutil.copy(f'{SC}/twitter-x-header-1500x500.png',f'{R}/social/twitter-header-1500x500.png')
shutil.copy('/workspace/99sweepstakes-repo/public/authors/olivia-jane-parker-500.webp',f'{R}/team/olivia-jane-parker-500x500.webp')
print(out)
