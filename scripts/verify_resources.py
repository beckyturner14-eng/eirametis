from pathlib import Path
import csv
from pypdf import PdfReader
from docx import Document
from openpyxl import load_workbook
import json
root=Path(__file__).resolve().parents[1]
out=root/'resources/international'
data=json.loads((root/'i18n/publications.json').read_text())
for lang in ('en','nl','de'):
    for p in data:
        f=out/f"{p['id']}-{lang}.pdf"
        reader=PdfReader(f)
        assert len(reader.pages)>0
        assert p[lang][0] in ' '.join(' '.join(page.extract_text().split()) for page in reader.pages), f
    for key in ('proposal','pilot'):
        d=Document(out/f'{key}-{lang}.docx')
        assert len(d.paragraphs)>=18
    w=load_workbook(out/f'assessment-{lang}.xlsx')
    assert len(w.sheetnames)==4
    for s in w.worksheets[:2]:
        assert s['B8'].value=='=IF(COUNT(B2:B7)=6,AVERAGE(B2:B7),"")'
        assert len(s.data_validations.dataValidation)==1
    assert len(w.worksheets[0]._charts)==1
    for key,n in [('audit',6),('tax',4)]:
        with (out/f'{key}-{lang}.csv').open(encoding='utf-8-sig') as f:
            assert len(next(csv.reader(f)))==n
assert len(list(out.iterdir()))==24
print('24 resources passed structural verification; visual and native-language review still required.')
