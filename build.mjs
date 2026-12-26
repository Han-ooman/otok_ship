import fs from 'node:fs'
const files=['index.html','game.js','tycoon.js','sungai.js','sabbok.js','three.min.js','THREE-LICENSE.txt']
const assets=Object.fromEntries(files.map(f=>['/'+f,fs.readFileSync(f,'utf8')]))
fs.mkdirSync('dist/server',{recursive:true})
fs.mkdirSync('dist/.openai',{recursive:true})
fs.writeFileSync('dist/server/index.js','const assets='+JSON.stringify(assets)+';\n'+fs.readFileSync('worker.mjs','utf8'))
fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json')
