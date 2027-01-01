import re,colorsys

def fix(r,g,b,css):
    h,s,v=colorsys.rgb_to_hsv(r/255,g/255,b/255); h*=360
    y=0.299*r+0.587*g+0.114*b
    if max(r,g,b)-min(r,g,b)<=50: k=y          # กรม / เทาอมฟ้า
    elif not css or h<20 or h>330 or 90<=h<=180: return None  # เก็บเขียว แดง
    elif 30<=h<=60: k=y*0.8                    # เหลือง
    else: k=y                                  # ฟ้า ม่วง
    return (round(k),)*3

for f in ["static/app.css","static/app.js","static/index.html","static/manifest.json"]:
    css=f.endswith(".css"); s=open(f,encoding="utf-8").read(); n=0
    def hx(m):
        global n
        c=fix(*(int(m[2][i:i+2],16) for i in (0,2,4)),css)
        if not c: return m[0]
        n+=1; return m[1]+"%02x%02x%02x"%c+(m[3] or "")
    def rg(m):
        global n
        c=fix(int(m[2]),int(m[3]),int(m[4]),css)
        if not c: return m[0]
        n+=1; return "%s%d,%d,%d"%((m[1],)+c)
    s=re.sub(r"(#|%23)([0-9a-fA-F]{6})([0-9a-fA-F]{2})?(?![\w-])",hx,s)
    s=re.sub(r"(rgba?\(\s*)(\d+)\s*,\s*(\d+)\s*,\s*(\d+)",rg,s)
    open(f,"w",encoding="utf-8").write(s); print(f,n)
