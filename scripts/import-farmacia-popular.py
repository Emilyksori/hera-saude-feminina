"""Importa a planilha pública do Ministério da Saúde de 30/11/2026, sem CNPJ."""
import json
import re
import sys
import unicodedata
from collections import defaultdict
from pathlib import Path
from xml.etree import ElementTree as ET
from zipfile import ZipFile

NS = '{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'
# Grafias da planilha divergentes do catálogo territorial IBGE usado pela HERA.
CITY_ALIASES = {
    ('MG', 'sao thome das letras'): 'sao tome das letras',
    ('MG', 'dona eusebia'): 'dona euzebia',
    ('MG', 'barao de monte alto'): 'barao do monte alto',
    ('MT', 'santo antonio do leverger'): 'santo antonio de leverger',
    ('RN', "olho-d'agua do borges"): "olho d'agua do borges",
    ('SP', 'sao luis do paraitinga'): 'sao luiz do paraitinga',
    ('SE', 'gracho cardoso'): 'graccho cardoso',
}


def normalize(value):
    return re.sub(r'[\u0300-\u036f]', '', unicodedata.normalize('NFD', value)).strip().lower()


with ZipFile(sys.argv[1]) as archive:
    strings = [''.join(entry.itertext()) for entry in ET.fromstring(archive.read('xl/sharedStrings.xml'))]
    sheet = ET.fromstring(archive.read('xl/worksheets/sheet1.xml'))

states = defaultdict(lambda: defaultdict(list))
for row in sheet.iter(NS + 'row'):
    if int(row.attrib['r']) <= 4:
        continue
    fields = {}
    for cell in row:
        column = re.match(r'[A-Z]+', cell.attrib['r']).group()
        value = cell.findtext(NS + 'v')
        if value is not None:
            fields[column] = strings[int(value)].strip() if cell.get('t') == 's' else value.strip()
    if not fields:
        continue
    state = fields.get('F', '')
    if not re.fullmatch(r'[A-Z]{2}', state) or not fields.get('E'):
        raise ValueError('Linha territorial inválida: ' + row.attrib['r'])
    city = normalize(fields['E'])
    states[state][CITY_ALIASES.get((state, city), city)].append([fields.get('C', ''), fields.get('D', '')])

if len(states) != 27:
    raise ValueError('Planilha sem todas as UFs')
output = Path('public/farmacia-popular')
output.mkdir(exist_ok=True)
for state, cities in sorted(states.items()):
    (output / f'{state}.json').write_text(json.dumps(cities, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
print(sum(len(records) for cities in states.values() for records in cities.values()), 'registros em', len(states), 'UFs')
