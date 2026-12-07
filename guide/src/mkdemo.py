# 手冊截圖用的示範後端：原本的 seed 之外，加禮斗、法會、還祿庫（天赦日每位固定價）的範例
import re,sys
import os
root=os.path.dirname(os.path.abspath(__file__))+'/../../'
b=open(root+'backend/build-demo.py',encoding='utf-8').read()
shell=b.split("shell = r'''",1)[1].split("'''\n\nout =",1)[0]
extra=r'''
    const adm={ id: "u-admin", name: "管理員", role: "admin", active: true };
    const st=getSettings_(); st.events.forEach(e=>{ e.status="open"; e.openFrom="2026-01-01"; e.openTo="2027-12-31"; });
    const ev=id=>st.events.find(e=>e.id===id);
    ev("2027-spring-lidou").start="2027-03-20"; ev("2027-zhongyuan").start="2027-08-20"; ev("tianshe-huanku").start="2027-01-14"; ev("2027-autumn-lidou").status="hidden"; ev("kaitianmen-huanku").status="hidden";
    st.handover = { deputyConfirm:true, financeConfirm:true };   // 手冊照堂裡的設定：財務可以點收，副堂主、財務都不能入帳
    const sv=saveSettings_(st, adm); if(!sv.ok) throw new Error("settings "+JSON.stringify(sv));
    const dou=submit_({ form:"lidou", eventId:"2027-spring-lidou", formTitle:"", note:"", lang:"zh", contact:{ name:"林美玲", phone:"(718) 555-0611", address:"範例地址" },
      dou:[{ name:"林美玲", gender:"女", birth:B(1968,2,14,"午"), dou:["瑤池金母斗","平安斗"] }, { name:"張志豪", gender:"男", birth:B(1965,9,1), dou:["五路財神斗"] }] });
    const fa=submit_({ form:"fahui", eventId:"2027-zhongyuan", formTitle:"", note:"", lang:"zh", contact:{ name:"周文華", phone:"(347) 555-0733", address:"範例地址" },
      lamps:[{ pid:"f1", name:"周文華", gender:"男", birth:B(1960,5,6), zodiac:"鼠", age_xu:68, lampTypes:["蓮花福慧燈"] }, { pid:"f2", name:"周林秀琴", gender:"女", birth:B(1962,1,20), zodiac:"虎", age_xu:66, lampTypes:["蓮花福慧燈"] }],
      chaodu:[{ type:"往生者", name:"周大同", title:"先父", birth:B(1930,3,3), death:B(2019,8,10), age:90, sponsor:"周文華" }, { type:"歷代祖先", name:"周氏歷代祖先", title:"", sponsor:"周文華" }],
      meals:[{ name:"周文華", amount:100 }] });
    const ts=submit_({ form:"huanku", eventId:"tianshe-huanku", formTitle:"", note:"", lang:"zh", contact:{ name:"吳美惠", phone:"(917) 555-0844", address:"範例地址" },
      ku:[{ name:"吳美惠", gender:"女", birth:B(1979,4,4) }, { name:"何俊傑", gender:"男", birth:B(1977,12,1) }] });
    [dou,fa,ts].forEach(x=>{ if(!x.ok) throw new Error("submit "+JSON.stringify(x)); });
    for (let r = 2; r <= sh.getLastRow(); r++) { const d = JSON.parse(sh.getRange(r, C.json).getValue()); delete d.sample; sh.getRange(r, C.json).setValue(JSON.stringify(d)); }
    addPay_(adm, fa.ref, {});
'''
# 插在設定核對碼之前（sh 已宣告）
mark='    // 示範版的核對碼固定'
assert mark in shell
shell=shell.replace(mark, extra+mark,1)
shell=shell.replace('"tsuhui-demo-v12"','"tsuhui-demo-manual-1"')
js=shell.replace("/*__CODE__*/",open(root+'backend/Code.gs',encoding='utf-8').read())
open('./demo-manual.js','w',encoding='utf-8').write(js)
