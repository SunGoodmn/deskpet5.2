import subprocess
from playwright.sync_api import sync_playwright
js=open('frog.js').read()
with sync_playwright() as p:
    b=p.chromium.launch();q=b.new_page(viewport=dict(width=1100,height=620))
    q.set_content('<body style="margin:0;background:#26292E"><svg id=s width=1100 height=620></svg></body>')
    q.evaluate(js+";document.getElementById('s').innerHTML=`<g transform='translate(330 480) scale(6)'>${Frog.svg({})}</g><g transform='translate(830 200) scale(2.4)'>${Frog.svg({skin:'olive',bl:1})}</g><g transform='translate(830 400) scale(2.4)'>${Frog.svg({skin:'brown',th:1})}</g><g transform='translate(830 480) scale(.42)'>${Frog.svg({})}</g>`")
    q.screenshot(path='/tmp/f.png');b.close()
