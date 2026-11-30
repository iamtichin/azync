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
assert not list((root/'.github/workflows').glob('*.yml')), 'Unexpected active workflow'
print(f'PASS: {len(tasks)} task cards, acyclic graph, {len(gates)} gate records, 22 LV mappings. Documentation integrity only; gate outcomes require owner review.')
