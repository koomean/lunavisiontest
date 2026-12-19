import './intro.css'

const glide = 'cubic-bezier(.22,.76,.23,1)'
const travel = 'cubic-bezier(.65,0,.22,1)'

function between(from, to) {
  return `translate(${to.x - from.x}px, ${to.y - from.y}px) scale(${to.width / from.width})`
}

// Sample the same curve the ink follows, so the tip keeps contact at every size.
function penFrames(path) {
  const length = path.getTotalLength()
  return Array.from({length: 101}, (_, i) => {
    const {x, y} = path.getPointAtLength(length * i / 100)
    return {transform: `translate(${x}px,${y}px)`, opacity: Math.min(1, i / 5, (100 - i) / 5)}
  })
}

export function setupIntro(reduced, beforeReplay) {
  const firstVisit = document.documentElement.classList.contains('intro-pending')
  document.documentElement.classList.remove('intro-pending')
  const dialog = document.getElementById('luna-intro')
  if (!dialog.showModal || !dialog.animate) return

  const brand = document.querySelector('header .brand')
  const replay = document.getElementById('intro-replay')
  const find = selector => dialog.querySelector(selector)
  const skip = find('#skip-intro')
  const logo = find('.intro-logo')
  const word = find('.intro-word')
  const moon = brand.querySelector('.brand-icon').cloneNode(true)
  logo.prepend(moon)
  const ink = find('.ink')
  const sky = find('.intro-sky')
  const orbit = find('.orbit')
  const caption = find('.intro-caption')

  let current
  function finish() {
    if (!current) return
    clearTimeout(current.timer)
    for (const animation of current.animations) animation.cancel()
    current = null
    dialog.close()
    logo.classList.remove('compact')
    logo.removeAttribute('style')
    moon.removeAttribute('style')
  }

  async function sequence(run) {
    function animate(element, frames, duration, delay = 0, easing = glide) {
      const animation = element.animate(frames, {duration, delay, easing, fill:'both'})
      run.animations.push(animation)
      return animation
    }
    const reveal = {opacity:[0, 1], transform:['translateY(12px)', 'none']}
    animate(orbit, {opacity:[0, 1], transform:['rotate(-32deg) scale(.88)', 'none']}, 1250)
    animate(moon, {opacity:[0, 1], transform:['translateY(14px) rotate(-12deg)', 'none']}, 530)
    animate(word, reveal, 450, 145)
    animate(caption, reveal, 440, 320)
    animate(find('.nib'), penFrames(ink), 640, 800, 'ease-in-out')
    animate(ink, {strokeDashoffset:[1, 0]}, 640, 800, 'ease-in-out')
    await animate(find('.suffix'), {opacity:[1, 0], transform:['none','translateY(-.09em)']}, 250, 1550).finished

    // Lay out the compact version using the header's actual proportions, then
    // animate its parts from the coordinates they occupied in the full word.
    const oldMoon = moon.getBoundingClientRect()
    const oldName = word.firstElementChild.getBoundingClientRect()
    const brandStyle = getComputedStyle(brand)
    const ratio = parseFloat(getComputedStyle(logo).fontSize) / parseFloat(brandStyle.fontSize)
    const diameter = brand.querySelector('.brand-icon').getBoundingClientRect().width
    logo.style.gap = parseFloat(brandStyle.columnGap) * ratio + 'px'
    moon.style.width = moon.style.height = diameter * ratio + 'px'
    logo.classList.add('compact')
    const newMoon = moon.getBoundingClientRect()
    const newName = word.firstElementChild.getBoundingClientRect()
    animate(moon, {transform:[between(newMoon, oldMoon), 'none']}, 440)
    animate(word, {transform:[between(newName, oldName), 'none']}, 440)
    animate(caption, {opacity:[1, 0]}, 330)
    await animate(find('.brand-dot'), {opacity:[0, 1]}, 260, 275).finished

    const destination = between(logo.getBoundingClientRect(), brand.getBoundingClientRect())
    animate(skip, {opacity:[1, 0]}, 200)
    animate(sky, {opacity:[1, 0]}, 535, 175, 'ease-in-out')
    await animate(logo, {transform:['none', destination]}, 730, 0, travel).finished
  }

  function play() {
    if (current || reduced.matches || document.hidden) return
    try { sessionStorage.setItem('lunavisiontest.intro-seen', '1') } catch { /* Storage is optional. */ }
    dialog.showModal()
    const run = current = {animations:[], timer:setTimeout(finish, 4500)}
    sequence(run).catch(error => {
      if (error.name !== 'AbortError') console.warn('LunaV intro', error)
    }).finally(() => {
      if (current === run) finish()
    })
  }

  replay.hidden = reduced.matches
  replay.onclick = () => {
    beforeReplay()
    window.scrollTo({top:0, behavior:'instant'})
    brand.focus({preventScroll:true})
    play()
  }
  skip.onclick = finish
  dialog.oncancel = event => { event.preventDefault(); finish() }
  reduced.addEventListener('change', () => {
    replay.hidden = reduced.matches
    if (reduced.matches) finish()
  })
  for (const event of ['pagehide', 'hashchange', 'beforeprint']) window.addEventListener(event, finish)
  // During docking the target is fixed in viewport pixels.
  window.addEventListener('resize', () => { if (logo.classList.contains('compact')) finish() })
  document.addEventListener('visibilitychange', () => { if (document.hidden) finish() })

  if (firstVisit && !location.hash) play()
}
