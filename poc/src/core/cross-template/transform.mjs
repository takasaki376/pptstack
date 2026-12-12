export const n = (v, d = 6) => Math.round(v * 10 ** d) / 10 ** d;

export function bbox(objects) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const o of objects) {
    minX = Math.min(minX, o.x); minY = Math.min(minY, o.y);
    maxX = Math.max(maxX, o.x + o.w); maxY = Math.max(maxY, o.y + o.h);
  }
  return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
}

export function keepTransform(spec, sourceId, targetId, objects) {
  const route = spec.routes.find(r => r.source === sourceId && r.target === targetId);
  if (!route) throw new Error(`No route ${sourceId}->${targetId}`);
  const W = route.target_size[0], H = route.target_size[1];
  const ur = spec.keep_policy.usable_rect_normalized;
  const usable = { x: ur.x * W, y: ur.y * H, w: ur.w * W, h: ur.h * H };
  const bb = bbox(objects);
  const scale = Math.min(usable.w / bb.w, usable.h / bb.h);
  return { route, W, H, usable, bb, scale };
}

export function expectedKeepShape(o, t) {
  return {
    ...o,
    source_geometry: { x: o.x, y: o.y, w: o.w, h: o.h, rotation: o.rotation },
    x: n(t.usable.x + (o.x - t.bb.x) * t.scale),
    y: n(t.usable.y + (o.y - t.bb.y) * t.scale),
    w: n(o.w * t.scale),
    h: n(o.h * t.scale),
    rotation: o.rotation
  };
}

export function regionRect(region, W, H) {
  return { x: n(region.x * W), y: n(region.y * H), w: n(region.w * W), h: n(region.h * H) };
}

export function adaptGeometry(spec, kind, W, H) {
  const regions = spec.adapt_policy.regions_normalized;
  const title = regionRect(regions.title, W, H);
  const content = regionRect(regions.content, W, H);
  const g = { CASE_TITLE: title };
  const kr = spec.adapt_policy.kind_regions_normalized;
  if (kind === 'TABLE' || kind === 'CHART') {
    g[kind] = content;
  } else if (kind === 'COMPARE') {
    for (const name of ['NODE_A', 'NODE_B']) {
      const r = kr.COMPARE[name];
      g[name] = { x: n(r.x * W), y: n(r.y * H), w: n(r.w * W), h: n(r.h * H) };
    }
    g.EDGE = { connect: kr.COMPARE.EDGE.connect };
  } else if (kind === 'LOGO') {
    const imgW = n(kr.LOGO.LOGO_IMG.width_fraction_of_slide * W);
    const imgH = n(imgW / kr.LOGO.LOGO_IMG.aspect);
    const cx = content.x + content.w / 2, cy = content.y + content.h / 2;
    g.LOGO_IMG = { x: n(cx - imgW / 2), y: n(cy - imgH / 2), w: imgW, h: imgH, aspect: kr.LOGO.LOGO_IMG.aspect, anchor: 'content_center' };
    g.LOGO_NOTE = regionRect(kr.LOGO.LOGO_NOTE, W, H);
  }
  return g;
}
