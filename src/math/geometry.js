// Pure 2D geometry helpers. No DOM or game-state dependencies.

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function smoothstep(t) {
    return t * t * (3 - 2 * t);
  }

  function angleDifference(a, b) {
    let difference = a - b;
    while (difference > Math.PI) difference -= Math.PI * 2;
    while (difference < -Math.PI) difference += Math.PI * 2;
    return difference;
  }

  function rectsOverlap(a, b) {
    return a.left < b.right && a.right > b.left && a.bottom < b.top && a.top > b.bottom;
  }

  function segmentRectT(x1, y1, x2, y2, left, right, bottom, top) {
    let t0 = 0;
    let t1 = 1;
    const dx = x2 - x1;
    const dy = y2 - y1;

    const clip = (p, q) => {
      if (Math.abs(p) < 1e-9) return q >= 0;
      const r = q / p;
      if (p < 0) {
        if (r > t1) return false;
        if (r > t0) t0 = r;
      } else {
        if (r < t0) return false;
        if (r < t1) t1 = r;
      }
      return true;
    };

    if (!clip(-dx, x1 - left)) return null;
    if (!clip(dx, right - x1)) return null;
    if (!clip(-dy, y1 - bottom)) return null;
    if (!clip(dy, top - y1)) return null;
    if (t0 > t1) return null;
    return t0;
  }

  function segmentCircleT(x1, y1, x2, y2, cx, cy, radius) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lengthSq = dx * dx + dy * dy;
    let t = 0;
    if (lengthSq > 1e-9) {
      t = clamp(((cx - x1) * dx + (cy - y1) * dy) / lengthSq, 0, 1);
    }
    const closestX = x1 + dx * t;
    const closestY = y1 + dy * t;
    return Math.hypot(cx - closestX, cy - closestY) <= radius ? t : null;
  }

  function pointInPolygon(px, py, vertices) {
    let inside = false;
    for (let i = 0, j = vertices.length - 1; i < vertices.length; j = i, i += 1) {
      const a = vertices[i];
      const b = vertices[j];
      const intersect =
        a.y > py !== b.y > py &&
        px < ((b.x - a.x) * (py - a.y)) / (b.y - a.y) + a.x;
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function segmentSegmentT(ax, ay, bx, by, cx, cy, dx, dy) {
    const rX = bx - ax;
    const rY = by - ay;
    const sX = dx - cx;
    const sY = dy - cy;
    const denominator = rX * sY - rY * sX;
    if (Math.abs(denominator) < 1e-9) return null;
    const qpx = cx - ax;
    const qpy = cy - ay;
    const t = (qpx * sY - qpy * sX) / denominator;
    const u = (qpx * rY - qpy * rX) / denominator;
    if (t >= 0 && t <= 1 && u >= 0 && u <= 1) return t;
    return null;
  }

  function segmentMonsterT(x1, y1, x2, y2, monster) {
    if (monster.shape === "triangle" || monster.shape === "diamond") {
      const vertices =
        monster.shape === "diamond"
          ? [
              { x: monster.x, y: monster.y + monster.halfH },
              { x: monster.x + monster.halfW, y: monster.y },
              { x: monster.x, y: monster.y - monster.halfH },
              { x: monster.x - monster.halfW, y: monster.y },
            ]
          : [
              { x: monster.x, y: monster.y + monster.halfH },
              { x: monster.x - monster.halfW, y: monster.y - monster.halfH },
              { x: monster.x + monster.halfW, y: monster.y - monster.halfH },
            ];
      if (pointInPolygon(x1, y1, vertices)) return 0;
      let best = null;
      for (let i = 0; i < vertices.length; i += 1) {
        const t = segmentSegmentT(
          x1,
          y1,
          x2,
          y2,
          vertices[i].x,
          vertices[i].y,
          vertices[(i + 1) % vertices.length].x,
          vertices[(i + 1) % vertices.length].y
        );
        if (t !== null && (best === null || t < best)) best = t;
      }
      return best;
    }
    return segmentCircleT(x1, y1, x2, y2, monster.x, monster.y, monster.r + 0.02);
  }

export { clamp, lerp, smoothstep, angleDifference, rectsOverlap, segmentRectT, segmentCircleT, pointInPolygon, segmentSegmentT, segmentMonsterT };
