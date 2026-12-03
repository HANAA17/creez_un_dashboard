import json, math
D='../data/'
def rnd(c,n=3):
    return [rnd(x,n) for x in c] if isinstance(c[0],list) else [round(c[0],n),round(c[1],n)]
def slim(f,keys,n=3):
    return {'type':'Feature','properties':{k:f['properties'].get(k) for k in keys},'geometry':{'type':f['geometry']['type'],'coordinates':rnd(f['geometry']['coordinates'],n)}}
w=json.load(open('/tmp/ne.json'))
json.dump({'type':'FeatureCollection','features':[slim(f,['ADMIN','CONTINENT'],2) for f in w['features'] if f['properties']['ADMIN']!='Antarctica']},open('world50.json','w'))
c=json.load(open(D+'ne_10m_admin_0_countries.geojson'))
def inbox(g):
    pts=[]
    def walk(a):
        if isinstance(a[0],(int,float)): pts.append(a)
        else:
            for b in a: walk(b)
    walk(g['coordinates']); 
    return any(-25<=p[0]<=18 and 12<=p[1]<=52 for p in pts)
reg=[f for f in c['features'] if inbox(f['geometry'])]
json.dump({'type':'FeatureCollection','features':[slim(f,['ADMIN','CONTINENT','ISO_A3'],4) for f in reg]},open('reg10.json','w'))
print([f['properties']['ADMIN'] for f in reg])
r=json.load(open(D+'ne_10m_geography_regions_polys.geojson'))
keep={'HAUT ATLAS','Moyen Atlas','Anti Atlas','Er Rif','SAHARA','ATLAS MOUNTAINS'}
json.dump({'type':'FeatureCollection','features':[slim(f,['NAME'],3) for f in r['features'] if f['properties'].get('NAME') in keep]},open('regions.json','w'))
# narrowest point Spain mainland <-> Morocco
def verts(f,filt):
    out=[]
    g=f['geometry']; polys=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
    polys=[max(polys,key=lambda p:len(p[0]))]
    for p in polys:
        ring=p[0]
        for x,y in ring:
            if filt(x,y): out.append((x,y))
    return out
F={f['properties']['ADMIN']:f for f in c['features']}
sp=verts(F['Spain'],lambda x,y:-6.3<x<-5.0 and 35.9<y<36.3 and not(x>-5.4 and y<35.95))
mo=verts(F['Morocco'],lambda x,y:-6.3<x<-5.0 and 35.6<y<36.0)
def hav(a,b):
    R=6371.0;p1,p2=math.radians(a[1]),math.radians(b[1]);dl=math.radians(b[0]-a[0]);dp=p2-p1
    h=math.sin(dp/2)**2+math.cos(p1)*math.cos(p2)*math.sin(dl/2)**2
    return 2*R*math.asin(math.sqrt(h))
best=min(((hav(a,b),a,b) for a in sp for b in mo))
print(best)
json.dump({'km':best[0],'spain':best[1],'morocco':best[2]},open('narrow.json','w'))
