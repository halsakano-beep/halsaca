---
name: "tshirt-mockup"
description: "チーム名・背名・背番号・袖ロゴ等のデザイン素材を無地Tシャツ画像に合成し、案ごとのフロント＋バック提案画像を作る。「Tシャツに当てはめて」「ユニフォーム提案画像」「名入れイメージ」「モックアップ」で発動。"
---

# Tシャツ名入れ提案画像（モックアップ）作成

デザイン素材（白背景のJPG/PNG）を、無地Tシャツの平置き写真（フロント・バック）に合成し、
「1案1枚・フロント／バック横並び」の提案画像を作る。元実績：ワーク様 名入れ（Osuminishi / KIYOTO / 17 / OSAKA、3案）。

## 1. 把握
1. 対象フォルダを `device_list_dir(recursive)` で列挙。典型構成：
   - `N案/` … フロント（チーム名）・バック①（背名）・バック②（背番号）・左袖（任意）
   - `Tシャツ素材/` … ボディのフロント／バック写真
   - 現行ユニフォーム写真（配置の参考）
2. 画像なので `device_stage_files` で全部ステージし、Read で目視。解像度も PIL で確認。
3. ユーザーに表で報告：案ごとの書体・色・要素、案間の共通構造、注意点（低解像度素材、白フチが白ボディと同化、袖は平置きで小さくしか見えない等）。
4. AskUserQuestion で確認：ボディ色／胸番号の有無／納品形式（1案1枚F/B横並びが推奨）。

## 2. 合成の原則
- **乗算合成（ImageChops.multiply）**で載せる。白背景は消え、ボディの陰影・シワが印刷に乗る。切り抜き不要。白ボディ前提（色ボディならアルファ切り抜き＋normal合成に切替え）。
- 素材は min(RGB)>235 を純白化 → コンテンツのbboxで自動トリム。
- ボディ写真は小さいことが多いので S=3 倍に LANCZOS 拡大してから合成。
- 低解像度の単色素材は「4倍拡大→ガウスぼかし→閾値→元のロゴ色で塗り直し」で輪郭を立てる。色は同案の他素材から濃色画素の中央値を採る。報告時に「形を整え直した。正式データで差替推奨」と明記。
- 3案とも**同じサイズ・位置基準**で置く（書体の差だけを比較させる）。素材が水平なら勝手に傾けない。

## 3. 配置の決め方（ボディ写真ごとに実測）
- 行ごとに `a<248` の min/max x を出して胴幅・中心線・袖形状を把握。胴幅px ÷ 実寸身幅(cm, M≈52) で px/cm を出す。
- 目安（元画像座標、胴幅≈283pxの場合）：胸ロゴ幅≈胴幅の76%・襲から約70px下／背名幅≈62%・襲から約70px下／背番号幅≈52%・背名の下。

## 4. 袖プリント（重要：袖口と平行に一周させる）
スポーツユニフォームの袖文字は**袖口の円周に平行**、文字の頭は肩側。斜めに貼る・袖の長手方向に置くのはNG。
- 中心は袖の外側中心線＝平置きの**袖先端の折り山**。前半分をフロントに、後ろに回った残りをバック画像の同じ袖に描く（切れてOK）。
- 左袖＝フロント画像では向かって右、バック画像では向かって左。読みは前→外側→後ろ。
- ランドマークを各画像で実測：T＝袖先端（折り山×袖口）、C＝袖口の脇側の角。袖は白飛びしやすいので、列ごとの輪郭スキャン＋グリッド付き拡大クロップの目視で決める。
- 折り山は袖口にほぼ垂直なので、文字画像を左右半分に割り、前半＝フロント、後半＝バックにアフィン変換で貼ればよい。
- 実寸目安：文字幅約9.5cm、文字中心は袖口から約3cm上。バック側は |CB−TB|/|CF−TF| でスケール補正。
- 報告時に「正しい見え方（折り山中心）」と「伝わる見え方（中心を前側へずらす）」のどちらを優先するか問い返す。

## 5. 提案シート
2400px幅の白地。左上に「N案｜書体・配色の簡潔な名前」（Noto Sans CJK Bold）と細い罫線、左にFRONT・右にBACK。フロントとバックの高さを揃える。JPG quality 92。

## 6. 検証と納品
- 全案を Read で目視。袖は拡大クロップで向き・はみ出し・分割位置を確認。
- `/mnt/user-data/outputs/` → SendUserFile → `device_commit_files` で元フォルダ内 `提案画像/新デザイン案N_Tシャツ提案.jpg` に保存（再生成時は上書き）。
- 報告は簡潔に：配置ルール、加工した素材、決めてほしい点を一つ。

## 参照スクリプト（ワーク様案件で実際に使ったもの。座標・パスは案件ごとに再測）
```python
from PIL import Image, ImageChops, ImageFilter, ImageDraw, ImageFont
import numpy as np
B="/mnt/user-data/uploads/<フォルダ>/"
S=3
def shirt(n):
    im=Image.open(B+"Tシャツ素材/ライトドライTシャツ　"+n+".jpg").convert("RGB")
    return im.resize((im.width*S,im.height*S),Image.LANCZOS)
def logo(p, clean=False, color=(6,40,108)):
    im=Image.open(B+p).convert("RGB"); a=np.array(im).astype(int)
    if clean:  # 低解像度単色素材を整形
        im=im.resize((im.width*4,im.height*4),Image.LANCZOS).filter(ImageFilter.GaussianBlur(3))
        a=np.array(im).astype(int); m=(a.sum(2)<500)
        out=np.full(a.shape,255); out[m]=color; a=out
    a[(a.min(2)>235)]=255
    g=a.min(2); ys,xs=np.where(g<200)
    a=a[ys.min():ys.max()+1, xs.min():xs.max()+1]
    return Image.fromarray(a.astype(np.uint8))
def place(base,lg,cx,cy,w,rot=0):
    h=int(lg.height*w/lg.width); lg=lg.resize((w,h),Image.LANCZOS)
    if rot: lg=lg.rotate(rot,Image.BICUBIC,expand=True,fillcolor=(255,255,255))
    layer=Image.new("RGB",base.size,(255,255,255))
    layer.paste(lg,(int(cx-lg.width/2),int(cy-lg.height/2)))
    return ImageChops.multiply(base,layer)

# 袖：元画像座標で実測。T=袖先端, C=袖口脇側の角
SL_L=52; SL_V0=17          # 文字幅px / 袖口から文字中心までpx（≈px/cm×cm）
TF=np.array([519.,181.]); CF=np.array([435.,245.])   # フロント画像の左袖（向かって右）
TB=np.array([17.,220.]);  CB=np.array([121.,288.])   # バック画像の左袖（向かって左）
def frame(T,C):
    eu=(C-T)/np.linalg.norm(C-T); ev=np.array([eu[1],-eu[0]])
    if ev[1]>0: ev=-ev   # 肩側を向く
    return eu,ev
def sleeve(base,lg,side):
    Wt,Ht=lg.size; k=SL_L/Wt
    if side=="front":
        eu,ev=frame(TF,CF)
        A=np.array([-k*eu,-k*ev]).T; b=TF+(SL_L/2)*eu+(SL_V0+k*Ht/2)*ev; part=(0,Wt//2)
    else:
        eu,ev=frame(TB,CB); sc=np.linalg.norm(CB-TB)/np.linalg.norm(CF-TF)
        A=np.array([sc*k*eu,-sc*k*ev]).T; b=TB-sc*(SL_L/2)*eu+sc*(SL_V0+k*Ht/2)*ev; part=(Wt//2,Wt)
    txt=Image.new("RGB",(Wt,Ht),(255,255,255))
    txt.paste(lg.crop((part[0],0,part[1],Ht)),(part[0],0))
    A=A*S; b=b*S; Ai=np.linalg.inv(A); bi=-Ai@b
    layer=txt.transform(base.size,Image.AFFINE,(Ai[0,0],Ai[0,1],bi[0],Ai[1,0],Ai[1,1],bi[1]),
                        resample=Image.BICUBIC,fillcolor=(255,255,255))
    return ImageChops.multiply(base,layer)

plans={1:dict(d="１案",n="①",sleeve=None,title="1案｜…"), 2:dict(d="2案",n="②",sleeve="左袖",title="2案｜…")}
fp="/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc"
for k,p in plans.items():
    f=lambda part: f"{p['d']}/新デザイン案{p['n']}-{part}.jpg"
    fr=place(shirt("フロント"),logo(f("フロント")),268*S,165*S,215*S)
    bk=shirt("バック")
    bk=place(bk,logo(f("バック①")),303*S,125*S,200*S)
    bk=place(bk,logo(f("バック②")),303*S,240*S,170*S)
    if p["sleeve"]:
        sl=logo(f(p["sleeve"])); fr=sleeve(fr,sl,"front"); bk=sleeve(bk,sl,"back")
    W=2400; pad=70; top=180; H=1150
    sh=Image.new("RGB",(W,top+H+90),(255,255,255))
    fr2=fr.resize((int(fr.width*H/fr.height),H),Image.LANCZOS)
    s2=H/bk.height*1.02; bk2=bk.resize((int(bk.width*s2),int(bk.height*s2)),Image.LANCZOS)
    sh.paste(fr2,(W//4-fr2.width//2+40,top)); sh.paste(bk2,(3*W//4-bk2.width//2-40,top+(H-bk2.height)//2))
    d=ImageDraw.Draw(sh)
    d.text((pad,50),p["title"],font=ImageFont.truetype(fp,56),fill=(30,30,30))
    d.line((pad,135,W-pad,135),fill=(200,200,200),width=2)
    lf=ImageFont.truetype(fp,34)
    d.text((W//4+40,top+H+45),"FRONT",font=lf,fill=(110,110,110),anchor="mm")
    d.text((3*W//4-40,top+H+45),"BACK",font=lf,fill=(110,110,110),anchor="mm")
    sh.save(f"新デザイン案{k}_Tシャツ提案.jpg",quality=92)
```