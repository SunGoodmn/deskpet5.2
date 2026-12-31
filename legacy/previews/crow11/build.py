import subprocess,os,shutil,patch3
shutil.rmtree('/tmp/r11',ignore_errors=True);shutil.copytree('../../src','/tmp/r11/src');os.makedirs('/tmp/r11/app')
patch3.apply('/tmp/r11/src')
r=subprocess.run(['python3','/tmp/r11/src/build.py'],capture_output=True,text=True);print(r.stdout[-300:],r.stderr[-600:])
rd=lambda f:open(f).read()
open('sim.js','w').write('(()=>{'+rd('/tmp/r11/app/world-sim.js')+'\n})();');open('crowview.js','w').write('(()=>{'+rd('../../src/parts/made/before-view.js')+'\n})();')
