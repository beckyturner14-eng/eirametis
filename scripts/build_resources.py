"""Build reviewed-source resource drafts locally; no network calls."""
import json
from pathlib import Path
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from xml.sax.saxutils import escape
from docx import Document
from docx.shared import RGBColor, Pt
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.chart import RadarChart, Reference
import csv
root=Path(__file__).resolve().parents[1]
data=json.loads((root/'i18n/publications.json').read_text())
out=root/'resources'/'international'
out.mkdir(parents=True,exist_ok=True)
labels={
'en':{'draft':'Editorial draft | Proposed guidance, not independently validated.','proposal':'Consultancy proposal','pilot':'AI pilot proposal','sections':['Client and context','Objectives and scope','Approach and deliverables','Milestones and acceptance criteria','Responsibilities and dependencies','Fees and assumptions','Risks and exclusions','Review and approval'],'prompt':'[Complete and agree with client]','note':'Working template, not a contract. No fees or commitments are implied.','maturity':'KM maturity','readiness':'AI readiness','dimension':'Dimension','score':'Score (1–5)','evidence':'Evidence','owner':'Owner','action':'Next action','average':'Average (all six required)','foundation':'Foundation','confirmed':'Confirmed (0/1)','total':'Confirmed share','dims':['Strategy','Governance','Content','People','Technology & AI','Measurement'],'found':['Prioritised use case','Named knowledge owners','Reliable source content','Documented permissions','Evaluation criteria','Operational support and adoption'],'audit':['Asset','Quality','Owner','Criticality','Review date','Action'],'tax':['Term','Parent','Definition','Owner'],'pilotextra':['Permitted use and sources','Evaluation set and thresholds','Human oversight and stop criteria','Monitoring, budget and rollback']},
'nl':{'draft':'Redactioneel concept | Voorgestelde richtlijnen, niet onafhankelijk gevalideerd.','proposal':'Consultancyvoorstel','pilot':'AI-pilotvoorstel','sections':['Klant en context','Doelen en scope','Aanpak en resultaten','Mijlpalen en acceptatiecriteria','Verantwoordelijkheden en afhankelijkheden','Kosten en aannames','Risico’s en uitsluitingen','Review en goedkeuring'],'prompt':'[Invullen en afstemmen met klant]','note':'Werktemplate, geen contract. Geen impliciete kosten of verplichtingen.','maturity':'KM-volwassenheid','readiness':'AI-gereedheid','dimension':'Dimensie','score':'Score (1–5)','evidence':'Bewijs','owner':'Eigenaar','action':'Vervolgactie','average':'Gemiddelde (alle zes vereist)','foundation':'Fundament','confirmed':'Bevestigd (0/1)','total':'Aandeel bevestigd','dims':['Strategie','Governance','Inhoud','Mensen','Technologie en AI','Meting'],'found':['Geprioriteerd gebruiksdoel','Benoemde kenniseigenaren','Betrouwbare broninhoud','Gedocumenteerde rechten','Evaluatiecriteria','Operationele ondersteuning en adoptie'],'audit':['Kennisobject','Kwaliteit','Eigenaar','Kriticiteit','Reviewdatum','Actie'],'tax':['Term','Bovenliggende term','Definitie','Eigenaar'],'pilotextra':['Toegestaan gebruik en bronnen','Evaluatieset en drempels','Menselijk toezicht en stopcriteria','Monitoring, budget en rollback']},
'de':{'draft':'Redaktioneller Entwurf | Vorgeschlagene Hinweise, nicht unabhängig validiert.','proposal':'Beratungsangebot','pilot':'KI-Pilotangebot','sections':['Kunde und Kontext','Ziele und Umfang','Ansatz und Ergebnisse','Meilensteine und Abnahmekriterien','Verantwortung und Abhängigkeiten','Kosten und Annahmen','Risiken und Ausschlüsse','Prüfung und Freigabe'],'prompt':'[Ausfüllen und mit Kunden abstimmen]','note':'Arbeitsvorlage, kein Vertrag. Keine impliziten Kosten oder Verpflichtungen.','maturity':'KM-Reifegrad','readiness':'KI-Bereitschaft','dimension':'Dimension','score':'Wert (1–5)','evidence':'Nachweis','owner':'Verantwortung','action':'Nächste Maßnahme','average':'Mittelwert (alle sechs erforderlich)','foundation':'Grundlage','confirmed':'Bestätigt (0/1)','total':'Bestätigter Anteil','dims':['Strategie','Governance','Inhalte','Menschen','Technologie und KI','Messung'],'found':['Priorisierter Anwendungsfall','Benannte Wissensverantwortliche','Verlässliche Quelleninhalte','Dokumentierte Berechtigungen','Evaluationskriterien','Betriebsunterstützung und Akzeptanz'],'audit':['Wissensobjekt','Qualität','Verantwortung','Kritikalität','Prüftermin','Maßnahme'],'tax':['Begriff','Oberbegriff','Definition','Verantwortung'],'pilotextra':['Zulässige Nutzung und Quellen','Evaluationssatz und Schwellenwerte','Menschliche Aufsicht und Abbruchkriterien','Monitoring, Budget und Rückabwicklung']}}
for lang,L in [('en',labels['en'])]:
    styles=getSampleStyleSheet()
    styles.add(ParagraphStyle(name='Brand',fontName='Helvetica-Bold',fontSize=11,textColor=HexColor('#5140B0'),spaceAfter=12))
    styles['Title'].textColor=HexColor('#101322')
    styles['Heading2'].textColor=HexColor('#5140B0')
    styles['BodyText'].leading=15
    for p in data:
        title,*sections=p[lang]
        story=[Paragraph('EIRAMETIS / COGNITIVE FUTURES',styles['Brand']),Paragraph(escape(title),styles['Title']),Paragraph(escape(L['draft']),styles['BodyText']),Spacer(1,12)]
        for section in sections:
            h,t=section.split('|',1)
            story.extend([Paragraph(escape(h),styles['Heading2']),Paragraph(escape(t),styles['BodyText'])])
        def footer(c,d):
            c.setStrokeColor(HexColor('#7865E8'));c.line(42,40,A4[0]-42,40)
            c.setFont('Helvetica',9);c.drawString(42,27,'EIRAMETIS / '+lang.upper());c.drawRightString(A4[0]-42,27,str(d.page))
        SimpleDocTemplate(str(out/f"{p['id']}-{lang}.pdf"),pagesize=A4,title=title,author='Eirametis',leftMargin=42,rightMargin=42,topMargin=42,bottomMargin=54).build(story,onFirstPage=footer,onLaterPages=footer)
    for key in ('proposal','pilot'):
        d=Document();d.core_properties.author='Eirametis'
        d.sections[0].header.paragraphs[0].text='EIRAMETIS / COGNITIVE FUTURES'
        d.add_heading(L[key],0);d.add_paragraph(L['note'])
        for h in L['sections']+(L['pilotextra'] if key=='pilot' else []):
            d.add_heading(h,1);d.add_paragraph(L['prompt'])
        for name in ('Title','Heading 1'):
            d.styles[name].font.color.rgb=RGBColor.from_string('5140B0')
        d.styles['Normal'].font.size=Pt(11)
        d.styles['Heading 1'].paragraph_format.space_before=Pt(8)
        d.styles['Heading 1'].paragraph_format.space_after=Pt(3)
        d.styles['Normal'].paragraph_format.space_after=Pt(5)
        d.save(out/f'{key}-{lang}.docx')
    w=Workbook();w.remove(w.active)
    for key,items,header,limit in [('maturity',L['dims'],L['dimension'],5),('readiness',L['found'],L['foundation'],1)]:
        s=w.create_sheet(L[key]);s.append([header,L['score'] if key=='maturity' else L['confirmed'],L['evidence'],L['owner'],L['action']])
        for item in items:s.append([item,None,None,None,None])
        s.append([L['average'] if key=='maturity' else L['total'],'=IF(COUNT(B2:B7)=6,AVERAGE(B2:B7),"")'])
        if key=='readiness':s['B8'].number_format='0%'
        else:s['B8'].number_format='0.0'
        v=DataValidation(type='whole',operator='between',formula1=1 if key=='maturity' else 0,formula2=limit,allow_blank=True);v.showErrorMessage=True;s.add_data_validation(v);v.add('B2:B7')
        s.merge_cells('A10:E11');s['A10']=L['draft'];s['A10'].alignment=Alignment(wrap_text=True)
        if key=='maturity':
            chart=RadarChart();chart.title=L[key];chart.add_data(Reference(s,min_col=2,min_row=1,max_row=7),titles_from_data=True);chart.set_categories(Reference(s,min_col=1,min_row=2,max_row=7));s.add_chart(chart,'G2')
    for key in ('audit','tax'):
        s=w.create_sheet(L[key][0]);s.append(L[key])
        with (out/f'{key}-{lang}.csv').open('w',encoding='utf-8-sig',newline='') as f:csv.writer(f).writerow(L[key])
    for s in w:
        s.freeze_panes='B2';s.sheet_view.showGridLines=False
        for c in s[1]:c.fill=PatternFill('solid',fgColor='101322');c.font=Font(color='EAF0FF',bold=True);c.alignment=Alignment(wrap_text=True)
        s.row_dimensions[1].height=30
        for col in 'ABCDE F'.replace(' ',''):s.column_dimensions[col].width=30 if col!='A' else 45
        for row in s.iter_rows(min_row=2,max_row=7,min_col=2,max_col=5):
            for c in row:c.fill=PatternFill('solid',fgColor='EAF0FF');c.font=Font(color='3659D9');c.alignment=Alignment(wrap_text=True,vertical='top')
    w.save(out/f'assessment-{lang}.xlsx')
print('Built',len(list(out.iterdir())),'files')
