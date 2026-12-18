// Render previews and stills directly from the same 3D scenes as the guide.
import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import { createServer } from 'vite'
import { steps } from '../src/steps.js'
const server=await createServer({server:{host:'127.0.0.1',port:0,hmr:false}})
await server.listen()
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try {
  await mkdir('.checks',{recursive:true})
  await mkdir('public/scenes',{recursive:true})
  const page=await browser.newPage({viewport:{width:1200,height:860}})
  page.on('pageerror',e=>console.error(e))
  page.on('console',m=>{if(m.type()==='error') console.error(m.text())})
  await page.goto(server.resolvedUrls.local[0]+'tests/preview.html')
  await page.setContent('<link rel="icon" href="data:,"><style>body{margin:0}#view{width:1200px;height:860px;background:#e4ecfb}</style><div id="view"></div>')
  await page.evaluate(async()=>{
    await import('/node_modules/@fontsource-variable/noto-sans-thai/index.css')
    await import('/node_modules/@fontsource-variable/manrope/index.css')
    await document.fonts.load('800 18px "Noto Sans Thai Variable"','ห้องสมุด')
    await document.fonts.load('800 18px "Manrope Variable"','LunaV')
    const {mountScene}=await import('/src/scene.js')
    window.renderGuide=mountScene(document.querySelector('#view'),document.createElement('div'),()=>{})
  })
  for(const step of steps){
    const encoded=await page.evaluate(s=>{window.renderGuide.show(s,-1,false,true); return window.renderGuide.snapshot()},step)
    await writeFile('public/scenes/'+step.id+'.webp',Buffer.from(encoded.split(',')[1],'base64'))
    console.log(step.id,encoded.length)
    if(step.id==='reading'){
      const english=await page.evaluate(s=>{
        window.renderGuide.localize(s,'en')
        return window.renderGuide.snapshot()
      },step)
      await writeFile('public/scenes/reading-en.webp',Buffer.from(english.split(',')[1],'base64'))
    }
    if(step.id==='room')await page.screenshot({path:'.checks/room.png'})
  }
}finally{
  await browser.close()
  await server.close()
}
