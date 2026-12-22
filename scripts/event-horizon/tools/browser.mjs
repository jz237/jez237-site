import {chromium} from 'playwright-core'
import {fileURLToPath} from 'node:url'
import {resolve,dirname} from 'node:path'
export const project=resolve(dirname(fileURLToPath(import.meta.url)),'..')
export const dist=resolve(project,'../../demos/event-horizon')
export const evidence=process.env.EVIDENCE || resolve(project,'../../../evidence')
export const loader={'.glsl':'text','.frag':'text','.vert':'text'}
export async function openBrowser({w=1280,h=720,mobile=false,soft=false,extra=[]}={}){
  const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',headless:true,args:[
    '--disable-background-timer-throttling','--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding',
    ...(soft?['--enable-unsafe-swiftshader']:['--enable-gpu','--disable-software-rasterizer',...(process.platform==='win32'?['--use-angle=d3d11']:[])]),...extra]})
  const page=await browser.newPage({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile})
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
  page.on('console',m=>{
    if(m.type()==='error')errors.push(m.text())
    if(['error','warning','log'].includes(m.type()) && !m.text().includes('GPU stall due to ReadPixels'))console.log(m.text().slice(0,5000))
  })
  return {browser,page,errors}
}
export async function gpuName(page){
  return page.evaluate(()=>{
    const gl=document.createElement('canvas').getContext('webgl2')
    return gl?.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
  })
}
