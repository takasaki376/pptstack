import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { n, bbox, keepTransform, expectedKeepShape, adaptGeometry } from '../../core/cross-template/transform.mjs';

const root = process.cwd();
const rel = p => path.relative(root, p).replaceAll('\\', '/');
const readJson = p => JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));
const hash = p => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const put = (p, value) => {
  if (fs.existsSync(p)) throw new Error('Preserve existing output: ' + rel(p));
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(value, null, 2) + '\n');
};
const specPath = path.join(root, 'poc/expected/FX03/cross-template/spec.json');
const spec = readJson(specPath);
const outDir = path.join(root, 'poc/expected/FX03/cross-template');
const fixtureDir = path.join(root, 'poc/fixtures/FX03/cross-template');
const snaps = {};
for (const id of ['A', 'B']) snaps[id] = readJson(path.join(fixtureDir, `source-${id}.snapshot.json`));
const templateFixedPath = path.join(fixtureDir, 'template-fixed-elements.json');
const templateFixed = readJson(templateFixedPath);
const createResult = readJson(path.join(fixtureDir, 'create-result.json'));
const normalizeResult = readJson(path.join(fixtureDir, 'normalize-a-result.json'));

const routes = spec.routes;
const kinds = spec.kinds;
const policies = spec.policies;
const caseId = (route, policy, kind) => `CT-${route}-${policy}-${kind}`;

function slideFor(sourceId, kind) {
  const snap = snaps[sourceId];
  const want = `CT-${sourceId}-${kind}`;
  const slide = snap.slides.find(s => s.name === want);
  if (!slide) throw new Error(`Missing ${want}`);
  return slide;
}
function transferObjects(slide) {
  return slide.objects.filter(o => !spec.transfer_scope.excluded_direct_shapes.includes(o.name));
}
const cases = [];
const keepCases = {};
const adaptCases = {};
for (const route of routes) {
  for (const policy of policies) {
    for (const kind of kinds) {
      const id = caseId(route.id, policy, kind);
      const srcId = route.source, dstId = route.target;
      const slide = slideFor(srcId, kind);
      const W = route.target_size[0], H = route.target_size[1];
      const base = {
        id,
        route: route.id,
        source: srcId,
        target: dstId,
        source_slide_name: slide.name,
        source_slide_index: slide.index,
        kind,
        policy,
        source_size: route.source_size,
        target_size: route.target_size,
        content: {
          table: spec.content.table,
          chart: spec.content.chart,
          compare: spec.content.compare,
          logo: { ...spec.content.logo, image_sha256: createResult.logo_sha256 }
        }[kind === 'TABLE' ? 'table' : kind === 'CHART' ? 'chart' : kind === 'COMPARE' ? 'compare' : 'logo'],
        edit_targets: spec.evaluation.manual_targets[kind],
        fixed_expected: spec.expected_fixed_elements.expected_counts
      };
      if (policy === 'KEEP') {
        const objects = transferObjects(slide);
        const t = keepTransform(spec, srcId, dstId, objects);
        keepCases[id] = {
          id, route: route.id, source: srcId, target: dstId, kind, policy,
          source_slide_name: slide.name, target_size: route.target_size,
          transform: { usable_rect: t.usable, source_bbox: t.bb, scale: n(t.scale) },
          shapes: objects.map(o => expectedKeepShape(o, t))
        };
        cases.push({ ...base, oracle: 'keep-geometry.json', reference_required: true });
      } else {
        const g = adaptGeometry(spec, kind, W, H);
        adaptCases[id] = {
          id, route: route.id, source: srcId, target: dstId, kind, policy,
          source_slide_name: slide.name, target_size: route.target_size,
          master_layout: spec.adapt_policy.master_mapping[dstId],
          regions: spec.adapt_policy.regions_normalized,
          geometry: g,
          attributes: {
            font_name: 'Yu Gothic',
            autosize: 'none_for_text_boxes',
            colors: spec.adapt_policy.attribute_conversion.colors,
            font_sizes: spec.adapt_policy.attribute_conversion.font_size,
            chart: spec.adapt_policy.attribute_conversion.chart,
            table: spec.adapt_policy.attribute_conversion.table,
            compare: spec.adapt_policy.attribute_conversion.compare,
            logo: spec.adapt_policy.attribute_conversion.logo
          }
        };
        cases.push({ ...base, oracle: 'adapt-cases.json', reference_required: false });
      }
    }
  }
}

const fixedElements = {
  version: '0.1',
  created_before_execution: true,
  destination_fixed_expected: spec.expected_fixed_elements,
  templates: Object.fromEntries(routes.map(r => [r.target, {
    path: `poc/fixtures/FX02/${r.target}.pptx`,
    sha256: hash(path.join(root, `poc/fixtures/FX02/${r.target}.pptx`)),
    width: r.target_size[0], height: r.target_size[1],
    master1_layout1: `FX02-${r.target}-M1-L1`,
    fixed_shapes_observed: templateFixed.templates.find(t => t.id === r.target).masters[0].fixed_shapes
  }]))
};

const sourceManifest = {
  version: '0.1',
  created_before_execution: true,
  spec: { path: rel(specPath), sha256: hash(specPath) },
  sources: Object.fromEntries(['A', 'B'].map(id => {
    const p = path.join(fixtureDir, `source-${id}.pptx`);
    return [id, { path: rel(p), sha256: hash(p), snapshot: rel(path.join(fixtureDir, `source-${id}.snapshot.json`)), snapshot_sha256: hash(path.join(fixtureDir, `source-${id}.snapshot.json`)) }];
  })),
  bases: {
    FX03_source: { path: 'poc/fixtures/FX03/source.pptx', sha256: hash(path.join(root, 'poc/fixtures/FX03/source.pptx')) },
    FX02_A: { path: 'poc/fixtures/FX02/A.pptx', sha256: hash(path.join(root, 'poc/fixtures/FX02/A.pptx')) },
    FX02_B: { path: 'poc/fixtures/FX02/B.pptx', sha256: hash(path.join(root, 'poc/fixtures/FX02/B.pptx')) },
    FX02_C: { path: 'poc/fixtures/FX02/C.pptx', sha256: hash(path.join(root, 'poc/fixtures/FX02/C.pptx')) }
  },
  logo: { path: spec.logo.file, sha256: hash(path.join(root, spec.logo.file)), provenance: spec.logo.provenance, license: spec.logo.license },
  creation: { script: 'poc/src/adapters/cross-template/create-sources.ps1', result: rel(path.join(fixtureDir, 'create-result.json')), result_sha256: hash(path.join(fixtureDir, 'create-result.json')), note: 'A titles normalized after subset; current source-A hash supersedes create-result A hash' },
  normalization: { script: 'poc/src/adapters/cross-template/normalize-source-a.ps1', result: rel(path.join(fixtureDir, 'normalize-a-result.json')), result_sha256: hash(path.join(fixtureDir, 'normalize-a-result.json')) },
  previews: ['poc/fixtures/FX03/cross-template/previews-A/', 'poc/fixtures/FX03/cross-template/previews-B/'],
  template_fixed_observed: { path: rel(templateFixedPath), sha256: hash(templateFixedPath) },
  normal_confirmation: 'pending_user_review_of_previews_and_snapshots',
  license: spec.license,
  approval: 'proposed_unapproved'
};

put(path.join(outDir, 'cases.json'), { version: '0.1', created_before_execution: true, count: cases.length, cases });
put(path.join(outDir, 'keep-geometry.json'), { version: '0.1', created_before_execution: true, policy: spec.keep_policy, cases: keepCases });
put(path.join(outDir, 'adapt-cases.json'), { version: '0.1', created_before_execution: true, policy: spec.adapt_policy, cases: adaptCases });
put(path.join(outDir, 'fixed-elements.json'), fixedElements);
put(path.join(outDir, 'source-manifest.json'), sourceManifest);
console.log(JSON.stringify({ ok: true, cases: cases.length, keep: Object.keys(keepCases).length, adapt: Object.keys(adaptCases).length }));
