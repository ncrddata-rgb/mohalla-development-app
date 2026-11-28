"""Loads or removes the made-up records in tools/test-data.json in the live Firestore database.
Run only through the "Test data" workflow in GitHub Actions. Every record id starts with "test-"
and every record has isTestData: true, so "remove" deletes exactly these records and nothing else."""
import json, os, sys, urllib.request, datetime

ACTION, TOKEN, PROJECT = sys.argv[1], os.environ['TOKEN'], 'mohalla-development-app'
BASE = f'https://firestore.googleapis.com/v1/projects/{PROJECT}/databases/(default)/documents'
DATA = json.load(open(os.path.join(os.path.dirname(__file__), 'test-data.json')))
NOW = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')

def val(v):
    if isinstance(v, bool): return {'booleanValue': v}
    if isinstance(v, int): return {'integerValue': str(v)}
    if isinstance(v, float): return {'doubleValue': v}
    if isinstance(v, list): return {'arrayValue': {'values': [val(x) for x in v]}}
    return {'stringValue': str(v)}

writes = []
for mod, records in DATA.items():
    for r in records:
        assert r['id'].startswith('test-') and r.get('isTestData') is True
        name = f'projects/{PROJECT}/databases/(default)/documents/{mod}/{r["id"]}'
        if ACTION == 'remove':
            writes.append({'delete': name})
        else:
            fields = {k: val(v) for k, v in r.items() if k != 'id'}
            fields.update(updatedBy={'stringValue': 'test-data'}, createdBy={'stringValue': 'test-data'},
                          updatedAt={'timestampValue': NOW}, createdAt={'timestampValue': NOW})
            writes.append({'update': {'name': name, 'fields': fields}})

for i in range(0, len(writes), 400):
    req = urllib.request.Request(f'{BASE}:commit', method='POST', data=json.dumps({'writes': writes[i:i + 400]}).encode(),
                                 headers={'Authorization': f'Bearer {TOKEN}', 'Content-Type': 'application/json'})
    urllib.request.urlopen(req).read()
print(f'{ACTION}: {len(writes)} records in', ', '.join(f'{m} ({len(l)})' for m, l in DATA.items()))
