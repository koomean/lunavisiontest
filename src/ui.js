import { steps as stepsTH } from './steps.js'
import { reference as referenceTH } from './reference.js'
import { steps as stepsEN } from './steps.en.js'
import { reference as referenceEN } from './reference.en.js'

export const translations = {
  th: {
    steps: stepsTH, reference: referenceTH,
    introLabel:'อินโทร LunaV', skipIntro:'ข้าม', replayIntro:'เล่นอินโทรอีกครั้ง',
    app:'ห้องจำลองการทดสอบ', title:'ห้องจำลองการทดสอบ LunaV',
    description:'สำรวจห้องจำลองการทดสอบ LunaV แบบ 3 มิติ ตั้งแต่การเตรียมห้องและขอความยินยอม จนถึงการเก็บรักษาข้อมูลและแจ้งปิดโครงการ',
    mainSite:'เว็บหลัก', mainSiteLabel:'เว็บหลัก LunaV (เปิดในแท็บใหม่)',
    home:'LunaV กลับขั้นแรก', guide:'คู่มือจริยธรรม', help:'วิธีใช้งาน',
    language:'ภาษา', systemLanguage:'ตามภาษาเครื่อง', theme:'โหมดสี', systemTheme:'ตามระบบ', light:'โหมดสว่าง', dark:'โหมดมืด',
    font:'ก', larger:'เพิ่มขนาดตัวอักษร', smaller:'คืนขนาดตัวอักษร',
    interactive:'บทเรียนแบบโต้ตอบ', viewer:'ห้องจำลอง 3 มิติ', view3d:'3 มิติ', topView:'มุมบน',
    expand:'ขยายมุมมอง', collapse:'ย่อมุมมอง', zoomIn:'ซูมเข้า', zoomOut:'ซูมออก', reset:'คืนมุมมองเริ่มต้น',
    labels:'แสดงหรือซ่อนจุดอธิบาย', drag:'ลากเพื่อหมุน', marker:'จุดที่',
    keyboard:'ใช้ปุ่มลูกศรหมุนภาพ บวกลบซูม และ Home คืนมุมมอง',
    fallback:'ภาพประกอบ 3 มิติ', still:'ภาพจำลอง', staticView:'ภาพนิ่งประกอบขั้นตอน',
    play:'เล่นตัวอย่าง', pause:'หยุดชั่วคราว', resume:'เล่นต่อ',
    read:'อ่านขั้นตอนนี้', readTitle:'อ่านออกเสียงด้วยเสียงภาษาไทยในอุปกรณ์', stopRead:'หยุดอ่าน',
    step:'ขั้นตอนที่', of:'จาก', details:'ดูเอกสารอ้างอิงสำหรับขั้นนี้', survey:'ดู 31 คำถาม', pages:'หน้า',
    prev:'ย้อนกลับ', next:'ขั้นตอนถัดไป', restart:'เริ่มดูอีกครั้ง',
    story:'ลำดับการทดสอบ', duration:'รวม 20–45 นาที', all:'ดูทั้งหมด', overview:'ลำดับการทดสอบทั้ง 13 ขั้น',
    left:'เลื่อนไปทางซ้าย', right:'เลื่อนไปทางขวา', close:'ปิด', source:'เอกสารหน้า',
    footer:'ฉากและลำดับเป็นตัวอย่างเพื่อการเรียนรู้ ไม่แสดงผลทดสอบจริง และไม่เก็บคำตอบของผู้เข้าชม',
    helpTitle:'วิธีใช้ห้องจำลอง',
    instructions:[
      ['เริ่มดูทีละขั้น','เลือก “เล่นตัวอย่าง” เพื่อชม 3 จุดในฉากปัจจุบัน หรือกดหมายเลขในฉากและคำอธิบายที่ตรงกันเพื่อดูใกล้ ๆ กดคำอธิบายเดิมซ้ำเพื่อกลับ'],
      ['สำรวจห้อง','ลากภาพเพื่อเปลี่ยนมุม ใช้สองนิ้วหรือปุ่มบวกและลบเพื่อซูม กดมุมบนเพื่อดูผังห้อง กดลูกศรวงกลมเพื่อคืนมุมมอง และกดหมุดเพื่อซ่อนหรือแสดงจุดอธิบาย'],
      ['เลือกกิจกรรม','กดขั้นตอนถัดไปหรือย้อนกลับ เลื่อนแถบภาพเพื่อข้ามขั้น หรือกดดูทั้งหมด เลือกเลขหน้าเพื่อเปิดหมวดที่เกี่ยวข้องในคู่มือ'],
      ['ภาษาและโหมดสี','เลือกภาษาไทยหรืออังกฤษจากเมนูภาษา เลือกโหมดสว่างหรือมืดจากไอคอนดวงอาทิตย์หรือดวงจันทร์ เบราว์เซอร์นี้จะจำตัวเลือกไว้ หากต้องการให้ปรับอัตโนมัติ ให้เลือกตามภาษาเครื่องและตามระบบ'],
      ['ปรับการอ่านและใช้แป้นพิมพ์','กด ก+ เพื่อขยายตัวอักษร ปุ่มลำโพงจะแสดงเมื่ออุปกรณ์มีเสียงในภาษาที่เลือก ใช้ Tab เลือกภาพ ลูกศรหมุนภาพ + และ − ซูม Home คืนมุมมอง และ Esc ย่อภาพหรือปิดหน้าต่าง'],
      ['ขอบเขตของเว็บ','ฉาก ลำดับ และอุปกรณ์ที่วาดเป็นตัวอย่างประกอบ PDF 19 หน้าเท่านั้น เวลาเล่นไม่ใช่เวลาทดสอบจริง เว็บไม่ขอใช้กล้องหรือไมโครโฟน ไม่รับความยินยอมหรือคำตอบ หากเครื่องไม่รองรับ WebGL จะแสดงภาพนิ่งพร้อมคำอธิบายแทน']
    ]
  },
  en: {
    steps: stepsEN, reference: referenceEN,
    introLabel:'LunaV intro', skipIntro:'Skip', replayIntro:'Replay intro',
    app:'3D testing guide', title:'LunaV 3D testing guide',
    description:'Explore the LunaV test room in 3D, from preparing the space and obtaining consent to handling research data and closing the study.',
    mainSite:'Main site', mainSiteLabel:'LunaV main site (opens in a new tab)',
    home:'LunaV – return to the first step', guide:'Ethics guide', help:'How to use',
    language:'Language', systemLanguage:'Device language', theme:'Appearance', systemTheme:'System', light:'Light', dark:'Dark',
    font:'A', larger:'Increase text size', smaller:'Restore text size',
    interactive:'Interactive walkthrough', viewer:'3D test room', view3d:'3D', topView:'Top view',
    expand:'Expand view', collapse:'Exit expanded view', zoomIn:'Zoom in', zoomOut:'Zoom out', reset:'Reset view',
    labels:'Show or hide markers', drag:'Drag to rotate', marker:'Marker',
    keyboard:'Use the arrow keys to rotate, plus and minus to zoom, and Home to reset the view.',
    fallback:'3D illustration', still:'Illustration of', staticView:'Illustration of this step',
    play:'Play demo', pause:'Pause', resume:'Resume',
    read:'Read this step aloud', readTitle:'Read aloud using an English voice on this device', stopRead:'Stop reading',
    step:'Step', of:'of', details:'View references for this step', survey:'View 31 questions', pages:'pp.',
    prev:'Back', next:'Next step', restart:'Start over',
    story:'Test sequence', duration:'20–45 min total', all:'View all', overview:'All 13 steps',
    left:'Scroll left', right:'Scroll right', close:'Close', source:'PDF',
    footer:'These scenes illustrate the procedure. They show no actual test results and collect no responses.',
    helpTitle:'How to use the 3D guide',
    instructions:[
      ['Explore a step','Select Play demo to visit the three points in a scene. You can also select a marker or a matching instruction for a closer look. Select the same instruction again to return.'],
      ['Move around the room','Drag to rotate. Pinch or use the plus and minus buttons to zoom. Choose Top view for the floor plan, the circular arrow to reset, or the pin to show or hide markers.'],
      ['Choose an activity','Use Next step or Back, scroll through the previews, or select View all. Select the page numbers to open the relevant section of the ethics guide.'],
      ['Language and appearance','Use the language menu to choose English or Thai. Use the sun or moon icon to choose a light or dark theme. This browser remembers your choices. Select Device language and System to follow your device again.'],
      ['Reading and keyboard controls','Select A+ for larger text. The speaker appears if your device has a local voice for the selected language. Use Tab to focus the scene, arrow keys to rotate, + and − to zoom, Home to reset, and Esc to exit the expanded view or close a dialog.'],
      ['About this simulation','The scenes, sequence and equipment illustrate the 19-page Thai PDF. Playback time differs from the actual test duration. This guide does not access your camera or microphone, collect consent or record answers. Devices without WebGL show still images with instructions.']
    ]
  }
}
