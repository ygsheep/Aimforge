export interface Point {
  x: number
  y: number
}

export interface Rect {
  x: number
  y: number
  width: number
  height: number
}

export interface Circle {
  cx: number
  cy: number
  radius: number
}

export function pointInRect(point: Point, rect: Rect): boolean {
  return (
    point.x >= rect.x &&
    point.x <= rect.x + rect.width &&
    point.y >= rect.y &&
    point.y <= rect.y + rect.height
  )
}

export function pointInCircle(point: Point, circle: Circle): boolean {
  const dx = point.x - circle.cx
  const dy = point.y - circle.cy
  return dx * dx + dy * dy <= circle.radius * circle.radius
}

export function rectsIntersect(a: Rect, b: Rect): boolean {
  return !(
    a.x + a.width < b.x ||
    b.x + b.width < a.x ||
    a.y + a.height < b.y ||
    b.y + b.height < a.y
  )
}

export function normalizeRect(rect: Rect): Rect {
  if (rect.width < 0) {
    rect.x += rect.width
    rect.width = -rect.width
  }
  if (rect.height < 0) {
    rect.y += rect.height
    rect.height = -rect.height
  }
  return rect
}

export function distance(a: Point, b: Point): number {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2)
}