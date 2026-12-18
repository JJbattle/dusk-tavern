const fs=require('node:fs'),assert=require('node:assert/strict')
const source=['data','cards','rewards','recruit','neutral','robots','combat','match'].map(x=>fs.readFileSync(__dirname+'/../src/'+x+'.js','utf8')).join('\n;\n')
eval(source+'\nautoSim=true;\n'+fs.readFileSync(__dirname+'/'+(process.argv[2]||'checks')+'.js','utf8'))
