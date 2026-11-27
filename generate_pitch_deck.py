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
    story.append(Paragraph("VibeMatch uses a flexible, multi-tiered voice and intelligence stack:", body_style))
    story.append(Paragraph("• <b>Speech-to-Text (STT):</b> Faster-Whisper (self-hosted CPU/GPU) with Web Speech API client fallback.", bullet_style))
    story.append(Paragraph("• <b>LLM Intelligence:</b> Ollama Qwen 2.5 (0.5B/7B offline) & Groq Cloud Llama 3.3 for ultra-low-latency dialogue.", bullet_style))
    story.append(Paragraph("• <b>Text-to-Speech (TTS):</b> Silero TTS (local offline speech engine) & Browser SpeechSynthesis.", bullet_style))
    story.append(Paragraph("• <b>Transport:</b> LiveKit WebRTC server for bi-directional sub-second audio streaming.", bullet_style))

    resilience_text = (
        "<b>Contingency & Cost Resilience Strategy:</b><br/>"
        "1. <i>Cost Control:</i> The core architecture is containerized with self-hosted open-source models (Ollama + Faster-Whisper + Silero). "
        "If commercial APIs become costly, VibeMatch shifts 100% of compute to low-cost dedicated GPU/CPU nodes ($0.00 per-token cloud bill).<br/>"
        "2. <i>High Availability:</i> If cloud providers fail, the system falls back automatically: Primary (LiveKit WebRTC) → Secondary (Local Agent) → Tertiary (Browser Web Speech & Client Offline Mode). The app never shows a blank error screen."
    )
    story.append(Paragraph(resilience_text, body_style))

    story.append(Spacer(1, 8))

    # 4. Launch Plan & Go-To-Market
    story.append(Paragraph("4. Launch & Growth Plan", h1_style))
    story.append(Paragraph("• <b>Phase 1 · Campus Flywheel (Months 1–3):</b> Launch the 'Vibe Check Challenge' across 50 college campus ambassador networks. Unlocking the Career Magazine incentivizes social sharing.", bullet_style))
    story.append(Paragraph("• <b>Phase 2 · Creator Partnerships (Months 4–6):</b> Partner with Gen-Z career influencers and tech creators on YouTube/Instagram to run live mock counseling sessions with Riley.", bullet_style))
    story.append(Paragraph("• <b>Phase 3 · B2B Talent Monetization (Months 7–12):</b> VibeMatch remains 100% free for students. Revenue is generated via recruitment partnerships with high-growth tech companies paying to access curated, pre-matched talent.", bullet_style))

    story.append(Spacer(1, 10))
    story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor('#CBD5E1'), spaceAfter=8))
    story.append(Paragraph("<i>Submitted for Round 2 Hackathon Evaluation · Prototype Available on GitHub & Vercel</i>", callout_style))

    doc.build(story)
    print(f"Successfully generated {filename}")

if __name__ == "__main__":
    create_pitch_deck()
