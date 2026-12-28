"""Extrai o documento local por células e conserva a referência à fonte.

Executar com Python que tenha pdfplumber instalado. O resultado deve ser
revisado contra o PDF antes de ser considerado uma transcrição validada.
"""
import json
import re
from pathlib import Path
import pdfplumber

ROOT = Path(__file__).resolve().parent.parent
PDF = ROOT / 'BNCCComputaoCompletodiagramado.pdf'
OUT = ROOT / 'data' / 'bncc.json'
CODE = re.compile(r'\((EI\d{2}CO\d+|EF\d{2}CO\d+|EM\d{2}CO\d+)\)')
TSET = {'text_x_tolerance': 0.6, 'text_y_tolerance': 3}

def clean(text):
    return re.sub(r'[ \t]+', ' ', (text or '')).strip()

def sentence(text):
    # Text line wraps are typographical; embedded list line breaks are retained elsewhere.
    # In the source page 58 the word "responsabilidade" is broken between
    # two lines, without a hyphen. Restore the contiguous word before joining.
    text = re.sub(r'responsabilidad\s*\n\s*e\b', 'responsabilidade', text or '')
    return re.sub(r'\s*\n\s*', ' ', clean(text))

def stage_for(p):
    if p < 14: return 'Educação Infantil'
    if p < 64: return 'Ensino Fundamental'
    return 'Ensino Médio'

def section_for(p, code):
    if p < 14: return 'Educação Infantil', None
    if p >= 66: return 'Ensino Médio', None
    if 38 <= p <= 40: return 'Por etapa - 1º ao 5º ano', None
    if 60 <= p <= 62: return 'Por etapa - 6º ao 9º ano', None
    grade = int(code[2:4])
    return f'{grade}º ano', f'{grade}º ano'

def extract_table(page):
    tables = page.find_tables(table_settings=TSET)
    if len(tables) != 1: raise ValueError(f'Page {page.page_number}: {len(tables)} tables')
    table = tables[0]
    return table, table.extract(x_tolerance=0.6, y_tolerance=3)

def normalize_axis(text):
    value = sentence(text)
    # Vertical labels are extracted in reverse character order by pdfplumber.
    for label in ['PENSAMENTO COMPUTACIONAL', 'MUNDO DIGITAL', 'CULTURA DIGITAL']:
        if re.sub(r'\s+', '', value.upper()) in (label.replace(' ', ''), label.replace(' ', '')[::-1]):
            return label
    return value

def find_cell_covering_row(table, rows, column, y, default=''):
    for i, row in enumerate(table.rows):
        if column >= len(row.cells): continue
        cell = row.cells[column]
        if cell and cell[1] - .1 <= y <= cell[3] + .1:
            return clean(rows[i][column])
    return default

def page_rows(pdf, n, context):
    tab, rows = extract_table(pdf.pages[n-1])
    nxt, following = extract_table(pdf.pages[n])
    out = []
    for i, row in enumerate(rows[1:], 1):
        matches = [(j, CODE.search(c or '')) for j,c in enumerate(row)]
        matches = [(j,m) for j,m in matches if m]
        if not matches: continue
        if len(matches) != 1: raise ValueError(f'Page {n} row {i}: {len(matches)} codes')
        code_col, match = matches[0]
        code = match.group(1)
        cell = tab.rows[i].cells[code_col]
        if not cell: raise ValueError(f'Page {n} missing code cell {code}')
        y = (cell[1]+cell[3])/2
        obj_parts = []
        if n < 14:
            axis = normalize_axis(find_cell_covering_row(tab,rows,0,y))
            obj, comp = '', ''
        elif n < 64:
            axis = normalize_axis(find_cell_covering_row(tab,rows,0,y))
            objcols = list(range(1,code_col))
            obj_parts = [sentence(find_cell_covering_row(tab,rows,j,y)) for j in objcols]
            # In years 6–9, the final column before the coded skill is a
            # shared general skill; retain as its own field, not an object.
            comp = obj_parts.pop() if len(obj_parts) >= 3 else ''
            obj_parts = list(filter(None,obj_parts))
            obj = ' / '.join(obj_parts)
        else:
            axis, obj = '', ''
            comp = sentence(find_cell_covering_row(tab,rows,0,y))
        # Rows on adjacent pages share the same vertical boundaries.
        candidates = []
        for k, other in enumerate(nxt.rows[1:],1):
            cells = [c for c in other.cells if c and c[2] > 30]
            if cells and min(cell[3],cells[0][3]) - max(cell[1],cells[0][1]) > 2:
                candidates.append(k)
        if not candidates: raise ValueError(f'Page {n} {code} has no aligned rows')
        explanation_parts, example_parts = [], []
        for index in candidates:
            other = following[index]
            values = [clean(x) for x in other[1:]]
            if n < 14:
                explanation, examples = '', values[-1]
            elif n in (60, 62):
                # The published PDF has no detectable vertical line between the
                # explanation and example on pages 61 and 63. Their columns are
                # nevertheless visually separate; crop using their text positions.
                other_cell = next(c for c in nxt.rows[index].cells if c and c[2] > 30)
                top, bottom = max(0,other_cell[1]), min(pdf.pages[n].height,other_cell[3])
                page = pdf.pages[n]
                explanation = clean(page.within_bbox((28,top,328,bottom)).extract_text(x_tolerance=0.6, y_tolerance=3))
                examples = clean(page.within_bbox((328,top,539,bottom)).extract_text(x_tolerance=0.6, y_tolerance=3))
            else:
                explanation, examples = (values + ['', ''])[:2]
            if explanation: explanation_parts.append(explanation)
            if examples: example_parts.append(examples)
        explanation = '\n\n'.join(explanation_parts)
        examples = '\n\n'.join(example_parts)
        section, year = section_for(n, code)
        title = sentence((row[code_col] or '')[match.end():])
        out.append({'code':code, 'stage':stage_for(n), 'section':section, 'year':year,
                    'axis':axis, 'object':obj, 'object_levels':obj_parts, 'competency':comp, 'title':title,
                    'explanation':explanation, 'examples':examples,
                    'explanation_parts':explanation_parts, 'example_parts':example_parts,
                    'pages':[n,n+1]})
    return out

def main():
    with pdfplumber.open(PDF) as pdf:
        records=[]
        for n in list(range(6,14,2))+list(range(16,64,2))+list(range(66,76,2)):
            records.extend(page_rows(pdf,n,{}))
        sections=[]
        for n, name, stage in [(5,'Premissas','Educação Infantil'),(15,'Competências do Ensino Fundamental','Ensino Fundamental'),(65,'Competências do Ensino Médio','Ensino Médio')]:
            page = pdf.pages[n-1]
            # Keep all document text; printing page number and running header are not curricular content.
            content=page.extract_text(x_tolerance=0.6, y_tolerance=3) or ''
            lines=content.splitlines()
            marker='PREMISSAS' if n == 5 else 'COMPETÊNCIAS'
            if marker not in lines: raise ValueError(f'Page {n} missing {marker}')
            lines=lines[lines.index(marker)+1:]
            if lines and re.fullmatch(r'\d+', lines[-1].strip()): lines.pop()
            content='\n'.join(lines).strip()
            sections.append({'title':name,'stage':stage,'pages':[n],'content':content})
        output={'source':'BNCCComputaoCompletodiagramado.pdf','records':records,'sections':sections}
        OUT.parent.mkdir(exist_ok=True)
        OUT.write_text(json.dumps(output,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
        print('records',len(records),'unique',len(set(r['code'] for r in records)))
        print('stages', {s:sum(r['stage']==s for r in records) for s in ['Educação Infantil','Ensino Fundamental','Ensino Médio']})
        for r in records:
            print(r['code'],r['pages'],r['axis'],r['object'][:55],r['title'][:60])

if __name__=='__main__': main()
