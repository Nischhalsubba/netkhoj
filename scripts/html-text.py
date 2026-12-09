"""Convert bounded static HTML to review-only source text. No execution or network."""
import sys
from html.parser import HTMLParser
MAX = 1048576
SKIP = {'script','style','template','noscript','svg','iframe','object','embed','head'}
VOID = {'area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr'}
BLOCK = {'h1','h2','h3','h4','h5','h6','p','div','section','article','li','dt','dd','header','footer','main','aside','nav','button','br','hr'}
class Text(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack=[]; self.lines=[]; self.parts=[]; self.row=None; self.cell=None
    def flush(self):
        value=' '.join(''.join(self.parts).split())
        if value: self.lines.append(value)
        self.parts=[]
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        hidden=(bool(self.stack and self.stack[-1][1]) or tag in SKIP or 'hidden' in a or a.get('aria-hidden')=='true' or 'display:none' in (a.get('style') or '').replace(' ','').lower() or 'visibility:hidden' in (a.get('style') or '').replace(' ','').lower())
        if tag not in VOID:
            self.stack.append((tag,hidden))
            if len(self.stack)>128: raise ValueError('excess nesting')
        if hidden: return
        if tag=='tr':
            self.flush()
            if self.row is not None: raise ValueError('nested row')
            self.row=[]
        elif tag in ('td','th'):
            if self.row is None or self.cell is not None or any(a.get(k,'1')!='1' for k in ('rowspan','colspan')): raise ValueError('ambiguous table')
            self.cell=[]
        elif tag in BLOCK and self.cell is None: self.flush()
        elif tag in BLOCK: self.cell.append(' ')
    def handle_endtag(self, tag):
        idx=next((i for i in range(len(self.stack)-1,-1,-1) if self.stack[i][0]==tag),None)
        if idx is None: return
        hidden=self.stack[idx][1]; self.stack=self.stack[:idx]
        if hidden: return
        if tag in ('td','th') and self.cell is not None:
            self.row.append(' '.join(''.join(self.cell).split()));self.cell=None
        elif tag=='tr' and self.row is not None:
            if self.cell is not None: raise ValueError('unclosed cell')
            self.lines.append(' | '.join(self.row));self.row=None
        elif tag in BLOCK and self.cell is None: self.flush()
        elif tag in BLOCK: self.cell.append(' ')
    def handle_data(self,data):
        if self.stack and self.stack[-1][1]: return
        (self.cell if self.cell is not None else self.parts).append(data)
raw=sys.stdin.buffer.read(MAX+1)
if len(raw)>MAX: raise SystemExit(2)
try:
    parser=Text();parser.feed(raw.decode('utf-8','strict'));parser.close();parser.flush()
    if parser.row is not None or parser.cell is not None: raise ValueError('unclosed table')
    out='\n'.join(parser.lines).encode('utf-8')
    if len(out)>MAX: raise ValueError('too much text')
    sys.stdout.buffer.write(out)
except (ValueError,UnicodeError,RecursionError):
    raise SystemExit(2)
