import docx
from docx.shared import Pt, Inches

def generate():
    doc = docx.Document('Pacman_Report_Final.docx')
    
    # Identify TOC paragraph
    toc_idx = -1
    for i, p in enumerate(doc.paragraphs):
        if 'TABLE OF CONTENTS' in p.text:
            toc_idx = i
            break
            
    if toc_idx != -1:
        # Clear everything after TOC index
        for p in doc.paragraphs[toc_idx+1:]:
            p.clear()
            
    # Add new TOC
    toc_items = [
        "1. PACMAN GAME PLAYING AND ENVIRONMENT MODELLING",
        "2. SEARCH ALGORITHMS FOR PACMAN NAVIGATION",
        "3. CONSTRAINT SATISFACTION PROBLEMS IN PACMAN",
        "4. UTILITY FUNCTIONS AND DECISION MAKING",
        "5. PROBABILISTIC REASONING AND MARKOV MODELS",
        "6. SYSTEM INTEGRATION AND HYBRID AI ARCHITECTURE",
        "7. RESULTS AND PERFORMANCE EVALUATION",
        "8. CONCLUSION",
        "9. REFERENCES"
    ]
    for item in toc_items:
        p = doc.add_paragraph()
        run = p.add_run(item)
        run.font.name = 'Times New Roman'
        run.font.size = Pt(12)
        
    doc.add_page_break()

    # Load pacman content
    with open('pacman_content.txt', 'r', encoding='utf-8') as f:
        content = f.read()

    lines = content.split('\n')
    
    for line in lines:
        line = line.strip()
        if not line:
            doc.add_paragraph()
            continue
            
        if line == '[TABLE_1]':
            table = doc.add_table(rows=5, cols=5)
            # table.style = 'Table Grid'
            hdr = table.rows[0].cells
            hdr[0].text = 'Algorithm'
            hdr[1].text = 'Path Optimality'
            hdr[2].text = 'Execution Speed'
            hdr[3].text = 'Memory Usage'
            hdr[4].text = 'Suitability'
            
            data = [
                ('BFS', 'High', 'Moderate', 'High', 'Small Mazes'),
                ('DFS', 'Low', 'Fast', 'Low', 'Exploration Tasks'),
                ('UCS', 'Very High', 'Slow', 'Moderate', 'Cost Optimization'),
                ('A* Search', 'Very High', 'Fast', 'Moderate', 'Gameplay Navigation')
            ]
            for r_idx, row_data in enumerate(data):
                row_cells = table.rows[r_idx+1].cells
                for c_idx, val in enumerate(row_data):
                    row_cells[c_idx].text = val
            continue
            
        if line == '[TABLE_2]':
            table = doc.add_table(rows=5, cols=2)
            # table.style = 'Table Grid'
            hdr = table.rows[0].cells
            hdr[0].text = 'Metric'
            hdr[1].text = 'Improvement Achieved'
            
            data = [
                ('Travel Distance', 'Reduced'),
                ('Penalty Points', 'Reduced'),
                ('Food Collection Time', 'Reduced'),
                ('Score Accumulation', 'Increased')
            ]
            for r_idx, row_data in enumerate(data):
                row_cells = table.rows[r_idx+1].cells
                for c_idx, val in enumerate(row_data):
                    row_cells[c_idx].text = val
            continue

        p = doc.add_paragraph()
        run = p.add_run(line)
        run.font.name = 'Times New Roman'
        
        if line.startswith('MODULE ') or line.startswith('8. CONCLUSION') or line.startswith('9. REFERENCES'):
            run.bold = True
            run.font.size = Pt(16)
        elif line.startswith('PACMAN GAME PLAYING AND ENVIRONMENT MODELLING') or line.startswith('SEARCH ALGORITHMS') or line.startswith('CONSTRAINT SATISFACTION') or line.startswith('UTILITY FUNCTIONS') or line.startswith('PROBABILISTIC REASONING') or line.startswith('SYSTEM INTEGRATION') or line.startswith('RESULTS AND PERFORMANCE'):
            run.bold = True
            run.font.size = Pt(14)
        elif line[0].isdigit() and '.' in line and line.split('.')[0].isdigit() and len(line) < 60:
            run.bold = True
            run.font.size = Pt(12)
        else:
            run.font.size = Pt(12)

    doc.save('Pacman_Report_Final.docx')
    print('Done phase 2')

generate()
