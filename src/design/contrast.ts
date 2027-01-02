/** Choose the foreground with the highest WCAG contrast against a customizable accent. */
export function luminance(hex: string): number {
  const rgb = hex.replace(/^#/, '').match(/.{2}/g)
  if (!/^#[\da-f]{6}$/i.test(hex) || !rgb) return 0
  const [r,g,b] = rgb.map(channel => {
    const n = parseInt(channel,16)/255
    return n <= .04045 ? n/12.92 : ((n+.055)/1.055)**2.4
  })
  return .2126*r+.7152*g+.0722*b
}
export function contrastRatio(first: string, second: string): number {
  const a = luminance(first), b = luminance(second)
  return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)
}
export function accentInk(hex: string): '#000000' | '#ffffff' {
  return contrastRatio(hex, '#000000') >= contrastRatio(hex, '#ffffff') ? '#000000' : '#ffffff'
}
