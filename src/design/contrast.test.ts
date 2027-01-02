import {describe,it,expect} from 'vitest'
import {accentInk,contrastRatio} from './contrast'

describe('contraste de cores do Design System',()=>{
 it('usa a melhor cor de texto para cada acento editável',()=>{
  for(const color of ['#8952f6','#6246cd','#000000','#ffffff','#777777','#ff0000','#22c55e','#f59e0b','#60a5fa','#0f172a']){
   expect(contrastRatio(color,accentInk(color))).toBeGreaterThanOrEqual(4.5)
  }
 })
 it('mede preto e branco sem arredondar o limiar',()=>{
  expect(contrastRatio('#000000','#ffffff')).toBeCloseTo(21)
  expect(contrastRatio('#777777','#777777')).toBe(1)
 })
})
