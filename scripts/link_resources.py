from pathlib import Path
from html import escape
import json
root=Path(__file__).resolve().parents[1]
data=json.loads((root/'i18n/publications.json').read_text())
for lang,labels in {'en':['Downloads','Assessment toolkit','Consultancy proposal','AI pilot proposal','Knowledge audit','Taxonomy','Draft resources; review before use.'],'nl':['Downloads','Assessmenttoolkit','Consultancyvoorstel','AI-pilotvoorstel','Kennisaudit','Taxonomie','Conceptbronnen; beoordelen vóór gebruik.'],'de':['Downloads','Assessment-Toolkit','Beratungsangebot','KI-Pilotangebot','Wissensaudit','Taxonomie','Entwurfsressourcen; vor Nutzung prüfen.']}.items():
    if lang != 'en': continue
    path=root/f'publishing-{lang}.html'
    html=path.read_text()
    files=[(f"{p['id']}-{lang}.pdf",p[lang][0]) for p in data]+[(f'assessment-{lang}.xlsx',labels[1]),(f'proposal-{lang}.docx',labels[2]),(f'pilot-{lang}.docx',labels[3]),(f'audit-{lang}.csv',labels[4]),(f'tax-{lang}.csv',labels[5])]
    for f,_ in files:assert (root/'resources/international'/f).is_file()
    section='<section class="light" id="professional-downloads"><h2>'+labels[0]+'</h2><p>'+labels[6]+'</p><ul>'+''.join('<li><a download href="resources/international/'+f+'">'+escape(t)+' ('+f.rsplit('.',1)[1].upper()+')</a></li>' for f,t in files)+'</ul></section>'
    import re
    html=re.sub(r'<section class="light" id="professional-downloads">.*?</section>','',html,flags=re.S)
    html=html.replace('</main>',section+'</main>')
    html=re.sub(r'<p>(Editable resources in preparation|Bewerkbare bronnen in voorbereiding|Bearbeitbare Ressourcen in Vorbereitung).*?</p>','',html)
    path.write_text(html)
