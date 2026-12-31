import subprocess,os,shutil,patch
shutil.rmtree('/tmp/r9',ignore_errors=True);shutil.copytree('../../src','/tmp/r9/src');os.makedirs('/tmp/r9/app')
patch.apply('/tmp/r9/src')
r=subprocess.run(['python3','/tmp/r9/src/build.py'],capture_output=True,text=True);print(r.stdout[-300:],r.stderr[-600:])
rd=lambda f:open(f).read()
open('sim.js','w').write('(()=>{'+rd('/tmp/r9/app/world-sim.js')+'\n})();');open('crowview.js','w').write('(()=>{'+rd('../../src/parts/made/before-view.js')+'\n})();')
