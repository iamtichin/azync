from pathlib import Path
import json, re
root=Path(__file__).resolve().parents[1]
base=root/'docs/sprints/sprint-00'
tasks=json.loads((base/'backlog.json').read_text(encoding='utf-8'))
gates=json.loads((root/'docs/poc/gate-register.json').read_text(encoding='utf-8'))
ids={t['id'] for t in tasks}; assert len(ids)==len(tasks)
for t in tasks:
    assert (root/t['path']).is_file(), t['id']
    assert set(t['dependencies']) <= ids, t['id']
    assert t['status'] in {'NOT_STARTED', 'REVIEW', 'BLOCKED', 'DONE'}, t['id']
seen=set()
while len(seen)<len(tasks):
    ready={t['id'] for t in tasks if t['id'] not in seen and set(t['dependencies'])<=seen}
    assert ready, 'Dependency cycle'
    seen |= ready
assert all(g['execution'] in {'NOT_RUN', 'PARTIAL', 'COMPLETE'} and g['decision'] in {'PENDING', 'CONDITIONAL', 'ACCEPTED', 'REJECTED', 'DEFERRED'} and g['tasks'] and set(g['tasks'])<=ids for g in gates)
assert all(g['execution']=='NOT_RUN' or (root/g['evidence']).is_file() for g in gates)
assert set(g['id'] for g in gates)=={g for t in tasks for g in t['gates']}
assert len({g['id'] for g in gates})==len(gates)
accept=(root/'docs/testing/ACCEPTANCE.md').read_text(encoding='utf-8')
assert len(re.findall(r'^\| LV-\d{2} \|',accept,re.M))==22
assert (root/'AGENTS.md').exists()
wf_dir=root/'.github/workflows'
wf_files=list(wf_dir.glob('*.yml'))+list(wf_dir.glob('*.yaml'))
wf_names={p.name for p in wf_files}
required_wfs={'ci.yml', 'integration.yml', 'mobile.yml', 'security.yml'}
assert required_wfs <= wf_names, f'Missing required workflows: {sorted(required_wfs - wf_names)}'
for p in wf_files:
    assert not p.name.startswith('deploy-') and not p.name.startswith('release.'), f'Forbidden deployment/release workflow: {p.name}'
    text=p.read_text(encoding='utf-8')
    assert 'pull_request_target' not in text, f'Forbidden pull_request_target in {p.name}'
    assert re.search(r'(?m)^permissions:\s*\r?\n\s+contents:\s*read\s*$', text), f'Missing top-level permissions: contents: read in {p.name}'
    for idx, line in enumerate(text.splitlines(), 1):
        stripped=line.split('#', 1)[0]
        m=re.search(r'\buses:\s*([^\s]+)', stripped)
        if m:
            ref=m.group(1).strip('"\'')
            assert re.match(r'^[^@]+@[0-9a-f]{40}$', ref), f'Unpinned action in {p.name}:{idx}: {ref}'
print(f'PASS: {len(tasks)} task cards, acyclic graph, {len(gates)} gate records, 22 LV mappings, {len(wf_files)} SHA-pinned workflows. Documentation integrity only; gate outcomes require owner review.')
