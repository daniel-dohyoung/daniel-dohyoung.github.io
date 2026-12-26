// English copy for the portfolio. The Korean pages remain the source for layout and facts.
const portfolioEnglish = (() => {
  const projects = {
    "erp-java-api": {
      title: "Migrating a legacy ERP to Java APIs",
      date: "Feb 2026 – present",
      team: "2 developers",
      role: "Domain APIs, response contracts, integration tests, and access control",
      lead: "Moving legacy ASP and ERP functions into Java APIs while separating domain logic, external integrations, and authorization rules.",
      context: [
        "Member, order, product, and coach profile functions needed domain-specific Java APIs.",
        "The frontend needed consistent request, response, validation, and error contracts.",
        "Profile access depends on the requester's role, organizational relationship, and target user; school-data collection also needs failure isolation and duplicate-run protection."
      ],
      work: [
        ["API migration", "Participated in moving member, order, product, and coach profile functions to domain-specific Java APIs."],
        ["Dependency boundaries", "Separated coach profile logic from external platform lookups and authorization checks through Port interfaces."],
        ["API contracts", "Standardized responses, validation, HTTP errors, and OpenAPI documentation; coordinated changes with the frontend."],
        ["Integration testing", "Split connection and response timeout settings by environment and wrote JUnit and Mockito tests."],
        ["School-data jobs", "Compared school, student, and teacher data with existing records and saved new or changed rows in batches. Isolated failures by school level and used a Redis-backed lock to prevent duplicate execution across servers."],
        ["Access and service security", "Implemented server-side profile authorization based on role, organization, and target user, plus HMAC signatures over method, path, timestamp, and user identity for service-to-service requests."]
      ],
      results: [
        "Separated business rules from external integration points and standardized API response and error formats.",
        "Implemented school-data collection, comparison, batch saving, and duplicate-run prevention.",
        "Applied server-side access decisions that consider both organizational relationships and the requested profile."
      ],
      stack: ["Java 25", "Spring Boot 4", "Spring Security", "JPA", "Redis", "HMAC", "OpenAPI", "JUnit", "Mockito", "ShedLock"]
    },
    "toss-payment": {
      title: "Toss payment integration and failure recovery",
      date: "Dec 2024 · 1 month",
      team: "2 developers, 1 planner",
      role: "Payment APIs, automatic cancellation requests, failure responses, and error logs",
      lead: "Integrated card and quick payments and improved recovery when an external approval succeeded but internal order storage failed.",
      context: [
        "The education platform needed additional card and quick-payment options.",
        "A successful payment gateway approval followed by a failed order save could leave payment and order states inconsistent.",
        "Missing external response fields and gateway failures needed to be distinguished from internal processing errors."
      ],
      work: [
        ["Payment APIs", "Integrated Toss card and quick payments and improved approval, failure, and cancellation response handling."],
        ["Automatic cancellation", "Completed the cancellation amount and request type used when internal order storage fails after approval."],
        ["Error diagnosis", "Separated gateway and internal errors in result codes and exception logs, and handled optional external response values."],
        ["Product flow", "Defined user messages and screens for success and failure with a planner; documented success, failure, and cancellation in flowcharts and API sequence diagrams."]
      ],
      results: [
        "Improved the cancellation path after an internal save failure and prevented follow-up errors caused by missing response fields.",
        "For the payment feature I worked on, gateway usage rose from 19% to 61% in an approximately one-month reporting period.",
        "Payment-related customer-service handling time decreased by about 30%."
      ],
      stack: ["Java", "Spring", "MyBatis"]
    },
    "web-chat-notifications": {
      title: "Web chat and browser notifications",
      date: "Jul 2024 · 1 month",
      team: "2 developers, 1 planner, 1 designer",
      role: "Web chat, cross-server messaging, browser notifications, and connection management",
      lead: "Extended mobile chat to the web and delivered messages and notifications across servers, browsers, and tabs.",
      context: [
        "A mobile-only chat experience limited consultation on the web.",
        "Repeated polling needed to be reduced while messages still reached users connected to different servers.",
        "Browser notifications needed to distinguish tabs and handle disconnects and reconnections."
      ],
      work: [
        ["Long Polling", "Held requests until a message arrived and cleaned up pending connections on timeout, completion, or reconnection."],
        ["Cross-server events", "Relayed chat events between server instances with Redis Pub/Sub."],
        ["Browser notifications", "Used SSE and separate browser and tab identifiers, heartbeats, and close callbacks to manage connections and target the most recently connected tab."],
        ["Frontend integration", "Moved the Vue screen from a JSP setup to Vue CLI, improved router navigation, and aligned client event identifiers and API documentation with the server."]
      ],
      results: [
        "Made the mobile-first chat available on the web.",
        "Reduced repeated message checks and delivered chat events across servers.",
        "Controlled which browser tab received notifications and cleaned up disconnected sessions."
      ],
      stack: ["Java", "Spring", "Long Polling", "Redis Pub/Sub", "SSE", "Vue.js"]
    },
    "member-authentication": {
      title: "Shared member and authentication APIs",
      date: "Sep 2023 and Dec 2024 · 1 month each",
      team: "2 developers",
      role: "Shared member and authentication APIs, token lifecycle, and cross-database integration",
      lead: "Connected membership and authentication functions across four services and improved login renewal and member-data integration.",
      context: [
        "Four services had different sign-up, login, password reset, social account, and identity-verification rules.",
        "Six-hour sessions caused frequent logins, while member records and consent or social-link states lived in MS SQL Server and MySQL.",
        "Existing ID login and new email or social login needed to coexist during a staged migration."
      ],
      work: [
        ["Shared APIs", "Built common entry points for sign-up, login, password reset, dormant accounts, profile changes, social accounts, and KMC identity verification."],
        ["Policy separation", "Routed login and renewal by service and member type, with explicit rules for account state, password failures, migration status, and social links."],
        ["Cross-database access", "Separated data sources and transaction managers for MS SQL Server and MySQL, then combined member, service, consent, and social-link data in the API."],
        ["Token lifecycle", "Issued and validated JWT access and refresh tokens; stored refresh tokens in Redis by service and member identity, and handled renewal, replacement, and revocation."],
        ["Migration and input protection", "Supported old ID and new email or social login during rollout. Applied RSA encryption to sensitive login input, separately from JWT signing."]
      ],
      results: [
        "Connected membership and authentication functions for four services through shared APIs.",
        "Extended login duration from 6 hours to at least 2 months.",
        "Recorded approximately 20% member migration during Dec 23, 2024 – Jan 13, 2025."
      ],
      note: "Token validation for ordinary API requests and authentication errors still belonged to each business service; this was not a company-wide SSO rollout.",
      stack: ["Java", "Spring Boot", "Spring Security", "OAuth2", "JWT", "Redis", "JPA", "MyBatis", "MS SQL Server", "MySQL", "RSA"]
    },
    "platform-operations": {
      title: "Platform APIs, back office, and batch operations",
      date: "Jan 2023 – Dec 2024",
      team: "4 developers, 1 planner, 1 designer",
      role: "Service APIs, operational reports, messaging, and personal-data jobs",
      lead: "Developed service and operations tools and fixed a Kafka path that caused duplicate bulk push notifications.",
      context: [
        "The education platform needed member, consultation, and coach APIs plus back-office reports on activity and chat responses.",
        "Scheduled pushes, failed-send retries, chat aggregates, and dormant-account data processing needed automation.",
        "Per-message database operations delayed Kafka polling, causing rebalancing, duplicate sends, and impact on chat."
      ],
      work: [
        ["Service and back office", "Built member, consultation, coach, marketing, terms, and notification APIs, plus period-based statistics and Excel exports."],
        ["Batch jobs", "Implemented chat-response aggregation, failure alerts, scheduled pushes, and five-minute retries for failed sends."],
        ["Kafka incident", "Reduced the immediate batch size, then separated regular pushes from bulk notifications by topic, consumer group, and listener."],
        ["Batch database work", "Grouped bulk notification reads and updates and split immediate, scheduled, individual, and group sending by responsibility."],
        ["Data and monitoring", "Updated dormant and withdrawn member processing, added a missing recurring-payment identifier to migration SQL, and forwarded Scouter errors and slow responses to Slack."]
      ],
      results: [
        "A test of approximately 5,000 push notifications finished in about 20 seconds after the changes.",
        "In that test, no Kafka reassignment or impact on other functions was observed.",
        "Operators gained chat status, batch-failure, and service-error visibility."
      ],
      stack: ["Java", "Spring", "MyBatis", "JPA", "MS SQL Server", "MySQL", "Redis", "Kafka", "Scouter", "Slack"]
    },
    graphrag: {
      title: "Investment Research Agent",
      date: "Aug 2026 – present · personal project",
      team: "Individual project",
      role: "Search, graph extraction, tools, safeguards, evaluation, and frontend",
      lead: "A research assistant that answers questions with company filings and market data while showing where each answer came from.",
      context: [
        "Researching one company often meant switching among annual reports, price data, and dividend filings.",
        "The same number can mean different things depending on its reporting date and share class, so answers need links back to source material."
      ],
      work: [
        ["Document search", "Split DART filings by section and news by article; used Ollama bge-m3 embeddings and company-specific Neo4j vector indexes."],
        ["Company relationships", "Extracted ownership and affiliate links from the latest annual reports, checked company names and closing values against the source tables, and stored them in Neo4j."],
        ["Agent and tools", "Used Tool Calling to select filing search, read-only graph queries, financial lookups, or calculation. Connected OpenDART and pykrx MCP tools for dividends and prices."],
        ["Time-aware answers", "Stopped latest-period graph queries for older-year questions and searched the historical filing instead. Displayed filing name, receipt number, section, and reporting date with the answer."],
        ["Safeguards and evaluation", "Checked instruction-changing inputs, tool-output instructions, and unsupported financial figures. Compared search, tool choice, and answers across a fixed set of 72 questions."]
      ],
      results: [
        "Indexed 1,491 ownership links and 3,435 affiliate links from the latest annual reports of 22 watchlist companies.",
        "Correct relationship answers improved from 5/8 to 8/8; all eight final questions used the graph tool.",
        "The overall evaluation scored 52/72. Previously covered questions fell from 48/64 to 44/64, revealing a regression in detailed historical filing search."
      ],
      note: "The demo shows recorded backend responses from Dec 2, 2026. Evaluation figures apply to that fixed question set and run conditions.",
      stack: ["Python", "FastAPI", "Neo4j", "Cypher", "Ollama bge-m3", "MCP", "Vue 3", "TypeScript", "SSE", "pytest"]
    }
  };

  const order = ["erp-java-api", "toss-payment", "web-chat-notifications", "member-authentication", "platform-operations"];
  const escape = (value) => String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  const list = (items, className = "case-context-list") => `<ul class="${className}">${items.map((item) => `<li>${escape(item)}</li>`).join("")}</ul>`;
  const tags = (items) => `<ul class="tags" aria-label="Technologies">${items.map((item) => `<li>${escape(item)}</li>`).join("")}</ul>`;
  const section = (id, title, body) => `<section class="project-section" id="${id}" aria-labelledby="${id}-title"><div class="section-heading"><h2 id="${id}-title">${title}</h2></div>${body}</section>`;
  const demoVideos = [
    ["request-flow", "Request flow", "From question to model, retrieval, safeguards, and answer."],
    ["agent-mcp", "MCP calls", "KRX market prices and DART dividend lookups in the working app."],
    ["tool-calling", "Tool Calling", "The agent selects retrieval and calculation tools for the question."],
    ["guardrails", "Guardrails", "Input checks, investment-advice refusal, and evidence checks."],
  ];
  const videosHtml = `<p class="note">These are original app recordings. Some text inside the recordings is in Korean; the descriptions below explain each sequence in English.</p><div class="media-grid">${demoVideos.map(([file, title, description]) => `<figure class="media-card"><video controls playsinline preload="metadata" aria-label="${escape(title)} demonstration"><source src="../../assets/media/${file}.mp4" type="video/mp4"><a href="../../assets/media/${file}.mp4">Download video</a></video><figcaption><strong>${escape(title)}</strong>${escape(description)}</figcaption></figure>`).join("")}</div>`;

  function renderDetail(key) {
    const project = projects[key];
    const shell = document.querySelector(".project-shell");
    if (!shell || !project) return;
    const isPersonal = key === "graphrag";
    const diagram = shell.querySelector(".case-diagram, .agent-archify-diagram")?.cloneNode(true);
    shell.innerHTML = `
      <nav class="project-toc" aria-label="Page sections" data-section-nav>
        <p>On this page</p><a href="#overview">Overview</a><a href="#context">Context</a>${isPersonal ? '<a href="#demo">Demo</a><a href="#videos">Videos</a>' : ''}<a href="#implementation">My work</a><a href="#results">Results</a><a href="#stack">Tech stack</a>
      </nav>
      <main class="project-main ${isPersonal ? "agent-case" : "work-case"}" id="main">
        <header class="project-hero" id="overview"><p class="eyebrow">${isPersonal ? "Personal project · Financial research" : "Professional project · Dongwha Educo"}</p><h1>${escape(project.title)}</h1><p class="lead">${escape(project.lead)}</p>
          <dl class="case-meta"><div><dt>Period</dt><dd>${escape(project.date)}</dd></div><div><dt>Team</dt><dd>${escape(project.team)}</dd></div><div><dt>My role</dt><dd>${escape(project.role)}</dd></div></dl>
        </header>
        ${section("context", "Context and challenge", list(project.context))}
        ${isPersonal ? section("demo", "Interactive demo", '<p class="note">English summaries of five backend responses captured on Dec 2, 2026. The tool choices and step timings come from those recorded runs.</p><div class="inline-demo"><div class="inline-demo-bar"><span>Agent conversation and tool calls</span><a class="text-link" href="../../demos/graphrag/?lang=en&v=20261226" target="_blank" rel="noopener">Open full screen</a></div><iframe src="../../demos/graphrag/?embed=1&lang=en&v=20261226" title="Investment Research Agent demo" loading="lazy" data-demo-frame></iframe></div>') : ""}
        ${isPersonal ? section("videos", "Recorded app videos", videosHtml) : ""}
        ${section("implementation", "My work and decisions", `<ul class="challenge-list">${project.work.map(([heading, body]) => `<li><h3>${escape(heading)}</h3><p>${escape(body)}</p></li>`).join("")}</ul>`)}
        ${section("results", "Results", list(project.results) + (project.note ? `<p class="note">${escape(project.note)}</p>` : ""))}
        ${section("stack", "Tech stack", tags(project.stack))}
        ${isPersonal ? `<div class="actions"><a class="button primary" href="../../demos/graphrag/">Open the demo</a><a class="button" href="https://github.com/Daniel0915/rag-company-report-py">View source</a></div>` : ""}
        <nav class="case-navigation" aria-label="Other projects"><a href="../../#projects"><span>Portfolio</span>All projects</a><a href="../../#side-projects"><span>Personal work</span>Investment Research Agent</a></nav>
        <footer class="site-footer"><span>Dohyoung Kim · Backend Engineer | AI Agent·RAG·MCP</span><a href="../../#projects">All projects</a></footer>
      </main>`;
    if (diagram) {
      diagram.querySelector("figcaption").textContent = "Architecture and request flow";
      const hint = diagram.querySelector(".diagram-scroll-hint");
      if (hint) hint.textContent = "Scroll horizontally to explore the diagram.";
      const fullLink = diagram.querySelector("a.text-link");
      if (fullLink) {
        fullLink.textContent = "Open full diagram";
        fullLink.href = fullLink.href.replace(/\.html(\?.*)?$/, ".en.html$1");
      }
      const frame = diagram.querySelector("iframe");
      if (frame) {
        frame.src = frame.src.replace(/\.html(\?.*)?$/, ".en.html$1");
        frame.setAttribute("title", "Architecture diagram");
      }
      shell.querySelector("#implementation").append(diagram);
    }
    document.title = `${project.title} · Dohyoung Kim`;
    document.querySelector('meta[name="description"]')?.setAttribute("content", project.lead);
    document.body.removeAttribute("data-tour");
    const viewerClose = document.querySelector("#image-viewer button");
    if (viewerClose) viewerClose.textContent = "Close";
  }

  function renderHome() {
    const main = document.querySelector("main#main");
    if (!main) return;
    const cards = order.map((key) => {
      const item = projects[key];
      return `<article><a class="project-card" href="projects/${key}/"><p class="case-period">${escape(item.date)} · Dongwha Educo</p><h3>${escape(item.title)}</h3>${list(item.work.slice(0, 3).map(([heading, body]) => `${heading}: ${body}`), "card-bullets")}${tags(item.stack.slice(0, 5))}</a></article>`;
    }).join("");
    main.innerHTML = `
      <header id="intro" class="hero"><div class="hero-intro"><p class="eyebrow">Education platform backend development · Dongwha Educo</p><h1>Dohyoung Kim</h1>
        <nav class="hero-contacts" aria-label="Contact and profiles"><a href="mailto:ufo9363@gmail.com">ufo9363@gmail.com</a><a href="https://www.linkedin.com/in/dohyoung-kim-5ab09214b/">LinkedIn</a><a href="https://github.com/Daniel0915">GitHub</a></nav>
        <p class="role">Backend engineer focused on problems found in production</p>
        <p class="lead">I build and operate ERP, payment, authentication, and batch systems with Java and Spring. I have improved recovery after payment and order state mismatches and fixed duplicate Kafka push sends. In a personal project, I built an investment research agent that answers with filing and market-data sources.</p>
        <div class="actions"><a class="button primary" href="#projects">Explore projects</a><a class="button" href="demos/graphrag/">Try the agent demo</a></div></div>
        <dl class="hero-metrics" aria-label="Selected results"><div><dt>Shared member and authentication APIs</dt><dd>4 services</dd></div><div><dt>Login duration</dt><dd>6 hours → at least 2 months</dd></div><div><dt>Member migration</dt><dd>about 20%<small class="metric-period">Dec 23, 2024 – Jan 13, 2025</small></dd></div><div><dt>Payment gateway usage for my feature</dt><dd>19% → 61%<small class="metric-period">about one month</small></dd></div><div><dt>QA experience before backend development</dt><dd>about 3 years 2 months</dd></div></dl>
      </header>
      <section id="about" class="home-section" aria-labelledby="about-title"><div class="section-heading"><h2 id="about-title">About</h2></div><div class="prose"><p>I moved into backend development after quality-assurance work on industrial monitoring and mobile healthcare services. I test failure states, duplicate execution across servers, and recovery paths alongside normal responses.</p><p>I am currently migrating legacy ASP and ERP workflows to Java APIs, defining integration contracts and access policies based on roles and organizational relationships. My personal research agent applies the same approach to source tracing, safeguards, and evaluation.</p></div></section>
      <section id="skills" class="home-section" aria-labelledby="skills-title"><div class="section-heading"><h2 id="skills-title">Skills</h2></div><dl class="skill-list"><div><dt>Backend</dt><dd>Java · Spring Boot · Spring Security · JPA · MyBatis</dd></div><div><dt>Data and messaging</dt><dd>MySQL · MS SQL Server · Neo4j · Redis · Kafka · SSE</dd></div><div><dt>API and testing</dt><dd>OpenAPI · JUnit · Mockito · Docker · GitLab CI/CD</dd></div><div><dt>Personal project</dt><dd>Python · FastAPI · MCP · Vue 3 · TypeScript</dd></div></dl></section>
      <section id="experience" class="home-section" aria-labelledby="experience-title"><div class="section-heading"><h2 id="experience-title">Experience</h2></div><ol class="english-experience"><li><strong>Dongwha Educo · Backend Developer</strong><span>Nov 2022 – present</span><p>Education platform APIs, back office, batch jobs, and legacy ERP migration. Improved payment recovery and Kafka bulk-notification processing.</p></li><li><strong>Goodoc · QA Engineer</strong><span>Dec 2021 – Apr 2022</span><p>Test cases for telehealth, hospital search, and commerce; member migration and identity-verification testing; Appium automation.</p></li><li><strong>Hanwha Energy Convergence · Quality Assurance</strong><span>Mar 2019 – Dec 2021</span><p>Verified data, control, and alarms across Siemens PLC, WinCC OA, servers, and Oracle DB for industrial monitoring systems.</p></li></ol></section>
      <section id="projects" class="home-section projects-section" aria-labelledby="projects-title"><div class="section-heading"><h2 id="projects-title">Projects</h2><p>Professional work, implementation, and outcomes</p></div><div class="project-cards">${cards}</div></section>
      <section id="side-projects" class="home-section projects-section" aria-labelledby="side-title"><div class="section-heading"><h2 id="side-title">Personal project</h2></div><article class="side-project-card"><a class="side-project-visual" href="projects/graphrag/" aria-label="Investment Research Agent details"><img src="assets/media/request-flow.png" width="1680" height="1050" loading="lazy" alt="Agent conversation and request-flow screen"></a><div class="side-project-copy"><p class="case-period">Individual project · Financial research</p><h3><a href="projects/graphrag/">Investment Research Agent</a></h3><p class="side-project-summary">Search filings, company relationships, prices, and dividends in one conversation, with references readers can check.</p><ul class="side-project-bullets"><li>Company-specific vector search and read-only graph queries in Neo4j.</li><li>OpenDART and pykrx MCP tools for financial data and market prices.</li><li>Filing name, receipt number, section, and date alongside answers.</li><li>Guardrails and a 72-question evaluation that also exposed a regression.</li></ul>${tags(projects.graphrag.stack.slice(0, 7))}<div class="actions"><a class="button primary" href="demos/graphrag/">Try the demo</a><a class="button" href="projects/graphrag/">Project details</a><a class="text-link" href="https://github.com/Daniel0915/rag-company-report-py">GitHub</a></div></div></article></section>
      <section id="credentials" class="home-section" aria-labelledby="credentials-title"><div class="section-heading"><h2 id="credentials-title">Background</h2></div><dl class="skill-list"><div><dt>Certifications</dt><dd>Securities Investment Solicitation Agent · Certified Software Test Specialist (CSTS)</dd></div><div><dt>Education</dt><dd>B.S. in Mechanical Systems, Yeungnam University</dd></div><div><dt>Military service</dt><dd>Completed mandatory service in the Republic of Korea Army</dd></div></dl></section>
      <footer class="site-footer"><span>Dohyoung Kim · Backend Engineer | AI Agent·RAG·MCP</span><a href="https://github.com/Daniel0915">GitHub</a></footer>`;
    document.title = "Dohyoung Kim · Backend Engineer | AI Agent·RAG·MCP";
    document.querySelector('meta[name="description"]')?.setAttribute("content", "Dohyoung Kim's backend engineering portfolio: ERP, payments, authentication, operations, and an investment research agent.");
    document.body.removeAttribute("data-tour");
  }

  function render() {
    document.documentElement.lang = "en";
    document.querySelector(".skip-link").textContent = "Skip to content";
    document.querySelector(".wordmark").innerHTML = "Dohyoung Kim <span>Backend Engineer | AI Agent·RAG·MCP</span>";
    const pathname = location.pathname.replace(/\/$/, "");
    const key = pathname.match(/\/projects\/([^/]+)$/)?.[1];
    const headerNav = document.querySelector(".header-nav");
    if (key) {
      headerNav.setAttribute("aria-label", "Navigation");
      headerNav.innerHTML = '<a href="../../#experience">Experience</a><a href="../../#projects">All projects</a>';
      renderDetail(key);
    } else {
      headerNav.setAttribute("aria-label", "Sections");
      headerNav.querySelector('a[href="#experience"]').textContent = "Experience";
      headerNav.querySelector('a[href="#side-projects"]').textContent = "Personal project";
      renderHome();
    }
  }

  return { render };
})();
