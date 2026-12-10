"""Fill the legacy form fields of the L.i.A. Themenverteilungs-/Stundenplan.

usage: python3 -I fill.py original.docx values.json out.docx
values.json: {"header": {fieldIndex: text}, "checks": [fieldIndex, ...],
              "timetable": {"<row 1-12>": {"<cell 1-16>": text}},
              "topics": [[datum, tag, dauer, thema], ...]}
"""
import json, re, sys, zipfile
from xml.sax.saxutils import escape

src, values_path, out = sys.argv[1:4]
values = json.load(open(values_path, encoding='utf-8'))
z = zipfile.ZipFile(src)
xml = z.read('word/document.xml').decode('utf-8')

FIELD = re.compile(r'<w:instrText[^>]*>\s*(FORMTEXT|FORMCHECKBOX)\s*</w:instrText>')
T = re.compile(r'(<w:t(?: [^>]*)?>)(.*?)(</w:t>)', re.S)


def fill_result(segment, start, value):
    """Set the visible result of the FORMTEXT field whose instrText starts at `start` in `segment`."""
    sep = segment.index('w:fldCharType="separate"', start)
    end = segment.index('w:fldCharType="end"', sep)
    region = segment[sep:end]
    first = [True]

    def repl(m):
        if first[0]:
            first[0] = False
            return '<w:t xml:space="preserve">' + escape(value) + m.group(3)
        return m.group(1) + m.group(3)
    new_region = T.sub(repl, region)
    if first[0]:  # field result had no text run: insert one before the end marker
        print('WARN: field without text run', file=sys.stderr)
    return segment[:sep] + new_region + segment[end:]


def fields(segment):
    return [(m.start(), m.group(1)) for m in FIELD.finditer(segment)]


def set_run_format(segment, size, bold=None, paragraph_mark=False):
    """Set font size (half-points) and optionally bold on every run in `segment`, keeping schema order."""
    def repl(m):
        props = m.group(2)
        fonts = re.search(r'<w:rFonts [^>]*/>', props)
        noproof = '<w:noProof/>' if '<w:noProof/>' in props else ''
        if bold is None:
            b = ''.join(re.findall(r'<w:bCs?(?: [^>]*)?/>', props))
        else:
            b = ('<w:b/><w:bCs/>' if bold else '<w:b w:val="0"/><w:bCs w:val="0"/>')
        return m.group(1) + '<w:rPr>' + (fonts.group(0) if fonts else '') + b + noproof + \
            '<w:sz w:val="%d"/><w:szCs w:val="%d"/></w:rPr>' % (size, size)
    segment = re.sub(r'(<w:r(?: [^>]*)?>)<w:rPr>(.*?)</w:rPr>', repl, segment)
    if paragraph_mark:  # the paragraph mark's size also sets the line height
        def mark(m):
            ppr = re.sub(r'<w:rPr>.*?</w:rPr>|<w:jc [^>]*/>|<w:suppressAutoHyphens[^>]*/>', '', m.group(0))
            ppr = re.sub(r'<w:spacing [^>]*/>', '<w:spacing w:before="0" w:after="0"/>', ppr)  # room for two lines
            # left-aligned, no hyphenation; insert in schema order (suppressAutoHyphens before spacing/ind, jc after them)
            later = re.search(r'<w:(?:kinsoku|wordWrap|overflowPunct|topLinePunct|autoSpaceDE|autoSpaceDN|bidi|adjustRightInd|snapToGrid|spacing|ind|contextualSpacing|mirrorIndents|suppressOverlap|textDirection|textAlignment|textboxTightWrap|outlineLvl|divId|cnfStyle|sectPr|pPrChange)\b|</w:pPr>', ppr)
            ppr = ppr[:later.start()] + '<w:suppressAutoHyphens/>' + ppr[later.start():]
            after_jc = re.search(r'<w:(?:textDirection|textAlignment|textboxTightWrap|outlineLvl|divId|cnfStyle|sectPr|pPrChange)\b|</w:pPr>', ppr)
            ppr = ppr[:after_jc.start()] + '<w:jc w:val="left"/>' + ppr[after_jc.start():]
            return ppr.replace('</w:pPr>', '<w:rPr><w:sz w:val="%d"/><w:szCs w:val="%d"/></w:rPr></w:pPr>' % (size, size))
        segment = re.sub(r'<w:pPr>.*?</w:pPr>', mark, segment, count=1)
    return segment


# 1) header fields and checkboxes by global index (process from the back so offsets stay valid)
header = {int(k): v for k, v in values.get('header', {}).items()}
checks = set(values.get('checks', []))
small = {int(k): v for k, v in values.get('small', {}).items()}  # field index -> font size (half-points)
all_fields = fields(xml)
for idx in sorted(set(header) | checks, reverse=True):
    pos, kind = all_fields[idx]
    if kind == 'FORMTEXT' and idx in header:
        xml = fill_result(xml, pos, header[idx])
        if idx in small:  # e.g. Bemerkungen: rows have an exact height, so larger text gets clipped in Word
            ps = xml.rindex('<w:p ', 0, pos)
            pe = xml.index('</w:p>', pos)
            xml = xml[:ps] + set_run_format(xml[ps:pe], small[idx], bold=True, paragraph_mark=True) + xml[pe:]
    elif kind == 'FORMCHECKBOX' and idx in checks:
        begin = xml.rindex('<w:checkBox>', 0, pos)
        endcb = xml.index('</w:checkBox>', begin)
        box = xml[begin:endcb]
        if '<w:checked' not in box:
            xml = xml[:endcb] + '<w:checked/>' + xml[endcb:]


def table_with(text):
    i = xml.index(text)
    start = xml.rindex('<w:tbl>', 0, i)
    return start, xml.index('</w:tbl>', i) + len('</w:tbl>')


def rows(tbl):
    return [m for m in re.finditer(r'<w:tr[ >].*?</w:tr>', tbl, re.S)]


def cells(tr):
    return [m for m in re.finditer(r'<w:tc>.*?</w:tc>', tr, re.S)]


# 1b) Bemerkungen: the template has two separate value cells (rows "Ausbildungsfach" and
# "Berufsfeld"); merge them vertically so the text is one field spanning both rows.
if values.get('mergeBemerkungen'):
    s, e = table_with('Bemerkungen:')
    tbl = xml[s:e]
    rs = rows(tbl)
    ri = next(i for i, r in enumerate(rs) if 'Bemerkungen:' in r.group(0))
    first, second = rs[ri].group(0), rs[ri + 1].group(0)
    c1, c2 = cells(first)[-1], cells(second)[-1]
    tcpr1 = re.search(r'<w:tcPr>.*?</w:tcPr>', c1.group(0), re.S).group(0)
    new1 = re.sub(r'(<w:tcW [^>]*/>(?:<w:gridSpan [^>]*/>)?)', r'\1<w:vMerge w:val="restart"/>', tcpr1, count=1)
    new1 = re.sub(r'<w:bottom [^>]*/>', '<w:bottom w:val="nil"/>', new1, count=1)
    tc1 = c1.group(0).replace(tcpr1, new1, 1)
    tcpr2 = re.search(r'<w:tcPr>.*?</w:tcPr>', c2.group(0), re.S).group(0)
    tcpr2 = re.sub(r'(<w:tcW [^>]*/>(?:<w:gridSpan [^>]*/>)?)', r'\1<w:vMerge/>', tcpr2, count=1)
    tcpr2 = re.sub(r'<w:top [^>]*/>', '<w:top w:val="nil"/>', tcpr2, count=1)
    first = first[:c1.start()] + tc1 + first[c1.end():]
    second = second[:c2.start()] + '<w:tc>' + tcpr2 + '<w:p/></w:tc>' + second[c2.end():]
    r1, r2 = rs[ri], rs[ri + 1]
    tbl = tbl[:r1.start()] + first + tbl[r1.end():r2.start()] + second + tbl[r2.end():]
    xml = xml[:s] + tbl + xml[e:]


# 2) timetable: rows labelled 1..12, cells 1..16 (Beginn, then Klasse/Fach/Raum per day)
timetable = values.get('timetable', {})
if timetable:
    s, e = table_with('Donnerstag')
    tbl = xml[s:e]
    new_rows = []
    last = 0
    for r in rows(tbl):
        tr = r.group(0)
        cs = cells(tr)
        label = re.sub(r'<[^>]+>', '', cs[0].group(0)).strip() if cs else ''
        data = timetable.get(label)
        if data and label.isdigit():
            parts, pos = [], 0
            for ci, c in enumerate(cs):
                tc = c.group(0)
                if str(ci) in data:
                    text = data[str(ci)]
                    # columns are ~0.9 cm wide: regular weight, 8 pt (Klasse 7 pt), and let class
                    # names like "3BKGD1/1" break only before their trailing number ("3BKGD" / "1/1")
                    klasse = ci >= 2 and (ci - 2) % 3 == 0
                    if klasse:
                        text = re.sub(r'(?<=[A-Za-z])(?=\d[\d/]*$)', '​', text)
                    size = 14 if klasse else 16
                    tc = set_run_format(tc, size, bold=False)
                    f = fields(tc)
                    for fi in reversed(range(len(f))):
                        tc = fill_result(tc, f[fi][0], text if fi == 0 else '')
                parts.append(tr[pos:c.start()] + tc)
                pos = c.end()
            tr = ''.join(parts) + tr[pos:]
        new_rows.append(tbl[last:r.start()] + tr)
        last = r.end()
    tbl = ''.join(new_rows) + tbl[last:]
    xml = xml[:s] + tbl + xml[e:]

# 3) topics: duplicate the single data row of the Themenverteilungsplan
topics = values.get('topics', [])
if topics:
    s, e = table_with('Lehrbuch')
    tbl = xml[s:e]
    rs = rows(tbl)
    head_i = next(i for i, r in enumerate(rs) if 'Unterrichts-' in r.group(0) or 'Thema' in re.sub(r'<[^>]+>', '', r.group(0)))
    data_row = rs[head_i + 1]
    template = data_row.group(0)
    # The template's single data row is ~9 cm tall (it fills the page). Share that height
    # across all topic rows instead of repeating it, and drop duplicated Word paragraph ids.
    template = re.sub(r'<w:trHeight [^>]*/>', '<w:trHeight w:val="%d"/>' % max(567, 5203 // len(topics)), template)
    template = re.sub(r' w14:(?:paraId|textId)="[^"]*"', '', template)
    built = []
    for topic in topics:
        tr = template
        cs = cells(tr)
        parts, pos = [], 0
        for ci, c in enumerate(cs):
            tc = c.group(0)
            if ci < len(topic):
                text = topic[ci]
                if ci == 0:  # narrow date column: "* 13.01.2027" -> "*13.01.27" in 10 pt, fits on one line
                    text = re.sub(r'^\*\s*', '*', text)
                    text = re.sub(r'\b(\d{1,2}\.\d{1,2}\.)\d{2}(\d{2})\b', r'\1\2', text)
                    tc = set_run_format(tc, 20)
                f = fields(tc)
                if f:
                    tc = fill_result(tc, f[0][0], text)
            parts.append(tr[pos:c.start()] + tc)
            pos = c.end()
        built.append(''.join(parts) + tr[pos:])
    tbl = tbl[:data_row.start()] + ''.join(built) + tbl[data_row.end():]
    xml = xml[:s] + tbl + xml[e:]

with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as o:
    for item in z.infolist():
        data = xml.encode('utf-8') if item.filename == 'word/document.xml' else z.read(item.filename)
        o.writestr(item, data)
print('written', out)
