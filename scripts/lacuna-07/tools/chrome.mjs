import { chromium } from 'playwright-core'
export const root='http://127.0.0.1:'+(process.env.PORT||43707)+'/'
export async function browser(){
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/google-chrome',args:['--enable-gpu','--use-angle=gl','--no-first-run','--disable-background-timer-throttling']})
 console.log((await(await b.newBrowserCDPSession()).send('SystemInfo.getInfo')).gpu.auxAttributes.glRenderer)
 return b
}
export async function open(b,path='',width=1440,height=900,mobile=false){
 const p=await b.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile})
 p.on('pageerror',e=>console.log('ERROR',e.stack))
 p.on('console',m=>{if(!m.text().includes('ReadPixels'))console.log(m.type(),m.text().slice(0,1800))})
 p.on('requestfailed',req=>console.log('request error',req.url().slice(0,100)))
 await p.goto(root+path);return p
}
