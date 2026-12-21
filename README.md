AI Workplace Productivity Assistant
A modern, responsive SaaS-style web application designed to help
professionals streamline everyday workplace tasks with AI.

The application brings five productivity tools into one clean dashboard:
email generation, meeting-note summarisation, task planning, research
assistance, and an interactive workplace chatbot.
Project goal: Deliver a lightweight, easy-to-use productivity
workspace with a minimalist grayscale interface and genuine,
context-aware AI responses.

Features
1. Smart Email Generator
- Generate professional emails from user instructions and context.
- Choose between Formal, Friendly, and Persuasive tones.
- Edit generated drafts before using them.
- Copy or regenerate email content.
2. Meeting Notes Summarizer
- Accept lengthy meeting notes or pasted transcripts.
- Produce concise, structured summaries.
- Identify key decisions and action items.
- Extract responsible people and deadlines when they are present in
  the source notes.
- Highlight missing or unclear ownership and deadline information
  rather than inventing it.
3. AI Task Planner
- Create daily or weekly work schedules.
- Prioritise tasks using urgency and importance.
- Organise work into practical time blocks.
- Consider user-provided deadlines, working hours, and task details.
4. AI Research Assistant
- Summarise user-provided topics or pasted articles.
- Identify key insights, opportunities, and potential risks.
- Provide practical recommendations.
- Distinguish information supported by supplied material from
  assumptions or points that need verification.
5. AI Workplace Chatbot
- Provide an interactive conversational interface for
  workplace-related questions.
- Respond using the context supplied by the user.
- Support follow-up questions and conversation history within the
  application session.
Design and User Experience
- Minimalist grayscale colour palette: white, black, charcoal, and
  light grey.
- Professional SaaS-inspired dashboard.
- Sidebar navigation for quick access to all tools.
- Responsive layouts for desktop, tablet, and mobile.
- Modern typography, subtle borders, and rounded cards.
- Reusable interface components and consistent layouts.
- Clear empty states, input validation, loading indicators, and error
  messages.
- Editable AI outputs with copy and regenerate actions.
AI and Privacy
All five productivity tools are intended to use genuine AI-generated
responses. Responses should be based on the user's instructions and
supplied content, rather than hardcoded templates or generic placeholder
text.

The application is designed to avoid a custom application backend,
database, authentication system, or separate server infrastructure. AI
generation still requires access to an AI model through a supported
integration or managed AI service.

Security requirements: - Never place private AI API keys or secret
credentials in client-side code. - Use a supported managed integration
that protects credentials. - If secure AI access is not configured,
explain that AI generation is unavailable instead of presenting
simulated output as genuine AI. - Avoid sending confidential business,
personal, or sensitive information to an AI service unless the
organisation has approved that service and its data-handling terms.
Getting Started
This project is intended to be built and iterated on using
Lovable.
1. Open the project in Lovable.
2. Build the dashboard and five productivity tools from the project
   requirements.
3. Configure a supported AI integration or managed AI service for
   genuine AI responses.
4. Test each tool with realistic sample inputs.
5. Check responsive layouts on desktop, tablet, and mobile.
6. Review error handling, privacy safeguards, and generated outputs
   before publishing.
Running the project locally
The exact local setup commands depend on the framework and package
manager generated for the project.

If the project is exported from Lovable to GitHub, follow the commands
and environment setup documented in the generated project's package
files and framework configuration. Do not add secret API keys to files
committed to Git.
Responsible AI Disclaimer
AI-generated content can be incomplete, inaccurate, biased, or out of
date.
- Review and verify generated emails before sending them.
- Confirm meeting decisions, action owners, and deadlines against the
  original notes.
- Check schedules against real availability and commitments.
- Verify research claims using reliable original sources.
- Do not rely on AI output as a substitute for professional judgement.
- Do not submit confidential or sensitive information unless the AI
  service has been approved for that use.
Project Scope
The project prioritises the five productivity tools and a polished,
lightweight user experience.

The following are intentionally outside the current scope: - Payment or
subscription features. - Custom backend infrastructure. - A separate
database. - User authentication and account management. - Unnecessary
third-party integrations.
Contributing
Contributions and suggestions are welcome.
1. Fork the repository.
2. Create a feature branch.
3. Make your changes and test them.
4. Submit a pull request with a clear description of the changes.
Please keep contributions consistent with the project's design, privacy,
and AI-safety requirements.
License
No license has been specified yet. Add a LICENSE file before treating
this project as open source or granting permissions for reuse.
```
