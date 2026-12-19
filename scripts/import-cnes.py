"""Gera um catálogo compacto fora do servidor, usando só a biblioteca padrão."""
import csv
import gzip
import io
import json
import re
import sys
import unicodedata
import zipfile
import xml.etree.ElementTree as xml
from collections import Counter, defaultdict
from datetime import date
from pathlib import Path

CNES = 'https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/CNES/cnes_estabelecimentos_csv.zip'
IBGE = 'https://geoftp.ibge.gov.br/organizacao_do_territorio/estrutura_territorial/divisao_territorial/2025/DTB_2025.zip'
UF = dict(zip('11 12 13 14 15 16 17 21 22 23 24 25 26 27 28 29 31 32 33 35 41 42 43 50 51 52 53'.split(),
              'RO AC AM RR PA AP TO MA PI CE RN PB PE AL SE BA MG ES RJ SP PR SC RS MS MT GO DF'.split()))
TARGET = Path('backend/data/cnes.pack')


def cities(archive):
    with zipfile.ZipFile(archive) as dtb:
        data = dtb.read('RELATORIO_DTB_BRASIL_2025_MUNICIPIOS.ods')
    with zipfile.ZipFile(io.BytesIO(data)) as ods:
        tree = xml.fromstring(ods.read('content.xml'))
    output = {}
    for row in tree.iterfind('.//{*}table-row'):
        cells = [''.join(c.itertext()).strip() for c in row]
        if len(cells) >= 9 and re.fullmatch(r'\d{7}', cells[7]):
            output[cells[7][:6]] = [UF[cells[0]], cells[8]]
    if len(output) < 5500:
        raise ValueError('Revisar DTB')
    return output


def categories(code, name):
    n = unicodedata.normalize('NFD', name.upper()).encode('ascii', 'ignore').decode()
    if code == '2':
        yield 'UBS'
    if code == '70':
        yield 'CAPS'
    if code in ('5', '7'):
        yield 'Hospital'
    if code == '73' and re.search(r'\bUPA\b', n):
        yield 'UPA'
    if code in ('5', '7') and re.search(r'\bMATERNIDADE\b', n):
        yield 'Maternidade'
    if re.search(r'\bCENTRO DE REFERENCIA\b.*\bSAUDE\b.*\bMULHER\b', n):
        yield 'Referência em saúde da mulher'


def clean(value):
    text = ' '.join(value.split())
    return '' if text.upper() in ('NULL', 'NAO INFORMADO', 'IGNORADO', '-') else text


def point(r):
    try:
        lat, lon = float(r['NU_LATITUDE']), float(r['NU_LONGITUDE'])
        if -34 <= lat <= 6 and -74 <= lon <= -32:
            return [round(lat, 6), round(lon, 6)]
    except ValueError:
        pass
    return None


def encode(value):
    return json.dumps(value, separators=(',', ':'), ensure_ascii=False).encode()


def build(cnes, dtb):
    towns = cities(dtb)
    groups = defaultdict(list)
    seen, totals = set(), Counter()
    with zipfile.ZipFile(cnes) as archive:
        item = archive.getinfo('cnes_estabelecimentos.csv')
        snapshot = date(*item.date_time[:3]).isoformat()
        with archive.open(item) as stream:
            for r in csv.DictReader(io.TextIOWrapper(stream, encoding='latin1'), delimiter=';'):
                city = r['CO_IBGE']
                if r['CO_MOTIVO_DESAB'] or r['CO_AMBULATORIAL_SUS'] != 'SIM' or city not in towns:
                    continue
                name = clean(r['NO_FANTASIA'])
                kinds = list(categories(r['TP_UNIDADE'], name))
                if not kinds or not name:
                    continue
                key = r['CO_CNES'].zfill(7)
                if key in seen or not re.fullmatch(r'\d{7}', key):
                    raise ValueError('CNES inválido ou duplicado')
                seen.add(key)
                totals.update(kinds)
                address = clean(r['NO_LOGRADOURO'])
                number = clean(r['NU_ENDERECO'])
                if address and number:
                    address += ', ' + number
                services = [text for col, text in [('ST_ATEND_AMBULATORIAL', 'Atendimento ambulatorial'),
                            ('ST_ATEND_HOSPITALAR', 'Atendimento hospitalar'), ('ST_CENTRO_OBSTETRICO', 'Centro obstétrico'),
                            ('ST_CENTRO_NEONATAL', 'Centro neonatal'), ('ST_CENTRO_CIRURGICO', 'Centro cirúrgico')]
                            if r[col] in ('1', '1.0')]
                groups[city].append(dict(id=key, name=name, kinds=kinds, address=address,
                    area=clean(r['NO_BAIRRO']), phone=clean(r['NU_TELEFONE']), shift=clean(r['DS_TURNO_ATENDIMENTO']),
                    point=point(r), services=services))
    if len(groups) < 5000 or len(totals) != 6:
        raise ValueError('Verifique os filtros e as fontes')
    index = {}
    temp = TARGET.with_suffix('.tmp')
    with temp.open('wb') as f:
        for code, (uf, name) in sorted(towns.items()):
            items = sorted(groups.get(code, []), key=lambda x: x['name'])
            data = gzip.compress(encode(items), mtime=0)
            index[code] = [uf, name, f.tell(), len(data)]
            f.write(data)
        summary = dict(date=snapshot, total=len(seen), cities=len(groups), states=len(set(t[0] for t in towns.values())),
                       categories=totals, located=sum(bool(v['point']) for rows in groups.values() for v in rows))
        meta = encode(dict(summary=summary, index=index))
        f.write(meta)
        f.write(len(meta).to_bytes(4, 'big'))
    temp.replace(TARGET)
    print(json.dumps(summary, ensure_ascii=False, indent=2))
    print('Bytes', TARGET.stat().st_size)


if __name__ == '__main__':
    build(*sys.argv[1:])
