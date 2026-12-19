"""Attach the east-bank street fronts to the original footprint records."""
import json
from pathlib import Path

def east_bank(city):
 records={r[0]:(f,r[4]) for r,f in zip(city['places'],city['features'])}
 faces=[]
 # Bind by the two source outline vertices, not a transient building id.
 for side in json.loads(Path('data/baihua.json').read_text()):
  name=side['name']
  row,origin=records[name]
  assert row['kind']=='轮廓建模'
  matches=[]
  for i in row['blocks'] if 'blocks' in row else [row['block']]:
   r=city['buildings'][i][0][0]
   for j in range(0,len(r),2):
    k=(j+2)%len(r)
    if r[j:j+2]+r[k:k+2]==side['edge']:matches.append((i,j))
  assert len(matches)==1,(name,side['edge'])
  i,j=matches[0]
  faces.append([i,j,side['style']])
  if name=='百花洲壹号院' and side['style']!='书':continue
  row.update(view=side['view'],original=origin,eastBank=True,story=side['story'])
  row['sources']=['https://news.iqilu.com/shandong/yuanchuang/2024/0421/5638691.shtml']
  row['detail']='按原建筑轮廓分段，街区砖木、窗格与门头参照 2024 年百花洲开园组图。沿用地图中的旧名称。楼高、门位、陈设和展品为场景推定，不代表当前业态。'
  if name=='雨荷居':
   row['photos']=['https://news.ifeng.com/c/7fbjXRScoXO']
   row['detail']='按 2016 年 10 月 1 日开馆组图制作匾额、灯笼、灰砖门墙与临池琴案。按老地图北侧取景，开间、石岸、琴案位置和尺寸为推定。'
  if name in ('济南百花洲传统工艺工作站','百花洲创意工坊','历下区非遗馆','山东卫视传媒非遗体验基地'):
   row['sources'].append('https://m.thepaper.cn/newsDetail_forward_32463646')
  if name=='济南交通印象馆':row['detail']+='北院车轮为主题陈设，南面沿溪入口保留另一时期的扎染铺。'
  if name=='泉城六馆':row['detail']+='地图为点位，选用近旁的一处建筑表现，六栏展板为示意。'
 assert len({(i,j) for i,j,_ in faces})==len(faces)==24
 assert sum(1 for r in city['features'] if r.get('eastBank'))==22
 city['eastBank']=faces
