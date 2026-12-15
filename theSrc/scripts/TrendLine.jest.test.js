/**
 * @jest-environment jsdom
 *
 * NB jsdom because the labels are drawn into an SVG and sanitized with DOMPurify, which needs a window.
 */
import d3 from 'd3'
import RectPlot from './RectPlot'
import TrendLine from './TrendLine'

// Two points per group, so each group draws a line and labels its arrowhead.
const drawTrendLabels = (config) => {
  const labels = RectPlot.prototype.combineLabelsAndAnnotations(config)
  const pts = labels.map((l, i) => ({ x: 10 * i, y: 10 * i, r: 2, id: i, group: Math.floor(i / 2) }))
  const labs = labels.map((text, i) => ({ text, url: '', id: i }))
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  new TrendLine(pts, labs).drawLabelsWith('test', d3.select(svg), () => {})
  return Array.from(svg.querySelectorAll('.plt-test-lab'))
}

describe('TrendLine labels', () => {
  test('show apostrophes and ampersands as typed', () => {
    const texts = drawTrendLabels({ label: ['Joe\'s Diner', 'Joe\'s Diner', 'Fish & Chips', 'Fish & Chips'] })
    expect(texts.map(t => t.textContent)).toEqual(['Joe\'s Diner', 'Fish & Chips'])
  })

  test('render annotation markup', () => {
    const texts = drawTrendLabels({
      label: ['Brand', 'Brand'],
      preLabelAnnotations: ['<tspan style="fill:#FF0000">+</tspan>', ''],
    })
    expect(texts[0].textContent).toBe('+Brand')
    expect(texts[0].querySelector('tspan').getAttribute('style')).toBe('fill:#FF0000')
  })

  test('strip scripts and event handlers from annotations', () => {
    const texts = drawTrendLabels({
      label: ['Brand', 'Brand'],
      preLabelAnnotations: ['<tspan onclick="hack()">+</tspan><script>hack()</script>', ''],
    })
    expect(texts[0].querySelector('script')).toBeNull()
    expect(texts[0].querySelector('tspan').hasAttribute('onclick')).toBe(false)
  })
})
