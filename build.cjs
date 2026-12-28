const fs=require('node:fs')
const {createHash}=require('node:crypto')
const hashes=[]
const html=fs.readFileSync('index.html','utf8').replace(/<script src="(partHelp|extensions|kits|projects|modules|app).js"><\/script>/g,(_,name)=>{
 const code='\n'+fs.readFileSync(name+'.js','utf8').replace(/\r\n?/g,'\n')+'\n'
 hashes.push("'sha256-"+createHash('sha256').update(code).digest('base64')+"'")
 return '<script>'+code+'</script>'
})
if(hashes.length!==6||!html.includes("script-src 'self'"))throw Error('Missing application scripts or policy')
const license=fs.readFileSync('LICENSE','utf8').trim().replace(/&/g,'&amp;').replace(/</g,'&lt;')
const bundle=html.replace('<a href="LICENSE">Read the proprietary software license</a>',()=>license).replace("script-src 'self'","script-src "+hashes.join(' '))
fs.writeFileSync('SnapStudio.html',bundle)
fs.mkdirSync('github-pages',{recursive:true})
fs.writeFileSync('github-pages/index.html',require('./hosted.cjs')(bundle,process.env))
