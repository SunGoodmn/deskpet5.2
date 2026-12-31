import subprocess,os,shutil,patch2
shutil.rmtree('/tmp/r10',ignore_errors=True);shutil.copytree('../../src','/tmp/r10/src');os.makedirs('/tmp/r10/app')
patch2.apply('/tmp/r10/src')
r=subprocess.run(['python3','/tmp/r10/src/build.py'],capture_output=True,text=True);print(r.stdout[-300:],r.stderr[-600:])
rd=lambda f:open(f).read()
open('sim.js','w').write('(()=>{'+rd('/tmp/r10/app/world-sim.js')+'\n})();');open('crowview.js','w').write('(()=>{'+rd('../../src/parts/made/before-view.js')+'\n})();')
