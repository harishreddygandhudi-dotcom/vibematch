import os
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable, KeepTogether
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch

def create_pitch_deck(filename="PITCH_DECK.pdf"):
    doc = SimpleDocTemplate(
        filename,
        pagesize=letter,
        rightMargin=0.6 * inch,
        leftMargin=0.6 * inch,
        topMargin=0.6 * inch,
        bottomMargin=0.6 * inch,
    )

    styles = getSampleStyleSheet()

    # Custom styles
    title_style = ParagraphStyle(
        'DeckTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=24,
        leading=28,
        textColor=colors.HexColor('#1E1B4B'),
        spaceAfter=4,
    )

    subtitle_style = ParagraphStyle(
        'DeckSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=12,
        leading=16,
        textColor=colors.HexColor('#7C3AED'),
        spaceAfter=15,
    )

    h1_style = ParagraphStyle(
        'SectionHeading',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=14,
        leading=18,
        textColor=colors.HexColor('#0F172A'),
        spaceBefore=12,
        spaceAfter=6,
    )

    body_style = ParagraphStyle(
        'Body',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9.5,
        leading=13.5,
        textColor=colors.HexColor('#334155'),
        spaceAfter=6,
    )

    bullet_style = ParagraphStyle(
        'Bullet',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        leading=13,
        textColor=colors.HexColor('#1E293B'),
        leftIndent=12,
        spaceAfter=4,
    )

    callout_style = ParagraphStyle(
        'Callout',
        parent=styles['Normal'],
        fontName='Helvetica-Oblique',
        fontSize=9,
        leading=13,
        textColor=colors.HexColor('#4C1D95'),
    )

    story = []

    # Title & Header
    story.append(Paragraph("VibeMatch (Riley Voice AI)", title_style))
    story.append(Paragraph("Round 2 Pitch Deck · Autonomous Gen-Z Career & College Counselor", subtitle_style))
    story.append(HRFlowable(width="100%", thickness=1.5, color=colors.HexColor('#7C3AED'), spaceAfter=12))

    # 1. Problem and Solution
    story.append(Paragraph("1. Problem & Solution", h1_style))
    p1 = (
        "<b>The Problem:</b> Over 250 million students globally struggle with career disorientation. "
        "Traditional career counseling is cost-prohibitive ($150–$300/hour), static, and outdated—funneling youth exclusively "
        "into saturated 9-to-5 corporate or engineering tracks while ignoring lucrative, modern digital niches "
        "(e.g., AI Prompt Engineering, Esports Operations, Web3/DeFi, and Creative Tech)."
    )
    story.append(Paragraph(p1, body_style))

    p2 = (
        "<b>The Solution (VibeMatch & Riley):</b> VibeMatch provides an instant, conversational Voice AI counselor named <b>Riley</b>. "
        "Through a real-time, 3-minute voice conversation, Riley analyzes a student's intrinsic energy, communication style, and passions. "
        "Upon call completion, students receive a personalized <i>Career Magazine</i> directly on WhatsApp, complete with high-upside "
        "modern career roadmaps, salary targets, and actionable next steps."
    )
    story.append(Paragraph(p2, body_style))

    story.append(Spacer(1, 8))

    # 2. Who It Is For & Market Size
    story.append(Paragraph("2. Who It Is For & Market Opportunity", h1_style))
    story.append(Paragraph("<b>Target Users:</b> High school students (grades 9–12), college students, and young jobseekers (ages 15–24) navigating education and career decisions.", body_style))
    
    market_data = [
        [Paragraph("<b>Market Tier</b>", bullet_style), Paragraph("<b>Market Size & Metrics</b>", bullet_style), Paragraph("<b>Target Segment</b>", bullet_style)],
        [Paragraph("<b>TAM</b> (Total Addressable)", bullet_style), Paragraph("$105 Billion+", bullet_style), Paragraph("Global EdTech, college admissions, and career advisory services (1.2B+ students).", bullet_style)],
        [Paragraph("<b>SAM</b> (Serviceable Addressable)", bullet_style), Paragraph("65 Million Students", bullet_style), Paragraph("Digital-native students in India & emerging markets with smartphone & internet access.", bullet_style)],
        [Paragraph("<b>SOM</b> (Serviceable Obtainable)", bullet_style), Paragraph("500,000 Users (18 Mo.)", bullet_style), Paragraph("Initial capture through university clubs, viral TikTok/Reels, and Discord communities.", bullet_style)],
    ]
    t_market = Table(market_data, colWidths=[1.8 * inch, 1.8 * inch, 3.4 * inch])
    t_market.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#F3E8FF')),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#E2E8F0')),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
    ]))
    story.append(t_market)

    story.append(Spacer(1, 8))

    # 3. Dependencies & Resilience Plan
    story.append(Paragraph("3. Technical Dependencies & Resilience Plan", h1_style))
    story.append(Paragraph("VibeMatch uses a state-of-the-art, resilient voice and intelligence stack:", body_style))
    story.append(Paragraph("• <b>Primary Voice AI Engine:</b> Google Gemini Multimodal Live API (Bidirectional Audio / Live WebSocket) & Google GenAI SDK for zero-lag conversational voice counseling.", bullet_style))
    story.append(Paragraph("• <b>Self-Hosted & Offline Fallback:</b> Ollama Qwen 2.5 + Faster-Whisper + Edge/Silero Neural TTS, guaranteeing 100% offline uptime and zero-cost operation.", bullet_style))
    story.append(Paragraph("• <b>Transport & Audio Streaming:</b> WebRTC & WebSocket low-latency audio streaming with instant barge-in human interruption.", bullet_style))
    story.append(Paragraph("• <b>Zero-Secret-Key Evaluation Mode:</b> Built-in client-side Web Speech API & offline dialogue engine so evaluators can test the app without needing API keys.", bullet_style))

    resilience_text = (
        "<b>Contingency & Cost Resilience Strategy:</b><br/>"
        "1. <i>Cost & Quota Protection:</i> When Google Gemini API quotas are exhausted or commercial rates scale, VibeMatch automatically diverts traffic to containerized open-weight local models (Ollama + Whisper + Silero) on dedicated GPU/CPU nodes with <b>$0.00 per-token costs</b>.<br/>"
        "2. <i>Fault Tolerance:</i> 3-tier cascade: Tier 1 (Gemini Multimodal Live) → Tier 2 (Local RALE TTS Server) → Tier 3 (Zero-Secret Browser Demo Mode). The app never displays a blank or broken screen."
    )
    story.append(Paragraph(resilience_text, body_style))

    story.append(Spacer(1, 8))

    # 4. Launch Plan & Go-To-Market
    story.append(Paragraph("4. Launch & Go-To-Market Plan", h1_style))
    story.append(Paragraph("• <b>Phase 1 · Campus Flywheel (Months 1–3):</b> Launch the '3-Minute Vibe Check' challenge across 50 college campus ambassador networks. Unlocking the Career Magazine incentivizes social viral sharing on Instagram & WhatsApp.", bullet_style))
    story.append(Paragraph("• <b>Phase 2 · Creator Partnerships (Months 4–6):</b> Collaborate with Gen-Z career influencers and tech creators on YouTube/Instagram to run live mock counseling sessions with Riley.", bullet_style))
    story.append(Paragraph("• <b>Phase 3 · University Authorization Monetization (Months 7–12):</b><br/>"
                           "&nbsp;&nbsp;&nbsp;&nbsp;- <b>100% Free for Students:</b> Students never pay a single rupee/dollar for counseling or roadmap generation.<br/>"
                           "&nbsp;&nbsp;&nbsp;&nbsp;- <b>B2B University Authorization Revenue:</b> VibeMatch interfaces directly with accredited university admissions offices. Partner colleges pay authorization and qualified enrollment placement fees ($300–$1,200 per enrolled student).", bullet_style))

    story.append(Spacer(1, 10))
    story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor('#CBD5E1'), spaceAfter=8))
    story.append(Paragraph("<i>Submitted for Round 2 Hackathon Evaluation · Prototype Available on GitHub & Vercel</i>", callout_style))

    doc.build(story)
    print(f"Successfully generated {filename}")

if __name__ == "__main__":
    create_pitch_deck()
