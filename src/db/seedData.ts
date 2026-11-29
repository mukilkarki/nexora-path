export interface SeedCareer {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  targetAudience: string;
  estimatedMonths: number;
  accentColor: string;
  imageKey: 'fullstack' | 'aiml' | 'embedded';
}

export interface SeedSkill {
  slug: string;
  name: string;
  description: string;
  category: string;
  relatedSkills: string[];
  prerequisites: string[];
  topics: string[];
  practicalAssignment: string;
}

export interface SeedCareerSkill {
  careerSlug: string;
  skillSlug: string;
  recommendedProficiency: 1 | 2 | 3;
  priority: 1 | 2 | 3 | 4 | 5;
  stageOrder: 1 | 2 | 3 | 4 | 5;
  careerRelevance: number;
  estimatedHours: number;
}

export const ENGINEERING_DEPARTMENTS = [
  'CSE',
  'IT',
  'ECE',
  'EEE',
  'AI & Data Science',
  'Mechanical & Mechatronics',
] as const;

export type EngineeringDepartment = (typeof ENGINEERING_DEPARTMENTS)[number];

export interface SeedResource {
  slug: string;
  skillSlug: string;
  title: string;
  provider: string;
  url: string;
  topic: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  resourceType: 'documentation' | 'tutorial' | 'course' | 'practice' | 'video';
  pricingTier?: 'free' | 'freemium' | 'paid';
  priceNote?: string;
  description: string;
  contentBody: string;
}

export interface SeedProject {
  slug: string;
  careerSlug: string;
  title: string;
  description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  skillsPracticed: string[];
  departments: EngineeringDepartment[];
  prerequisites: string[];
  expectedOutcome: string;
  developmentStages: string[];
  estimatedHours: number;
}

export const SEED_CAREERS: SeedCareer[] = [
  {
    slug: 'full-stack-developer',
    title: 'Full-stack Developer',
    tagline: 'Design, build, and deploy complete web applications from interface to database.',
    description:
      'Master modern web engineering across frontend interfaces, typed React/Next.js architectures, RESTful backends, relational SQL modeling, Git collaboration, and cloud deployment.',
    targetAudience: 'First-year college students targeting software & web engineering roles',
    estimatedMonths: 6,
    accentColor: '#3B82F6',
    imageKey: 'fullstack',
  },
  {
    slug: 'ai-ml-engineer',
    title: 'AI/ML Engineer',
    tagline: 'Transform data into intelligent models, evaluation pipelines, and production LLM systems.',
    description:
      'Build a rigorous foundation in Python, linear algebra, probability, data analysis with NumPy and Pandas, supervised machine learning, neural networks, LLM engineering, and model deployment.',
    targetAudience: 'First-year college students pursuing machine learning, data science, and AI systems',
    estimatedMonths: 7,
    accentColor: '#06B6D4',
    imageKey: 'aiml',
  },
  {
    slug: 'embedded-systems-engineer',
    title: 'Embedded Systems Engineer',
    tagline: 'Bridge firmware and physical electronics to build real-time hardware devices.',
    description:
      'Develop low-level C and Embedded C mastery alongside circuit fundamentals, digital logic, microcontroller peripherals, Arduino prototyping, sensor interfacing, communication buses, and hardware debugging.',
    targetAudience: 'First-year engineering students passionate about robotics, IoT, and firmware',
    estimatedMonths: 7,
    accentColor: '#818CF8',
    imageKey: 'embedded',
  },
];

export const SEED_SKILLS: SeedSkill[] = [
  // ================= FULL-STACK DEVELOPER =================
  {
    slug: 'programming-fundamentals',
    name: 'Programming Fundamentals',
    description:
      'Core computational thinking: variables, control flow, functions, recursion, basic data structures (arrays, maps), and algorithmic problem solving.',
    category: 'Core CS',
    relatedSkills: ['JavaScript', 'Python', 'C Programming'],
    prerequisites: [],
    topics: [
      'Variables, data types, and memory scope',
      'Conditionals, loops, and modular functions',
      'Arrays, hash maps, and basic time complexity',
      'Debugging logic errors step by step',
    ],
    practicalAssignment:
      'Build a CLI Student Grade & GPA Calculator supporting weighted credits, input validation, and summary reports.',
  },
  {
    slug: 'html',
    name: 'HTML',
    description:
      'Semantic document structure, accessible forms, landmark elements, media embedding, and SEO-friendly markup for web interfaces.',
    category: 'Frontend',
    relatedSkills: ['CSS', 'JavaScript'],
    prerequisites: [],
    topics: [
      'Semantic landmarks (header, nav, main, section, article)',
      'Accessible forms, labels, validation attributes',
      'Tables, media tags, and metadata',
      'ARIA roles and keyboard accessibility basics',
    ],
    practicalAssignment:
      'Author a fully semantic, keyboard-accessible personal academic portfolio page passing HTML5 validation.',
  },
  {
    slug: 'css',
    name: 'CSS',
    description:
      'Modern responsive styling with Flexbox, CSS Grid, custom properties, typography hierarchy, and mobile-first layout design.',
    category: 'Frontend',
    relatedSkills: ['HTML', 'React'],
    prerequisites: ['html'],
    topics: [
      'Box model, specificity, and cascade rules',
      'Flexbox and CSS Grid two-dimensional layouts',
      'Responsive breakpoints and fluid typography',
      'Custom properties, transitions, and contrast accessibility',
    ],
    practicalAssignment:
      'Style a responsive 3-column engineering course catalog that adapts seamlessly across desktop, tablet, and mobile.',
  },
  {
    slug: 'git-github',
    name: 'Git and GitHub',
    description:
      'Distributed version control workflows: commits, branching, merging, pull requests, resolving merge conflicts, and collaborative code review.',
    category: 'Engineering Workflow',
    relatedSkills: ['Deployment', 'Backend Development'],
    prerequisites: ['programming-fundamentals'],
    topics: [
      'Repository init, staging, atomic commits, and .gitignore',
      'Feature branches, rebasing, and merge conflict resolution',
      'GitHub Pull Requests, issues, and code review etiquette',
      'Semantic versioning and README documentation',
    ],
    practicalAssignment:
      'Create a GitHub repository with protected main branch, submit two feature pull requests, resolve a conflict, and tag v1.0.0.',
  },
  {
    slug: 'javascript',
    name: 'JavaScript',
    description:
      'ES6+ language mastery including closures, promises, async/await, DOM manipulation, fetch API, and event-driven programming.',
    category: 'Frontend',
    relatedSkills: ['TypeScript', 'React', 'Backend Development'],
    prerequisites: ['programming-fundamentals', 'html'],
    topics: [
      'Modern ES6+ syntax, destructuring, modules, and array methods',
      'Scope, closures, prototypes, and this binding',
      'Event loop, Promises, async/await, and Fetch API',
      'DOM events, state handling, and client-side error handling',
    ],
    practicalAssignment:
      'Build an interactive Campus Event Finder using Fetch API, live search filtering, and local form validation.',
  },
  {
    slug: 'typescript',
    name: 'TypeScript',
    description:
      'Static typing for scalable JavaScript applications: interfaces, union types, generics, narrowing, and type-safe API contracts.',
    category: 'Frontend',
    relatedSkills: ['JavaScript', 'React', 'Next.js'],
    prerequisites: ['javascript'],
    topics: [
      'Primitive types, interfaces, type aliases, and enums',
      'Union/intersection types and discriminated type narrowing',
      'Generics and utility types (Partial, Pick, Omit, Record)',
      'Strict compiler configuration and runtime schema validation with Zod',
    ],
    practicalAssignment:
      'Refactor a JavaScript task planner into strict TypeScript with typed API response contracts and Zod validation.',
  },
  {
    slug: 'react',
    name: 'React',
    description:
      'Component-driven UI engineering using hooks, state lifting, context, controlled forms, composition, and predictable rendering.',
    category: 'Frontend',
    relatedSkills: ['TypeScript', 'Next.js', 'CSS'],
    prerequisites: ['javascript', 'css'],
    topics: [
      'Functional components, JSX, props, and composition',
      'State and lifecycle hooks (useState, useEffect, useMemo, useRef)',
      'Context API, custom hooks, and form state management',
      'Loading, empty, and error UI state patterns',
    ],
    practicalAssignment:
      'Create a multi-view Study Flashcard Studio with deck creation, quiz mode, filterable tags, and keyboard shortcuts.',
  },
  {
    slug: 'sql',
    name: 'SQL',
    description:
      'Relational database design, normalization, joins, aggregations, indexing, constraints, and safe parameterized PostgreSQL querying.',
    category: 'Database',
    relatedSkills: ['Backend Development', 'REST APIs'],
    prerequisites: ['programming-fundamentals'],
    topics: [
      'Relational modeling, primary/foreign keys, and normalization',
      'SELECT, JOINs, GROUP BY, HAVING, and CTEs',
      'Transactions, ACID properties, and composite indexes',
      'Parameterized queries to prevent SQL injection',
    ],
    practicalAssignment:
      'Design a 5-table PostgreSQL schema for a University Library system and write analytical SQL reports for overdue books.',
  },
  {
    slug: 'backend-development',
    name: 'Backend Development',
    description:
      'Server-side application architecture, request lifecycle, middleware, authentication, environment security, and ORM database integration.',
    category: 'Backend',
    relatedSkills: ['REST APIs', 'SQL', 'TypeScript'],
    prerequisites: ['javascript', 'sql'],
    topics: [
      'HTTP lifecycle, routing, middleware, and error handlers',
      'Authentication tokens, session security, and RBAC',
      'Database connection pooling and Drizzle/ORM queries',
      'Structured logging, input validation, and rate limiting',
    ],
    practicalAssignment:
      'Implement an authenticated Node/TypeScript backend service with user profiles, role checks, and PostgreSQL persistence.',
  },
  {
    slug: 'rest-apis',
    name: 'REST APIs',
    description:
      'Resource-oriented API design, HTTP semantics, status codes, pagination, filtering, schema validation, and API integration testing.',
    category: 'Backend',
    relatedSkills: ['Backend Development', 'Next.js'],
    prerequisites: ['backend-development'],
    topics: [
      'REST resource naming, HTTP verbs, and accurate status codes',
      'Request validation with Zod and consistent error envelopes',
      'Pagination, sorting, filtering, and idempotency',
      'End-to-end API testing with Vitest and automated assertions',
    ],
    practicalAssignment:
      'Build and test a complete RESTful Course Enrollment API supporting CRUD, pagination, conflict handling, and OpenAPI docs.',
  },
  {
    slug: 'nextjs',
    name: 'Next.js',
    description:
      'Full-stack React framework covering App Router, Server vs Client Components, Route Handlers, data caching, and production optimization.',
    category: 'Full-Stack Framework',
    relatedSkills: ['React', 'TypeScript', 'REST APIs', 'Deployment'],
    prerequisites: ['react', 'typescript', 'rest-apis'],
    topics: [
      'App Router layouts, dynamic routes, and loading/error boundaries',
      'Server Components vs Client Components boundary design',
      'Route Handlers, server-side data fetching, and auth middleware',
      'SEO metadata, image optimization, and bundle performance',
    ],
    practicalAssignment:
      'Assemble a full-stack Student Project Showcase with protected dashboard routes, PostgreSQL CRUD, and dynamic project pages.',
  },
  {
    slug: 'deployment',
    name: 'Deployment',
    description:
      'Production release engineering: environment variables, CI/CD pipelines, build verification, cloud hosting, and monitoring basics.',
    category: 'DevOps',
    relatedSkills: ['Git and GitHub', 'Next.js', 'Backend Development'],
    prerequisites: ['git-github', 'nextjs'],
    topics: [
      'Environment variable separation (dev vs staging vs production)',
      'Automated build, lint, and test gates in GitHub Actions',
      'Deploying full-stack web apps and managed PostgreSQL databases',
      'Health checks, error tracking, and rollback procedures',
    ],
    practicalAssignment:
      'Configure a CI workflow running lint + tests on every pull request and deploy a production full-stack app with managed PostgreSQL.',
  },

  // ================= AI/ML ENGINEER =================
  {
    slug: 'python',
    name: 'Python',
    description:
      'Clean Python programming for scientific computing and AI: data structures, virtual environments, OOP, comprehensions, and modular scripts.',
    category: 'Programming',
    relatedSkills: ['NumPy', 'Pandas', 'Machine Learning Fundamentals'],
    prerequisites: [],
    topics: [
      'Python syntax, lists, dicts, sets, tuples, and comprehensions',
      'Functions, decorators, classes, and type hints',
      'Virtual environments (venv/uv), pip, and project packaging',
      'File I/O, JSON/CSV handling, and unit testing with pytest',
    ],
    practicalAssignment:
      'Write a modular Python CLI script that cleans raw messy CSV student survey files and outputs summary JSON metrics.',
  },
  {
    slug: 'math-fundamentals',
    name: 'Mathematics Fundamentals',
    description:
      'Linear algebra and multivariable calculus essentials for ML: vectors, matrices, eigenvalues, partial derivatives, and gradient descent.',
    category: 'Foundations',
    relatedSkills: ['Statistics', 'NumPy', 'Deep Learning Fundamentals'],
    prerequisites: [],
    topics: [
      'Vectors, dot products, cosine similarity, and norms',
      'Matrix multiplication, transposes, and linear transformations',
      'Derivatives, chain rule, and partial gradients',
      'Optimization intuition and gradient descent updates',
    ],
    practicalAssignment:
      'Implement vector cosine similarity and 2D gradient descent from scratch in Python without ML libraries.',
  },
  {
    slug: 'statistics',
    name: 'Statistics',
    description:
      'Probability theory, distributions, expectation, variance, Bayes theorem, hypothesis testing, and correlation vs causation.',
    category: 'Foundations',
    relatedSkills: ['Mathematics Fundamentals', 'Data Analysis', 'Model Evaluation'],
    prerequisites: ['math-fundamentals'],
    topics: [
      'Descriptive stats: mean, median, variance, quantiles, outliers',
      'Conditional probability, Bayes rule, and common distributions',
      'Confidence intervals, p-values, and A/B hypothesis testing',
      'Sampling bias, variance-bias tradeoff, and correlation traps',
    ],
    practicalAssignment:
      'Analyze an academic exam dataset to test whether study-group participation correlates significantly with score improvement.',
  },
  {
    slug: 'numpy',
    name: 'NumPy',
    description:
      'High-performance vectorized numerical computing with N-dimensional arrays, broadcasting, linear algebra ops, and memory-efficient slicing.',
    category: 'Data Science',
    relatedSkills: ['Python', 'Pandas', 'Mathematics Fundamentals'],
    prerequisites: ['python', 'math-fundamentals'],
    topics: [
      'ndarray creation, shapes, dtypes, and boolean masking',
      'Vectorization vs Python loops and broadcasting rules',
      'Linear algebra operations (matmul, norm, svd)',
      'Random sampling and reproducible seeding',
    ],
    practicalAssignment:
      'Build a vectorized image brightness/contrast filter and cosine-similarity search index using pure NumPy.',
  },
  {
    slug: 'pandas',
    name: 'Pandas',
    description:
      'Tabular data manipulation with DataFrames: ingestion, missing-value imputation, groupby aggregations, joins, and feature engineering.',
    category: 'Data Science',
    relatedSkills: ['NumPy', 'Data Analysis', 'Python'],
    prerequisites: ['python', 'numpy'],
    topics: [
      'Series and DataFrame indexing (loc/iloc) and filtering',
      'Handling missing values, duplicates, and type conversions',
      'GroupBy aggregations, pivot tables, and multi-table merges',
      'Time-series resampling and reproducible transformation pipelines',
    ],
    practicalAssignment:
      'Clean, merge, and aggregate three messy campus energy-usage CSV tables into a single ML-ready feature table.',
  },
  {
    slug: 'data-analysis',
    name: 'Data Analysis',
    description:
      'Exploratory Data Analysis (EDA), visual storytelling with Matplotlib/Seaborn, anomaly detection, and framing predictive questions.',
    category: 'Data Science',
    relatedSkills: ['Pandas', 'Statistics', 'Machine Learning Fundamentals'],
    prerequisites: ['pandas', 'statistics'],
    topics: [
      'Structured EDA checklists and distribution diagnostics',
      'Visualizing correlations, scatter plots, and class imbalance',
      'Feature leakage detection and outlier investigation',
      'Communicating analytical findings to non-technical stakeholders',
    ],
    practicalAssignment:
      'Publish a reproducible Jupyter Notebook EDA report investigating housing price drivers with clear visual evidence.',
  },
  {
    slug: 'ml-fundamentals',
    name: 'Machine Learning Fundamentals',
    description:
      'Core supervised and unsupervised algorithms: linear/logistic regression, decision trees, random forests, clustering, and scikit-learn pipelines.',
    category: 'Machine Learning',
    relatedSkills: ['Model Evaluation', 'Deep Learning Fundamentals', 'Data Analysis'],
    prerequisites: ['data-analysis', 'numpy', 'statistics'],
    topics: [
      'Train/validation/test splits and scikit-learn Pipeline design',
      'Regression and classification models (Linear, Logistic, Trees, Ensembles)',
      'Regularization (L1/L2), overfitting, and feature scaling',
      'Unsupervised clustering (k-Means) and dimensionality reduction (PCA)',
    ],
    practicalAssignment:
      'Train and compare three scikit-learn classification pipelines to predict student course-completion risk without data leakage.',
  },
  {
    slug: 'model-evaluation',
    name: 'Model Evaluation',
    description:
      'Rigorous model validation using cross-validation, precision/recall/F1, ROC-AUC, confusion matrices, error slicing, and calibration.',
    category: 'Machine Learning',
    relatedSkills: ['Machine Learning Fundamentals', 'Statistics'],
    prerequisites: ['ml-fundamentals'],
    topics: [
      'Stratified k-fold cross-validation and hyperparameter tuning',
      'Precision, recall, F1-score, PR-AUC, and ROC-AUC tradeoffs',
      'Regression metrics (MAE, RMSE, R-squared) and residual analysis',
      'Error analysis, fairness slicing, and baseline benchmarking',
    ],
    practicalAssignment:
      'Audit an imbalanced fraud/anomaly classifier by constructing confusion matrices, tuning decision thresholds, and documenting failure slices.',
  },
  {
    slug: 'deep-learning-fundamentals',
    name: 'Deep Learning Fundamentals',
    description:
      'Neural network architectures, backpropagation, activation functions, PyTorch tensors, CNNs/Transformers intuition, and training diagnostics.',
    category: 'Deep Learning',
    relatedSkills: ['LLM Concepts', 'Machine Learning Fundamentals'],
    prerequisites: ['ml-fundamentals', 'math-fundamentals'],
    topics: [
      'Perceptrons, MLPs, activation functions, and loss functions',
      'Backpropagation, autograd, Adam optimizer, and learning-rate schedules',
      'PyTorch Dataset, DataLoader, training loops, and dropout/batchnorm',
      'Transfer learning and attention mechanism intuition',
    ],
    practicalAssignment:
      'Build and train a PyTorch image or text classifier with validation loss curves, early stopping, and checkpoint saving.',
  },
  {
    slug: 'llm-concepts',
    name: 'LLM Concepts',
    description:
      'Transformer foundations, tokenization, embeddings, Retrieval-Augmented Generation (RAG), structured JSON outputs, and hallucination mitigation.',
    category: 'Applied AI',
    relatedSkills: ['Deep Learning Fundamentals', 'Model Deployment'],
    prerequisites: ['deep-learning-fundamentals', 'model-evaluation'],
    topics: [
      'Tokenization, context windows, and transformer attention basics',
      'Vector embeddings, chunking strategies, and pgvector similarity search',
      'Structured JSON generation, schema validation, and grounding',
      'Prompt evaluation, citation verification, and fallback engineering',
    ],
    practicalAssignment:
      'Build a grounded campus-handbook Q&A system using document chunking, embeddings, top-k retrieval, and cited JSON answers.',
  },
  {
    slug: 'model-deployment',
    name: 'Model Deployment',
    description:
      'Serving ML models and AI pipelines reliably behind APIs with input validation, latency budgets, versioning, and monitoring.',
    category: 'MLOps',
    relatedSkills: ['LLM Concepts', 'Model Evaluation', 'Python'],
    prerequisites: ['model-evaluation', 'llm-concepts'],
    topics: [
      'Wrapping trained models in FastAPI / HTTP inference endpoints',
      'Model serialization, input schema validation, and containerization',
      'Latency, throughput, rate limiting, and fallback strategies',
      'Data drift monitoring and reproducible experiment tracking',
    ],
    practicalAssignment:
      'Package a trained model into a containerized REST inference service with automated request validation and health checks.',
  },

  // ================= EMBEDDED SYSTEMS ENGINEER =================
  {
    slug: 'c-programming',
    name: 'C Programming',
    description:
      'Procedural systems programming in C: pointers, memory layout, structs, bitwise operators, compilation toolchains, and deterministic execution.',
    category: 'Firmware Programming',
    relatedSkills: ['Embedded C', 'Microcontrollers'],
    prerequisites: [],
    topics: [
      'Data types, fixed-width integers (uint8_t, uint32_t), and arrays',
      'Pointers, stack vs heap memory, and pointer arithmetic',
      'Structs, unions, enums, and modular header/source separation',
      'Bitwise masking, shifting, and GCC compiler warnings',
    ],
    practicalAssignment:
      'Implement a fixed-capacity Ring Buffer library in standard C with unit tests and zero dynamic heap allocation.',
  },
  {
    slug: 'basic-electrical-concepts',
    name: 'Basic Electrical Concepts',
    description:
      'Voltage, current, resistance, Ohms law, Kirchhoff laws, power ratings, pull-up/pull-down resistors, and safe breadboard prototyping.',
    category: 'Electronics',
    relatedSkills: ['Digital Electronics', 'Sensors and Actuators'],
    prerequisites: [],
    topics: [
      'Ohms law, series/parallel networks, and voltage dividers',
      'Kirchhoff current/voltage laws and power dissipation limits',
      'Capacitors, diodes, LED current-limiting resistors, and decoupling',
      'Reading schematics and measuring circuits safely with a multimeter',
    ],
    practicalAssignment:
      'Design and calculate component values for a safe 5V-to-3.3V sensor divider and current-limited LED indicator circuit.',
  },
  {
    slug: 'digital-electronics',
    name: 'Digital Electronics',
    description:
      'Binary/hex number systems, logic gates, Boolean algebra, combinational/sequential circuits, flip-flops, clocks, and logic levels.',
    category: 'Electronics',
    relatedSkills: ['Basic Electrical Concepts', 'Microcontrollers'],
    prerequisites: ['basic-electrical-concepts'],
    topics: [
      'Binary, hexadecimal, two-complement, and logic voltage thresholds',
      'Logic gates, truth tables, and Boolean simplification',
      'Multiplexers, latches, flip-flops, counters, and state machines',
      'Clock signals, debounce logic, and timing diagrams',
    ],
    practicalAssignment:
      'Design a 4-state digital traffic-light finite state machine with truth table and timing diagram.',
  },
  {
    slug: 'microcontrollers',
    name: 'Microcontrollers',
    description:
      'MCU architecture fundamentals: CPU core, Flash/SRAM memory map, GPIO, timers, PWM, ADC, and interrupt vectors.',
    category: 'Hardware Architecture',
    relatedSkills: ['Embedded C', 'Arduino Fundamentals', 'Interfacing'],
    prerequisites: ['c-programming', 'digital-electronics'],
    topics: [
      'MCU vs microprocessor architecture and memory maps (Flash, SRAM, MMIO)',
      'GPIO configuration, pull-ups, and sinking/sourcing current',
      'Hardware timers, PWM generation, and ADC resolution',
      'Interrupt service routines (ISRs) and datasheet navigation',
    ],
    practicalAssignment:
      'Read an MCU datasheet to map GPIO, timer, and ADC registers and document a pinout plan for a 3-sensor controller.',
  },
  {
    slug: 'arduino-fundamentals',
    name: 'Arduino Fundamentals',
    description:
      'Rapid hardware prototyping using Arduino boards: digital/analog I/O, non-blocking millis() timing, serial telemetry, and shield integration.',
    category: 'Prototyping',
    relatedSkills: ['Microcontrollers', 'Sensors and Actuators'],
    prerequisites: ['basic-electrical-concepts', 'c-programming'],
    topics: [
      'Digital/analog read & write and PWM output control',
      'Non-blocking state machines using millis() instead of delay()',
      'Serial Monitor telemetry and command parsing',
      'Library evaluation and power budget planning',
    ],
    practicalAssignment:
      'Build a non-blocking multi-mode Desk Lamp Controller with pushbutton debouncing and smooth PWM brightness control.',
  },
  {
    slug: 'sensors-actuators',
    name: 'Sensors and Actuators',
    description:
      'Acquiring physical signals (temperature, ultrasonic, IMU, light) and driving physical outputs (motors, servos, relays) safely.',
    category: 'Hardware Interfacing',
    relatedSkills: ['Arduino Fundamentals', 'Interfacing', 'Basic Electrical Concepts'],
    prerequisites: ['basic-electrical-concepts', 'arduino-fundamentals'],
    topics: [
      'Analog vs digital sensors, calibration, and moving-average filtering',
      'Driving DC motors with H-bridges, MOSFETs, and flyback diodes',
      'Servo PWM control and relay electrical isolation',
      'Power supply separation for logic vs high-current actuators',
    ],
    practicalAssignment:
      'Interface a temperature sensor and fan actuator with hysteresis threshold control and moving-average noise filtering.',
  },
  {
    slug: 'embedded-c',
    name: 'Embedded C',
    description:
      'Bare-metal firmware engineering: volatile qualifiers, register bit manipulation, memory-mapped I/O, ISRs, and deterministic state machines.',
    category: 'Firmware Programming',
    relatedSkills: ['C Programming', 'Microcontrollers', 'Communication Protocols'],
    prerequisites: ['c-programming', 'microcontrollers'],
    topics: [
      'volatile, const, static, and register bitfield manipulation',
      'Direct peripheral register control without heavy abstractions',
      'Interrupt safety, race conditions, and circular DMA/ISR buffers',
      'Watchdog timers, low-power sleep modes, and MISRA-inspired hygiene',
    ],
    practicalAssignment:
      'Write a bare-metal timer-driven LED blinker and UART ring-buffer driver using direct register bitmasks and volatile flags.',
  },
  {
    slug: 'communication-protocols',
    name: 'Communication Protocols',
    description:
      'Serial hardware buses for chip-to-chip and board-to-host communication: UART, I2C, SPI, framing, addressing, and error handling.',
    category: 'Hardware Interfacing',
    relatedSkills: ['Embedded C', 'Interfacing', 'Debugging'],
    prerequisites: ['microcontrollers', 'embedded-c'],
    topics: [
      'UART baud rates, framing, parity, and flow control',
      'I2C pull-up sizing, 7-bit addressing, ACK/NACK, and bus recovery',
      'SPI clock polarity/phase (CPOL/CPHA) and chip-select multiplexing',
      'Packet checksums (CRC) and timeout recovery in firmware',
    ],
    practicalAssignment:
      'Implement an I2C environmental sensor driver and stream checksummed telemetry frames over UART to a host logger.',
  },
  {
    slug: 'interfacing',
    name: 'Interfacing',
    description:
      'Integrating displays, sensors, wireless modules, and external memory with clean hardware abstraction layers (HAL) and level shifting.',
    category: 'Hardware Interfacing',
    relatedSkills: ['Communication Protocols', 'Sensors and Actuators'],
    prerequisites: ['sensors-actuators', 'communication-protocols'],
    topics: [
      '3.3V / 5V logic level shifting and signal integrity basics',
      'OLED/LCD display drivers and keypad matrix scanning',
      'Clean Hardware Abstraction Layer (HAL) driver architecture',
      'Handling hot-plug faults, bus contention, and ESD protection',
    ],
    practicalAssignment:
      'Combine an I2C OLED display, rotary encoder, and sensor module behind a clean modular HAL driver interface.',
  },
  {
    slug: 'embedded-debugging',
    name: 'Debugging',
    description:
      'Systematic firmware & hardware fault isolation using multimeters, logic analyzers, oscilloscopes, SWD/JTAG debuggers, and serial logs.',
    category: 'Verification & Testing',
    relatedSkills: ['Embedded C', 'Communication Protocols'],
    prerequisites: ['embedded-c', 'communication-protocols'],
    topics: [
      'Hardware bring-up checklist: continuity, rails, and current draw',
      'Decoding I2C/SPI/UART captures on a logic analyzer',
      'GDB / SWD breakpoints, watchpoints, and stack-overflow detection',
      'Structured fault logging and reproducible bug isolation',
    ],
    practicalAssignment:
      'Diagnose and document root causes for three injected firmware/bus faults (baud mismatch, missing pull-up, stack overflow).',
  },
  {
    slug: 'embedded-project-development',
    name: 'Embedded Project Development',
    description:
      'End-to-end embedded product delivery: requirements, block diagrams, BOM, firmware architecture, enclosure/power integration, and verification.',
    category: 'Systems Engineering',
    relatedSkills: ['Interfacing', 'Debugging', 'Embedded C'],
    prerequisites: ['interfacing', 'embedded-debugging'],
    topics: [
      'System block diagrams, pin budgets, and power/thermal calculations',
      'Modular firmware layering (BSP, HAL, Application State Machine)',
      'Automated hardware-in-the-loop test checklists',
      'Clear technical documentation, schematics, and Git release tags',
    ],
    practicalAssignment:
      'Deliver a documented Smart Environmental Monitor node complete with block diagram, BOM, state-machine firmware, and test report.',
  },
];

export const SEED_CAREER_SKILLS: SeedCareerSkill[] = [
  // Full-stack Developer
  { careerSlug: 'full-stack-developer', skillSlug: 'programming-fundamentals', recommendedProficiency: 3, priority: 5, stageOrder: 1, careerRelevance: 98, estimatedHours: 24 },
  { careerSlug: 'full-stack-developer', skillSlug: 'html', recommendedProficiency: 3, priority: 4, stageOrder: 1, careerRelevance: 90, estimatedHours: 10 },
  { careerSlug: 'full-stack-developer', skillSlug: 'css', recommendedProficiency: 2, priority: 4, stageOrder: 1, careerRelevance: 88, estimatedHours: 16 },
  { careerSlug: 'full-stack-developer', skillSlug: 'git-github', recommendedProficiency: 2, priority: 5, stageOrder: 1, careerRelevance: 95, estimatedHours: 10 },
  { careerSlug: 'full-stack-developer', skillSlug: 'javascript', recommendedProficiency: 3, priority: 5, stageOrder: 2, careerRelevance: 100, estimatedHours: 32 },
  { careerSlug: 'full-stack-developer', skillSlug: 'sql', recommendedProficiency: 2, priority: 4, stageOrder: 2, careerRelevance: 92, estimatedHours: 20 },
  { careerSlug: 'full-stack-developer', skillSlug: 'typescript', recommendedProficiency: 3, priority: 5, stageOrder: 2, careerRelevance: 94, estimatedHours: 20 },
  { careerSlug: 'full-stack-developer', skillSlug: 'react', recommendedProficiency: 3, priority: 5, stageOrder: 3, careerRelevance: 96, estimatedHours: 28 },
  { careerSlug: 'full-stack-developer', skillSlug: 'backend-development', recommendedProficiency: 2, priority: 4, stageOrder: 3, careerRelevance: 93, estimatedHours: 24 },
  { careerSlug: 'full-stack-developer', skillSlug: 'rest-apis', recommendedProficiency: 3, priority: 4, stageOrder: 3, careerRelevance: 92, estimatedHours: 18 },
  { careerSlug: 'full-stack-developer', skillSlug: 'nextjs', recommendedProficiency: 2, priority: 4, stageOrder: 4, careerRelevance: 90, estimatedHours: 24 },
  { careerSlug: 'full-stack-developer', skillSlug: 'deployment', recommendedProficiency: 2, priority: 3, stageOrder: 5, careerRelevance: 86, estimatedHours: 14 },

  // AI/ML Engineer
  { careerSlug: 'ai-ml-engineer', skillSlug: 'python', recommendedProficiency: 3, priority: 5, stageOrder: 1, careerRelevance: 100, estimatedHours: 28 },
  { careerSlug: 'ai-ml-engineer', skillSlug: 'math-fundamentals', recommendedProficiency: 2, priority: 5, stageOrder: 1, careerRelevance: 94, estimatedHours: 26 },
  { careerSlug: 'ai-ml-engineer', skillSlug: 'statistics', recommendedProficiency: 2, priority: 5, stageOrder: 1, careerRelevance: 95, estimatedHours: 22 },
  { careerSlug: 'ai-ml-engineer', skillSlug: 'numpy', recommendedProficiency: 3, priority: 4, stageOrder: 2, careerRelevance: 92, estimatedHours: 16 },
  { careerSlug: 'ai-ml-engineer', skillSlug: 'pandas', recommendedProficiency: 3, priority: 4, stageOrder: 2, careerRelevance: 93, estimatedHours: 18 },
  { careerSlug: 'ai-ml-engineer', skillSlug: 'data-analysis', recommendedProficiency: 2, priority: 4, stageOrder: 2, careerRelevance: 90, estimatedHours: 18 },
  { careerSlug: 'ai-ml-engineer', skillSlug: 'ml-fundamentals', recommendedProficiency: 3, priority: 5, stageOrder: 3, careerRelevance: 98, estimatedHours: 30 },
  { careerSlug: 'ai-ml-engineer', skillSlug: 'model-evaluation', recommendedProficiency: 3, priority: 5, stageOrder: 3, careerRelevance: 96, estimatedHours: 18 },
  { careerSlug: 'ai-ml-engineer', skillSlug: 'deep-learning-fundamentals', recommendedProficiency: 2, priority: 4, stageOrder: 4, careerRelevance: 92, estimatedHours: 28 },
  { careerSlug: 'ai-ml-engineer', skillSlug: 'llm-concepts', recommendedProficiency: 2, priority: 4, stageOrder: 4, careerRelevance: 91, estimatedHours: 22 },
  { careerSlug: 'ai-ml-engineer', skillSlug: 'model-deployment', recommendedProficiency: 2, priority: 3, stageOrder: 5, careerRelevance: 88, estimatedHours: 18 },

  // Embedded Systems Engineer
  { careerSlug: 'embedded-systems-engineer', skillSlug: 'c-programming', recommendedProficiency: 3, priority: 5, stageOrder: 1, careerRelevance: 100, estimatedHours: 30 },
  { careerSlug: 'embedded-systems-engineer', skillSlug: 'basic-electrical-concepts', recommendedProficiency: 2, priority: 5, stageOrder: 1, careerRelevance: 95, estimatedHours: 20 },
  { careerSlug: 'embedded-systems-engineer', skillSlug: 'digital-electronics', recommendedProficiency: 2, priority: 5, stageOrder: 1, careerRelevance: 94, estimatedHours: 22 },
  { careerSlug: 'embedded-systems-engineer', skillSlug: 'arduino-fundamentals', recommendedProficiency: 2, priority: 4, stageOrder: 2, careerRelevance: 86, estimatedHours: 16 },
  { careerSlug: 'embedded-systems-engineer', skillSlug: 'microcontrollers', recommendedProficiency: 3, priority: 5, stageOrder: 2, careerRelevance: 98, estimatedHours: 28 },
  { careerSlug: 'embedded-systems-engineer', skillSlug: 'sensors-actuators', recommendedProficiency: 2, priority: 4, stageOrder: 2, careerRelevance: 90, estimatedHours: 18 },
  { careerSlug: 'embedded-systems-engineer', skillSlug: 'embedded-c', recommendedProficiency: 3, priority: 5, stageOrder: 3, careerRelevance: 98, estimatedHours: 28 },
  { careerSlug: 'embedded-systems-engineer', skillSlug: 'communication-protocols', recommendedProficiency: 3, priority: 5, stageOrder: 3, careerRelevance: 96, estimatedHours: 24 },
  { careerSlug: 'embedded-systems-engineer', skillSlug: 'interfacing', recommendedProficiency: 2, priority: 4, stageOrder: 4, careerRelevance: 92, estimatedHours: 20 },
  { careerSlug: 'embedded-systems-engineer', skillSlug: 'embedded-debugging', recommendedProficiency: 2, priority: 4, stageOrder: 4, careerRelevance: 93, estimatedHours: 18 },
  { careerSlug: 'embedded-systems-engineer', skillSlug: 'embedded-project-development', recommendedProficiency: 2, priority: 4, stageOrder: 5, careerRelevance: 92, estimatedHours: 24 },
];

export const SEED_RESOURCES: SeedResource[] = [
  // Full-stack verified curated resources
  {
    slug: 'cs50-programming-fundamentals',
    skillSlug: 'programming-fundamentals',
    title: 'CS50x: Introduction to Computer Science',
    provider: 'Harvard University (edX / CS50)',
    url: 'https://cs50.harvard.edu/x/',
    topic: 'Computational thinking, algorithms, data structures, and memory',
    difficulty: 'beginner',
    resourceType: 'course',
    description: 'Rigorous university-level introduction to problem solving, C/Python/SQL foundations, and algorithmic reasoning for first-year students.',
    contentBody:
      'CS50x introduces college students to computational thinking, abstraction, algorithms, data structures, encapsulation, resource management, security, and software engineering. Key foundational concepts include breaking complex problems into deterministic functions, understanding array vs hash-table lookup time complexity, tracing execution memory on stack and heap, and writing clean modular code tested against edge cases.',
  },
  {
    slug: 'mdn-html-guide',
    skillSlug: 'html',
    title: 'MDN Web Docs: Structuring the Web with HTML',
    provider: 'Mozilla Developer Network (MDN)',
    url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content',
    topic: 'Semantic HTML5 elements, forms, tables, and accessibility',
    difficulty: 'beginner',
    resourceType: 'documentation',
    description: 'Authoritative reference and beginner tutorial series covering semantic markup, accessible form controls, and clean document outlines.',
    contentBody:
      'Semantic HTML establishes meaningful document structure for browsers, screen readers, and search engines. Use landmark tags like header, nav, main, section, article, and footer instead of generic div wrappers. Always pair form inputs with explicit label elements, use appropriate input types for built-in validation, and provide descriptive alt text on images.',
  },
  {
    slug: 'mdn-css-layout',
    skillSlug: 'css',
    title: 'MDN Web Docs: CSS Layout & Responsive Design',
    provider: 'Mozilla Developer Network (MDN)',
    url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout',
    topic: 'Flexbox, CSS Grid, responsive media queries, and box model',
    difficulty: 'beginner',
    resourceType: 'tutorial',
    description: 'Step-by-step guide to modern CSS layout engines including Flexbox alignment, CSS Grid templates, and mobile-first breakpoints.',
    contentBody:
      'Modern CSS relies on Flexbox for one-dimensional alignment along rows or columns and CSS Grid for two-dimensional page structures. Mastering box-sizing border-box, relative spacing units like rem, fluid clamp typography, and responsive breakpoints ensures interfaces adapt cleanly from mobile screens to 1440px desktop workspaces without overflow.',
  },
  {
    slug: 'javascript-info-modern',
    skillSlug: 'javascript',
    title: 'The Modern JavaScript Tutorial',
    provider: 'javascript.info',
    url: 'https://javascript.info/',
    topic: 'ES6+, closures, event loop, promises, async/await, and DOM',
    difficulty: 'beginner',
    resourceType: 'tutorial',
    description: 'Comprehensive structured curriculum covering JavaScript fundamentals through asynchronous programming and browser APIs.',
    contentBody:
      'JavaScript executes single-threaded code using a call stack, task queue, and microtask queue. Understanding lexical closures, immutable array operations (map, filter, reduce), Promises, and async/await error handling with try/catch is essential before moving to React or Node.js backends. Practice handling network failures cleanly with fetch and AbortController.',
  },
  {
    slug: 'typescript-handbook',
    skillSlug: 'typescript',
    title: 'TypeScript Official Handbook',
    provider: 'Microsoft TypeScript Team',
    url: 'https://www.typescriptlang.org/docs/handbook/intro.html',
    topic: 'Static type systems, narrowing, generics, and utility types',
    difficulty: 'intermediate',
    resourceType: 'documentation',
    description: 'Official TypeScript handbook explaining structural typing, discriminated unions, generics, and strict compiler checks.',
    contentBody:
      'TypeScript catches contract mismatches at compile time before code reaches production. Prioritize strict mode, define explicit interfaces for API payloads, use discriminated union types to model loading/success/error states exhaustively, and leverage generics for reusable data utilities. Pair TypeScript static types with runtime validation like Zod at API boundaries.',
  },
  {
    slug: 'react-official-learn',
    skillSlug: 'react',
    title: 'React Official Documentation: Learn React',
    provider: 'React Core Team (react.dev)',
    url: 'https://react.dev/learn',
    topic: 'Component thinking, state management, effects, and custom hooks',
    difficulty: 'intermediate',
    resourceType: 'documentation',
    description: 'Interactive official React curriculum teaching declarative UI composition, state immutability, and avoiding unnecessary effects.',
    contentBody:
      'React renders UI as a pure function of props and state. Keep state minimal and derive computed values during render rather than duplicating them in useEffect. Lift shared state to the closest common parent, extract reusable logic into custom hooks, and always handle loading, empty, and error states cleanly in every view.',
  },
  {
    slug: 'nextjs-official-learn',
    skillSlug: 'nextjs',
    title: 'Next.js Learn: App Router Full-Stack Course',
    provider: 'Vercel / Next.js',
    url: 'https://nextjs.org/learn',
    topic: 'App Router, Server Components, Route Handlers, and authentication',
    difficulty: 'intermediate',
    resourceType: 'course',
    description: 'Hands-on full-stack course building a database-backed dashboard using Next.js App Router, streaming, and protected routes.',
    contentBody:
      'Next.js App Router unifies frontend rendering and backend route handlers inside one TypeScript codebase. Keep secret keys and database queries strictly inside server modules, validate incoming Route Handler JSON payloads with Zod, and structure layouts cleanly so navigation shells stay responsive while page data loads.',
  },
  {
    slug: 'postgresql-official-tutorial',
    skillSlug: 'sql',
    title: 'PostgreSQL Official Documentation & SQL Tutorial',
    provider: 'PostgreSQL Global Development Group',
    url: 'https://www.postgresql.org/docs/current/tutorial.html',
    topic: 'Relational modeling, joins, constraints, indexes, and transactions',
    difficulty: 'beginner',
    resourceType: 'documentation',
    description: 'Official PostgreSQL guide covering tables, foreign keys, aggregations, views, and transactional integrity.',
    contentBody:
      'PostgreSQL enforces relational data integrity through primary keys, foreign key cascades, unique constraints, and ACID transactions. Normalize domain entities into focused tables, create indexes on frequently filtered foreign keys, and always execute parameterized queries or ORM builders like Drizzle to eliminate SQL injection risks.',
  },
  {
    slug: 'nodejs-express-backend-guide',
    skillSlug: 'backend-development',
    title: 'Node.js Official Learn & Express Security Best Practices',
    provider: 'OpenJS Foundation (Node.js)',
    url: 'https://nodejs.org/en/learn/getting-started/introduction-to-nodejs',
    topic: 'HTTP servers, middleware architecture, auth verification, and pooling',
    difficulty: 'intermediate',
    resourceType: 'documentation',
    description: 'Official Node.js runtime curriculum detailing asynchronous I/O, environment variables, middleware pipelines, and server security.',
    contentBody:
      'Reliable backend services separate routing, authentication middleware, input validation, business logic engines, and database access layers. Verify bearer identity tokens server-side on every protected endpoint, scope queries to the authenticated user ID, sanitize error responses to avoid leaking internal schema details, and apply rate limits on expensive AI routes.',
  },
  {
    slug: 'mdn-http-rest-guide',
    skillSlug: 'rest-apis',
    title: 'MDN Web Docs: HTTP Overview & REST Semantics',
    provider: 'Mozilla Developer Network (MDN)',
    url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview',
    topic: 'HTTP methods, status codes, headers, content negotiation, and REST',
    difficulty: 'intermediate',
    resourceType: 'documentation',
    description: 'Foundational guide to HTTP request/response lifecycles, idempotent verbs, status codes (200/201/400/401/404/429), and CORS.',
    contentBody:
      'Well-designed REST APIs map nouns to resource URLs and communicate intent through standard HTTP verbs (GET, POST, PATCH, PUT, DELETE) and accurate status codes. Validate request bodies with strict schemas, return actionable JSON error messages on 400/422 validation errors, and keep write operations idempotent where possible.',
  },
  {
    slug: 'pro-git-book',
    skillSlug: 'git-github',
    title: 'Pro Git Book (Official Git Documentation)',
    provider: 'Git SCM / Scott Chacon',
    url: 'https://git-scm.com/book/en/v2',
    topic: 'Branching, merging, rebasing, pull requests, and Git internals',
    difficulty: 'beginner',
    resourceType: 'documentation',
    description: 'The complete free official reference for mastering Git workflows, resolving conflicts, and collaborating on GitHub.',
    contentBody:
      'Effective Git usage protects engineering teams from lost work. Keep commits small and single-purpose with clear messages, isolate work on short-lived feature branches, never commit secret .env files or credentials, and inspect diffs carefully before opening pull requests.',
  },
  {
    slug: 'github-actions-deployment',
    skillSlug: 'deployment',
    title: 'GitHub Actions & Production Deployment Guide',
    provider: 'GitHub Docs',
    url: 'https://docs.github.com/en/actions/get-started/quickstart',
    topic: 'CI/CD pipelines, automated testing, build verification, and cloud hosting',
    difficulty: 'intermediate',
    resourceType: 'documentation',
    description: 'Official documentation for automating lint, type-check, test suites, and production cloud deployments.',
    contentBody:
      'Production deployment requires repeatable builds, environment-specific secret injection, automated type-checking and test execution before merge, and health-check verification. Separate development and production databases, keep migration scripts version-controlled, and verify zero runtime console errors before shipping.',
  },

  // AI/ML verified curated resources
  {
    slug: 'python-official-tutorial',
    skillSlug: 'python',
    title: 'The Official Python Tutorial',
    provider: 'Python Software Foundation',
    url: 'https://docs.python.org/3/tutorial/',
    topic: 'Core Python data structures, modules, OOP, and standard library',
    difficulty: 'beginner',
    resourceType: 'documentation',
    description: 'Official language walkthrough introducing Python control flow, lists/dicts, virtual environments, and clean coding conventions.',
    contentBody:
      'Python is the primary language of machine learning engineering because of its readable syntax and C-accelerated numerical ecosystem. Master list/dict comprehensions, virtual environments, type annotations, file I/O, and modular packaging so experimental notebook code can smoothly transition into maintainable production modules.',
  },
  {
    slug: '3blue1brown-linear-algebra',
    skillSlug: 'math-fundamentals',
    title: 'Essence of Linear Algebra & Calculus Series',
    provider: '3Blue1Brown (Grant Sanderson)',
    url: 'https://www.3blue1brown.com/topics/linear-algebra',
    topic: 'Vectors, matrix transformations, dot products, eigenvalues, and gradients',
    difficulty: 'beginner',
    resourceType: 'video',
    description: 'Visual geometric intuition for linear algebra and calculus concepts powering embeddings, neural networks, and optimization.',
    contentBody:
      'Machine learning operates on high-dimensional vectors and matrix multiplications. Understanding dot products as similarity measures, matrices as linear space transformations, and the chain rule as backpropagation gradients allows engineers to debug exploding gradients, dimensionality mismatches, and embedding search behavior.',
  },
  {
    slug: 'khan-academy-statistics',
    skillSlug: 'statistics',
    title: 'Statistics and Probability Curriculum',
    provider: 'Khan Academy',
    url: 'https://www.khanacademy.org/math/statistics-probability',
    topic: 'Distributions, conditional probability, Bayes theorem, and hypothesis testing',
    difficulty: 'beginner',
    resourceType: 'course',
    description: 'Interactive lessons and practice exercises covering probability distributions, confidence intervals, and statistical inference.',
    contentBody:
      'Statistical rigor prevents misleading machine learning conclusions. Always inspect class balance, variance, and outliers before modeling. Understand conditional probability and Bayes rule to interpret precision vs recall on imbalanced datasets, and apply hypothesis testing before claiming one model outperforms a baseline.',
  },
  {
    slug: 'numpy-official-quickstart',
    skillSlug: 'numpy',
    title: 'NumPy Official Absolute Beginners & Quickstart Guide',
    provider: 'NumPy Developers',
    url: 'https://numpy.org/doc/stable/user/absolute_beginners.html',
    topic: 'N-dimensional arrays, broadcasting, vectorization, and linear algebra',
    difficulty: 'beginner',
    resourceType: 'documentation',
    description: 'Official introduction to fast vectorized numerical arrays, slicing, reshaping, and broadcasting rules in Python.',
    contentBody:
      'NumPy replaces slow Python loops with contiguous typed memory buffers and vectorized C operations. Master array shapes, axis arguments, broadcasting compatibility rules, and dot/norm operations—these exact tensor semantics carry directly into PyTorch and TensorFlow.',
  },
  {
    slug: 'pandas-10-minutes',
    skillSlug: 'pandas',
    title: 'Pandas Official User Guide: 10 Minutes to Pandas',
    provider: 'Pandas Development Team',
    url: 'https://pandas.pydata.org/docs/user_guide/10min.html',
    topic: 'DataFrames, missing data, GroupBy, joins, and reshaping',
    difficulty: 'beginner',
    resourceType: 'documentation',
    description: 'Essential hands-on guide to inspecting, cleaning, merging, and aggregating structured tabular datasets.',
    contentBody:
      'Real-world datasets arrive messy with missing fields, inconsistent timestamps, and duplicate rows. Pandas DataFrames provide deterministic pipelines for filtering with loc/iloc, imputing missing values cleanly after train/test splitting, aggregating metrics with groupby, and exporting clean feature matrices.',
  },
  {
    slug: 'kaggle-learn-eda',
    skillSlug: 'data-analysis',
    title: 'Kaggle Learn: Data Visualization & Cleaning',
    provider: 'Kaggle',
    url: 'https://www.kaggle.com/learn/data-cleaning',
    topic: 'Exploratory Data Analysis, outlier inspection, and visual storytelling',
    difficulty: 'beginner',
    resourceType: 'practice',
    description: 'Interactive hands-on exercises on diagnosing missing values, scaling features, parsing dates, and spotting leakage.',
    contentBody:
      'Exploratory Data Analysis turns raw tables into engineering hypotheses. Always check row counts, missingness patterns, target distributions, and potential target leakage before training models. Pair statistical summaries with histograms, box plots, and correlation matrices to verify assumptions.',
  },
  {
    slug: 'scikit-learn-user-guide',
    skillSlug: 'ml-fundamentals',
    title: 'Scikit-Learn Official User Guide & Tutorials',
    provider: 'Scikit-Learn Consortium',
    url: 'https://scikit-learn.org/stable/user_guide.html',
    topic: 'Supervised learning, Pipelines, ColumnTransformer, and clustering',
    difficulty: 'intermediate',
    resourceType: 'documentation',
    description: 'Comprehensive documentation covering regression, classification, tree ensembles, preprocessing pipelines, and best practices.',
    contentBody:
      'Scikit-Learn provides a unified fit/transform/predict API for classical machine learning. Always wrap scalers, encoders, and estimators inside a Pipeline so preprocessing parameters are fit strictly on training folds—never on test data. Start with simple linear or tree baselines before moving to deep neural networks.',
  },
  {
    slug: 'google-ml-crash-course',
    skillSlug: 'model-evaluation',
    title: 'Google Machine Learning Crash Course: Evaluation & Generalization',
    provider: 'Google for Developers',
    url: 'https://developers.google.com/machine-learning/crash-course',
    topic: 'Cross-validation, precision/recall, ROC-AUC, overfitting, and bias',
    difficulty: 'intermediate',
    resourceType: 'course',
    description: 'Practical engineering curriculum covering model metrics, threshold tuning, generalization curves, and dataset fairness.',
    contentBody:
      'Accuracy alone is misleading on imbalanced classes. Evaluate classifiers using confusion matrices, precision, recall, F1, and PR-AUC; evaluate regressors with MAE and RMSE alongside residual plots. Always slice errors across subpopulations to expose hidden failure modes before deployment.',
  },
  {
    slug: 'pytorch-official-tutorials',
    skillSlug: 'deep-learning-fundamentals',
    title: 'PyTorch Official Learn the Basics Tutorial',
    provider: 'PyTorch / Linux Foundation',
    url: 'https://pytorch.org/tutorials/beginner/basics/intro.html',
    topic: 'Tensors, Autograd, nn.Module, training loops, and checkpointing',
    difficulty: 'intermediate',
    resourceType: 'tutorial',
    description: 'Hands-on deep learning tutorial building neural networks from scratch with PyTorch Datasets, DataLoaders, and GPU training.',
    contentBody:
      'PyTorch enables imperative neural network construction with dynamic computation graphs. Understand tensor shapes, autograd gradient zeroing (optimizer.zero_grad), loss.backward(), and optimizer.step(). Monitor training vs validation loss each epoch to diagnose underfitting, overfitting, or unstable learning rates.',
  },
  {
    slug: 'huggingface-nlp-llm-course',
    skillSlug: 'llm-concepts',
    title: 'Hugging Face LLM Course & RAG Architecture Guide',
    provider: 'Hugging Face',
    url: 'https://huggingface.co/learn/llm-course/chapter1/1',
    topic: 'Transformers, tokenization, embeddings, RAG retrieval, and grounding',
    difficulty: 'advanced',
    resourceType: 'course',
    description: 'Open-source technical course covering transformer mechanics, vector embeddings, retrieval augmentation, and structured outputs.',
    contentBody:
      'Retrieval-Augmented Generation (RAG) grounds language models in verified external knowledge rather than relying on model memory. Split source documents into coherent chunks with overlap, embed chunks into dense vector space (such as pgvector), retrieve top-k passages by cosine similarity, enforce strict JSON schemas, and cite retrieved sources transparently.',
  },
  {
    slug: 'fastapi-ml-deployment',
    skillSlug: 'model-deployment',
    title: 'FastAPI Official Tutorial for ML Inference Services',
    provider: 'FastAPI Documentation',
    url: 'https://fastapi.tiangolo.com/tutorial/',
    topic: 'Serving inference APIs, schema validation, containers, and monitoring',
    difficulty: 'intermediate',
    resourceType: 'documentation',
    description: 'Official FastAPI documentation for building validated, high-performance Python HTTP APIs for ML model serving.',
    contentBody:
      'Deploying ML models into production requires separating training pipelines from low-latency inference services. Validate every input payload with strict schemas, load model artifacts once at startup, enforce timeouts and rate limits, log prediction latency and fallback events, and maintain versioned model artifacts.',
  },

  // Embedded Systems verified curated resources
  {
    slug: 'cppreference-c-language',
    skillSlug: 'c-programming',
    title: 'C Language Reference & Embedded C Foundations',
    provider: 'cppreference.com',
    url: 'https://en.cppreference.com/w/c',
    topic: 'Pointers, structs, bitwise operators, stdint types, and memory layout',
    difficulty: 'beginner',
    resourceType: 'documentation',
    description: 'Authoritative C standard library and language reference covering fixed-width integers, pointers, and undefined behavior.',
    contentBody:
      'C remains the universal language of microcontrollers because it maps directly to hardware memory and registers without garbage-collection pauses. Master pointers, fixed-width types from stdint.h (uint8_t, uint16_t, uint32_t), bitwise masks (&, |, ^, ~, <<, >>), and static allocation instead of malloc on constrained targets.',
  },
  {
    slug: 'all-about-circuits-dc',
    skillSlug: 'basic-electrical-concepts',
    title: 'All About Circuits: DC Electrical Fundamentals Textbook',
    provider: 'All About Circuits',
    url: 'https://www.allaboutcircuits.com/textbook/direct-current/',
    topic: 'Ohms law, Kirchhoff laws, voltage dividers, LEDs, and power safety',
    difficulty: 'beginner',
    resourceType: 'tutorial',
    description: 'Free structured electronics textbook covering voltage, current, resistance, schematics, and safe breadboard measurement.',
    contentBody:
      'Before wiring sensors to a microcontroller, verify voltage limits and current draw using Ohms Law (V = I * R) and Power (P = V * I). Always place current-limiting resistors in series with LEDs, use voltage dividers or level shifters between 5V and 3.3V logic domains, and add decoupling capacitors near power pins.',
  },
  {
    slug: 'nand2tetris-digital-logic',
    skillSlug: 'digital-electronics',
    title: 'Nand2Tetris: Boolean Logic & Sequential Circuits',
    provider: 'Hebrew University / Shimon Schocken & Noam Nisan',
    url: 'https://www.nand2tetris.org/',
    topic: 'Logic gates, Boolean algebra, flip-flops, registers, and clocks',
    difficulty: 'beginner',
    resourceType: 'course',
    description: 'Hands-on computer architecture course building digital systems from NAND gates up through memory registers and CPUs.',
    contentBody:
      'Digital electronics translates continuous voltages into discrete binary logic states (HIGH and LOW). Master Boolean gates, truth tables, multiplexers, D flip-flops, and finite state machines so timing diagrams, switch debouncing, and clock-synchronized microcontroller registers become intuitive.',
  },
  {
    slug: 'arduino-official-docs',
    skillSlug: 'arduino-fundamentals',
    title: 'Arduino Official Documentation & Built-in Examples',
    provider: 'Arduino Docs',
    url: 'https://docs.arduino.cc/learn/',
    topic: 'GPIO, PWM, ADC, non-blocking millis() state machines, and serial I/O',
    difficulty: 'beginner',
    resourceType: 'documentation',
    description: 'Official hardware guides and code tutorials for rapid microcontroller prototyping and sensor experiments.',
    contentBody:
      'Arduino accelerates hardware learning by simplifying board bring-up. Move quickly beyond blocking delay() loops by building non-blocking millis() schedulers and clean finite state machines so your firmware can read buttons, sample sensors, and stream Serial Monitor diagnostics concurrently.',
  },
  {
    slug: 'arm-cortex-m-architecture',
    skillSlug: 'microcontrollers',
    title: 'ARM Cortex-M & Microcontroller Architecture Guide',
    provider: 'ARM Developer Documentation',
    url: 'https://developer.arm.com/documentation',
    topic: 'MCU memory maps, GPIO, hardware timers, PWM, ADC, and NVIC interrupts',
    difficulty: 'intermediate',
    resourceType: 'documentation',
    description: 'Technical reference covering microcontroller cores, memory-mapped peripherals, interrupt controllers, and datasheets.',
    contentBody:
      'Microcontrollers integrate a CPU core, Flash program memory, SRAM, and hardware peripherals (GPIO, Timers, ADC, UART, I2C, SPI) on a single chip. Learning to read vendor datasheets and reference manuals to locate peripheral base addresses, clock enable bits, and interrupt vectors is the defining leap into professional embedded engineering.',
  },
  {
    slug: 'sparkfun-sensors-actuators',
    skillSlug: 'sensors-actuators',
    title: 'SparkFun Engineering Tutorials: Sensors, Motors & Actuators',
    provider: 'SparkFun Electronics',
    url: 'https://learn.sparkfun.com/tutorials',
    topic: 'Analog/digital transducers, H-bridges, MOSFET drivers, and filtering',
    difficulty: 'beginner',
    resourceType: 'tutorial',
    description: 'Practical electronics tutorials on wiring sensors, calibrating analog readings, and isolating inductive motor loads.',
    contentBody:
      'Physical sensors produce noisy signals that require calibration, unit conversion, and moving-average or median filtering. Never drive DC motors or relays directly from MCU GPIO pins—use MOSFETs, H-bridge driver ICs, flyback diodes for inductive kickback protection, and common ground wiring.',
  },
  {
    slug: 'embedded-artistry-embedded-c',
    skillSlug: 'embedded-c',
    title: 'Embedded Artistry: Bare-Metal Embedded C Engineering',
    provider: 'Embedded Artistry',
    url: 'https://embeddedartistry.com/beginners/',
    topic: 'volatile keyword, register bit manipulation, ISRs, and ring buffers',
    difficulty: 'intermediate',
    resourceType: 'tutorial',
    description: 'Curated firmware engineering guides on writing deterministic, race-free, hardware-independent Embedded C.',
    contentBody:
      'Embedded C requires defensive habits: mark hardware register pointers and ISR-shared flags as volatile so compilers do not optimize away reads; keep Interrupt Service Routines minimal by pushing raw bytes into a lock-free ring buffer and processing them in the main loop; and structure drivers cleanly into hardware-independent layers.',
  },
  {
    slug: 'ti-serial-protocols-guide',
    skillSlug: 'communication-protocols',
    title: 'Texas Instruments: Understanding UART, I2C & SPI Buses',
    provider: 'Texas Instruments Technical Docs',
    url: 'https://www.ti.com/lit/an/slva704/slva704.pdf',
    topic: 'UART framing, I2C open-drain pull-ups & addressing, SPI clock modes',
    difficulty: 'intermediate',
    resourceType: 'documentation',
    description: 'Industry application note detailing I2C bus waveforms, pull-up resistor calculations, START/STOP conditions, and bus errors.',
    contentBody:
      'Serial communication buses connect MCUs to sensors, displays, and radios. UART is asynchronous point-to-point requiring matched baud rates; I2C uses two open-drain lines (SDA, SCL) with pull-up resistors and 7-bit device addresses; SPI uses push-pull high-speed full-duplex lines (MOSI, MISO, SCLK, CS) configured by CPOL/CPHA modes.',
  },
  {
    slug: 'stm32-hal-interfacing-guide',
    skillSlug: 'interfacing',
    title: 'STMicroelectronics MCU Interfacing & HAL Architecture',
    provider: 'STMicroelectronics',
    url: 'https://wiki.st.com/stm32mcu/wiki/STM32StepByStep:STM32_step_by_step_overview',
    topic: 'Hardware Abstraction Layers, OLED/sensor integration, and level shifting',
    difficulty: 'intermediate',
    resourceType: 'tutorial',
    description: 'Structured step-by-step hardware interfacing curriculum covering peripheral initialization, DMA, and modular drivers.',
    contentBody:
      'Clean hardware interfacing isolates board-specific pin wiring behind a Hardware Abstraction Layer (HAL) so application logic never hardcodes register addresses. Always verify voltage-domain compatibility (3.3V vs 5V), initialize peripherals in deterministic order, and recover cleanly from NACK or timeout errors.',
  },
  {
    slug: 'memfault-embedded-debugging',
    skillSlug: 'embedded-debugging',
    title: 'Interrupt by Memfault: Firmware Debugging & Logic Analysis',
    provider: 'Memfault Interrupt Blog',
    url: 'https://interrupt.memfault.com/blog/',
    topic: 'SWD/GDB debugging, logic analyzers, hardfault tracing, and stack analysis',
    difficulty: 'advanced',
    resourceType: 'tutorial',
    description: 'Deep-dive firmware engineering articles on diagnosing memory corruption, bus timing glitches, and hard faults.',
    contentBody:
      'Embedded bugs sit at the boundary between software and electricity. Start hardware bring-up by measuring power rails and checking continuity before flashing firmware. Use a logic analyzer to inspect real I2C/SPI waveforms against datasheet timing diagrams, and use SWD/GDB breakpoints to inspect peripheral registers and stack watermarks.',
  },
  {
    slug: 'platformio-project-dev',
    skillSlug: 'embedded-project-development',
    title: 'PlatformIO & Modular Embedded Systems Delivery Guide',
    provider: 'PlatformIO Documentation',
    url: 'https://docs.platformio.org/en/latest/tutorials/index.html',
    topic: 'Reproducible builds, unit testing firmware, BOM, and system integration',
    difficulty: 'intermediate',
    resourceType: 'practice',
    description: 'Documentation for managing cross-platform embedded builds, hardware-independent unit tests, and release workflows.',
    contentBody:
      'Delivering a complete embedded system means combining a clear system block diagram, verified bill of materials (BOM), deterministic state-machine firmware, automated host-side unit tests for parsing/control logic, and a repeatable hardware verification checklist.',
  },

  // Expanded Best Free (Majority), Free-to-Audit (Freemium), and Paid Courses across all 3 tracks
  {
    slug: 'full-stack-open-helsinki',
    skillSlug: 'react',
    title: 'Full Stack Open: Modern Web Development (React, Node, TypeScript, GraphQL)',
    provider: 'University of Helsinki',
    url: 'https://fullstackopen.com/en/',
    topic: 'Modern React SPAs, REST/GraphQL backends, TypeScript, testing, and CI/CD',
    difficulty: 'intermediate',
    resourceType: 'course',
    pricingTier: 'free',
    priceNote: '100% Free · University Certificate',
    description: 'Gold-standard free university course taking students from React hooks and Node/Express APIs through TypeScript, PostgreSQL, and automated testing.',
    contentBody:
      'Full Stack Open is widely regarded as the most rigorous free full-stack curriculum for college students. Every module demands hands-on Git commits, component state architecture, REST backend design, end-to-end Playwright testing, and container deployment.',
  },
  {
    slug: 'the-odin-project-fullstack',
    skillSlug: 'javascript',
    title: 'The Odin Project: Full Stack JavaScript Path',
    provider: 'The Odin Project (Open Source)',
    url: 'https://www.theodinproject.com/paths/full-stack-javascript',
    topic: 'Project-driven HTML, CSS, JavaScript, Node.js, React, and Git portfolio building',
    difficulty: 'beginner',
    resourceType: 'course',
    pricingTier: 'free',
    priceNote: '100% Free · Open Source',
    description: 'Project-first free curriculum built around real GitHub workflows, avoiding tutorial traps by having you build complete web apps from scratch.',
    contentBody:
      'The Odin Project teaches software engineering through self-directed projects rather than passive video watching. Students configure real local Linux/Git toolchains, read MDN specifications directly, and ship progressively deeper JavaScript and Node.js applications.',
  },
  {
    slug: 'freecodecamp-relational-db',
    skillSlug: 'sql',
    title: 'freeCodeCamp: Relational Database & PostgreSQL Certification',
    provider: 'freeCodeCamp',
    url: 'https://www.freecodecamp.org/learn/relational-database/',
    topic: 'Interactive PostgreSQL, Bash scripting, schema design, and SQL queries',
    difficulty: 'beginner',
    resourceType: 'practice',
    pricingTier: 'free',
    priceNote: '100% Free · Certificate Included',
    description: 'Hands-on interactive SQL and PostgreSQL curriculum where students build five real database projects directly inside a terminal environment.',
    contentBody:
      'Practicing SQL inside real PostgreSQL instances builds muscle memory for primary keys, foreign keys, joins, constraints, and Bash automation. Completing the five relational database projects gives students concrete schema design experience.',
  },
  {
    slug: 'frontend-masters-typescript-react',
    skillSlug: 'typescript',
    title: 'Frontend Masters: Complete TypeScript & Full-Stack Learning Path',
    provider: 'Frontend Masters',
    url: 'https://frontendmasters.com/learn/typescript/',
    topic: 'Production TypeScript, React architecture, Node APIs, and performance',
    difficulty: 'intermediate',
    resourceType: 'course',
    pricingTier: 'paid',
    priceNote: 'Paid (~$39/mo) · Free 6 Months via GitHub Student Pack',
    description: 'Industry-led deep-dive workshops taught by core framework maintainers covering strict TypeScript, React internals, and production backend patterns.',
    contentBody:
      'Frontend Masters offers high-density engineering workshops designed for developers transitioning from beginner tutorials to production architecture. College students with a verified university email can unlock 6 months free through the GitHub Student Developer Pack.',
  },
  {
    slug: 'meta-fullstack-coursera',
    skillSlug: 'nextjs',
    title: 'Meta Front-End & Back-End Developer Professional Certificates',
    provider: 'Meta (Coursera)',
    url: 'https://www.coursera.org/professional-certificates/meta-front-end-developer',
    topic: 'Structured React, UI/UX principles, version control, and capstone portfolios',
    difficulty: 'beginner',
    resourceType: 'course',
    pricingTier: 'freemium',
    priceNote: 'Free to Audit · Paid Certificate (~$49/mo)',
    description: 'Guided beginner-to-intermediate curriculum with graded peer assignments and structured capstone projects from Meta engineers.',
    contentBody:
      'Meta Professional Certificates on Coursera allow students to audit video lectures and reading notes for free, or enroll in the paid track (with Coursera Financial Aid available) for graded coding labs and shareable credentials.',
  },
  {
    slug: 'fastai-practical-deep-learning',
    skillSlug: 'deep-learning-fundamentals',
    title: 'fast.ai: Practical Deep Learning for Coders',
    provider: 'fast.ai (Jeremy Howard)',
    url: 'https://course.fast.ai/',
    topic: 'Top-down PyTorch deep learning, vision, NLP, tabular models, and deployment',
    difficulty: 'intermediate',
    resourceType: 'course',
    pricingTier: 'free',
    priceNote: '100% Free · No Ads or Paywalls',
    description: 'Top-down practical deep learning course teaching students to train, evaluate, and deploy real PyTorch models in week one before unpacking matrix math.',
    contentBody:
      'fast.ai teaches deep learning by starting with working state-of-the-art PyTorch models for computer vision, NLP, and tabular data, then peeling back every abstraction layer down to backpropagation, SGD, and transformer internals.',
  },
  {
    slug: 'mit-ocw-60001-python',
    skillSlug: 'python',
    title: 'MIT 6.0001: Introduction to Computer Science & Programming in Python',
    provider: 'MIT OpenCourseWare',
    url: 'https://ocw.mit.edu/courses/6-0001-introduction-to-computer-science-and-programming-in-python-fall-2016/',
    topic: 'Python problem sets, recursion, testing, complexity, and algorithmic design',
    difficulty: 'beginner',
    resourceType: 'course',
    pricingTier: 'free',
    priceNote: '100% Free · Open Courseware',
    description: 'Complete MIT undergraduate lectures, problem sets, and exams teaching rigorous Python engineering and algorithmic thinking.',
    contentBody:
      'MIT 6.0001 builds rock-solid computational fluency in Python—covering branching, decomposition, abstraction, object-oriented design, defensive assertions, and Big-O complexity analysis essential for AI/ML engineering.',
  },
  {
    slug: 'deeplearning-ai-ml-spec',
    skillSlug: 'ml-fundamentals',
    title: 'Machine Learning Specialization (Andrew Ng)',
    provider: 'DeepLearning.AI & Stanford Online (Coursera)',
    url: 'https://www.coursera.org/specializations/machine-learning-introduction',
    topic: 'Supervised ML, gradient descent, decision trees, neural nets, and ML diagnostics',
    difficulty: 'beginner',
    resourceType: 'course',
    pricingTier: 'freemium',
    priceNote: 'Free to Audit · Paid Labs & Cert (~$49/mo)',
    description: 'The modern Python/scikit-learn/TensorFlow edition of Andrew Ng’s flagship ML specialization, balancing mathematical clarity with practical code labs.',
    contentBody:
      'Andrew Ng’s Machine Learning Specialization teaches regression, classification, regularization, bias/variance diagnostics, tree ensembles, and anomaly detection with clear intuition. Students can audit lectures free or apply for financial aid for graded labs.',
  },
  {
    slug: 'deeplearning-ai-dl-spec',
    skillSlug: 'deep-learning-fundamentals',
    title: 'Deep Learning Specialization (5-Course Track)',
    provider: 'DeepLearning.AI (Coursera)',
    url: 'https://www.coursera.org/specializations/deep-learning',
    topic: 'Backpropagation, hyperparameter tuning, CNNs, sequence models, and attention',
    difficulty: 'intermediate',
    resourceType: 'course',
    pricingTier: 'paid',
    priceNote: 'Paid (~$49/mo Subscription · Financial Aid Available)',
    description: 'Industry-recognized 5-course paid specialization building neural networks, CNNs, and sequence/attention architectures from NumPy up to production frameworks.',
    contentBody:
      'The Deep Learning Specialization provides structured Jupyter notebooks where learners implement forward/backward propagation, batch normalization, ResNets, and attention mechanisms step by step with automated unit tests.',
  },
  {
    slug: 'deeplearning-ai-genai-llms',
    skillSlug: 'llm-concepts',
    title: 'Generative AI with Large Language Models',
    provider: 'DeepLearning.AI & AWS (Coursera)',
    url: 'https://www.coursera.org/learn/generative-ai-with-llms',
    topic: 'Transformer scaling, instruction fine-tuning, LoRA, RLHF, and RAG deployment',
    difficulty: 'advanced',
    resourceType: 'course',
    pricingTier: 'freemium',
    priceNote: 'Free to Audit · Paid Lab Track',
    description: 'Practical systems course explaining the full LLM lifecycle from pre-training and parameter-efficient fine-tuning to RAG evaluation and inference optimization.',
    contentBody:
      'This applied LLM course bridges transformer theory and real production engineering, covering tokenization budgets, retrieval grounding, PEFT/LoRA tradeoffs, and systematic evaluation metrics.',
  },
  {
    slug: 'mit-ocw-circuits-electronics',
    skillSlug: 'basic-electrical-concepts',
    title: 'MIT 6.002: Circuits and Electronics',
    provider: 'MIT OpenCourseWare',
    url: 'https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/',
    topic: 'Lumped circuit abstraction, MOSFETs, op-amps, transient response, and power',
    difficulty: 'beginner',
    resourceType: 'course',
    pricingTier: 'free',
    priceNote: '100% Free · Full Lectures & Labs',
    description: 'Classic MIT engineering course establishing deep intuition for analog/digital circuit analysis, MOSFET switching, and signal amplification.',
    contentBody:
      'MIT 6.002 teaches how physical electricity is abstracted into reliable circuit design: KVL/KCL node analysis, Thevenin equivalents, MOSFET switch modeling, RC time constants, and op-amp signal conditioning for sensor interfaces.',
  },
  {
    slug: 'ut-austin-embedded-systems',
    skillSlug: 'microcontrollers',
    title: 'UT Austin: Embedded Systems — Shape The World (ARM Cortex-M)',
    provider: 'University of Texas at Austin (edX)',
    url: 'https://www.edx.org/learn/embedded-systems/the-university-of-texas-at-austin-embedded-systems-shape-the-world-microcontroller-input-output',
    topic: 'ARM Cortex-M registers, GPIO, interrupts, DAC/ADC, UART, and real-time labs',
    difficulty: 'intermediate',
    resourceType: 'course',
    pricingTier: 'freemium',
    priceNote: 'Free to Audit on edX · Paid Verified Cert',
    description: 'Renowned hands-on microcontroller engineering course by Prof. Jonathan Valvano covering register-level C programming on real ARM Cortex-M hardware.',
    contentBody:
      'UT Austin’s Shape The World course transitions students from high-level prototyping into real bare-metal ARM Cortex-M firmware: reading datasheets, configuring clock/GPIO/timer registers, debugging ISRs, and interfacing real hardware.',
  },
  {
    slug: 'fastbit-embedded-c-stm32',
    skillSlug: 'embedded-c',
    title: 'FastBit Embedded Brain Academy: Embedded C & STM32 Driver Development',
    provider: 'FastBit Embedded Brain Academy (Udemy)',
    url: 'https://www.udemy.com/user/kiran-nayak-2/',
    topic: 'Bare-metal STM32 registers, SPI/I2C/UART driver coding from scratch, and FreeRTOS',
    difficulty: 'intermediate',
    resourceType: 'course',
    pricingTier: 'paid',
    priceNote: 'Paid (~$15–$25 One-Time Sale on Udemy)',
    description: 'Highly rated practical paid series guiding engineering students through writing complete STM32 peripheral drivers (GPIO, SPI, I2C, UART) directly from the reference manual.',
    contentBody:
      'FastBit courses are widely recommended by embedded hiring managers because students write register-level peripheral drivers from scratch on STM32 Cortex-M MCUs and verify every waveform with a logic analyzer.',
  },
  {
    slug: 'cu-boulder-embedded-specialization',
    skillSlug: 'embedded-project-development',
    title: 'Introduction to Embedded Systems Software & Hardware Specialization',
    provider: 'University of Colorado Boulder (Coursera)',
    url: 'https://www.coursera.org/specializations/embedded-software-hardware',
    topic: 'GCC cross-compilation, Makefiles, linker scripts, memory maps, and firmware architecture',
    difficulty: 'advanced',
    resourceType: 'course',
    pricingTier: 'paid',
    priceNote: 'Paid (~$49/mo Subscription · Free Trial / Aid)',
    description: 'Graduate-caliber specialization teaching build systems, cross-compilers, linker scripts, memory layouts, and production firmware engineering practices.',
    contentBody:
      'CU Boulder’s specialization fills the gap between hobbyist sketches and industry firmware by teaching GCC ARM toolchains, GNU Make build automation, ELF binary inspection, stack/heap sections, and hardware abstraction design.',
  },
];

export const SEED_PROJECTS: SeedProject[] = [
  // Full-stack projects (7 — aligned across CSE, IT, ECE, EEE, AI & DS, Mechanical)
  {
    slug: 'campus-study-planner-ui',
    careerSlug: 'full-stack-developer',
    title: 'Interactive Campus Study Planner',
    description:
      'Build a responsive web application allowing college students to organize weekly subjects, assignment deadlines, and study sessions with live filtering and persistent browser/API sync.',
    difficulty: 'beginner',
    skillsPracticed: ['HTML', 'CSS', 'JavaScript', 'Git and GitHub'],
    departments: ['CSE', 'IT', 'ECE', 'EEE', 'AI & Data Science', 'Mechanical & Mechatronics'],
    prerequisites: ['Programming Fundamentals', 'HTML'],
    expectedOutcome:
      'A responsive, keyboard-accessible frontend planner with clean Git commit history and automated input validation.',
    developmentStages: [
      'Design semantic HTML structure and mobile-first CSS Grid layout',
      'Implement dynamic task creation, filtering, and deadline sorting in ES6 JavaScript',
      'Add keyboard navigation, empty states, and form validation errors',
      'Publish clean GitHub repository with documentation and screenshots',
    ],
    estimatedHours: 12,
  },
  {
    slug: 'mech-cad-lab-print-queue',
    careerSlug: 'full-stack-developer',
    title: '3D Printing & Fabrication Lab Job Queue Portal',
    description:
      'Create a web portal for college mechanical/makerspace labs where students upload part specs, select filament material, estimate print duration, and track live machine queues.',
    difficulty: 'beginner',
    skillsPracticed: ['HTML', 'CSS', 'JavaScript', 'SQL', 'Git and GitHub'],
    departments: ['Mechanical & Mechatronics', 'CSE', 'IT'],
    prerequisites: ['HTML', 'CSS', 'Programming Fundamentals'],
    expectedOutcome:
      'A full job-queue interface with printer status scheduling, material weight calculator, and clean SQL job history.',
    developmentStages: [
      'Design machine queue data model (printers, print_jobs, materials) and submission form',
      'Implement filament volume & cost estimation utilities in modular JavaScript/TypeScript',
      'Build technician approval queue with status transitions (Queued, Printing, Ready)',
      'Deploy with clear README documenting lab workflow and test cases',
    ],
    estimatedHours: 16,
  },
  {
    slug: 'sql-campus-analytics-api',
    careerSlug: 'full-stack-developer',
    title: 'Library & Lab Resource Booking Engine',
    description:
      'Create a conflict-free booking backend and calendar UI for university study rooms and hardware lab benches using PostgreSQL transactions.',
    difficulty: 'intermediate',
    skillsPracticed: ['SQL', 'Backend Development', 'REST APIs', 'TypeScript'],
    departments: ['CSE', 'IT', 'EEE', 'Mechanical & Mechatronics'],
    prerequisites: ['Programming Fundamentals', 'JavaScript'],
    expectedOutcome:
      'Transactional double-booking prevention in SQL paired with a clean availability timeline interface.',
    developmentStages: [
      'Design rooms, time slots, and reservations schema with overlap constraints',
      'Build transactional booking and cancellation endpoints',
      'Create a responsive booking grid with clear conflict feedback',
      'Add automated concurrency tests and API documentation',
    ],
    estimatedHours: 18,
  },
  {
    slug: 'typed-course-review-api',
    careerSlug: 'full-stack-developer',
    title: 'Type-Safe University Course Review Portal',
    description:
      'Develop a React + TypeScript frontend backed by a PostgreSQL REST API where students submit verified course reviews, difficulty ratings, and prerequisite tips.',
    difficulty: 'intermediate',
    skillsPracticed: ['TypeScript', 'React', 'SQL', 'Backend Development', 'REST APIs'],
    departments: ['CSE', 'IT', 'AI & Data Science'],
    prerequisites: ['JavaScript', 'CSS', 'SQL'],
    expectedOutcome:
      'A normalized PostgreSQL database with Zod-validated REST endpoints and a strongly typed React interface.',
    developmentStages: [
      'Model courses, reviews, and users tables with foreign key constraints in PostgreSQL',
      'Build RESTful GET/POST/PATCH endpoints with Zod request validation and error handling',
      'Implement React + TypeScript UI with search, department filters, and optimistic updates',
      'Write Vitest integration tests covering valid and invalid API payloads',
    ],
    estimatedHours: 22,
  },
  {
    slug: 'ece-iot-telemetry-dashboard',
    careerSlug: 'full-stack-developer',
    title: 'Real-Time IoT Sensor Telemetry Web Dashboard',
    description:
      'Build a full-stack telemetry portal that ingests JSON voltage, temperature, and current readings from ESP32/Arduino lab nodes via REST webhooks and renders live threshold alerts and historical SQL charts.',
    difficulty: 'intermediate',
    skillsPracticed: ['TypeScript', 'React', 'REST APIs', 'SQL', 'Backend Development'],
    departments: ['ECE', 'EEE', 'CSE', 'IT'],
    prerequisites: ['JavaScript', 'SQL', 'REST APIs'],
    expectedOutcome:
      'An authenticated IoT ingestion API with device API keys, PostgreSQL time-series storage, and a responsive live monitoring UI.',
    developmentStages: [
      'Design devices, telemetry_readings, and alert_rules PostgreSQL tables with timestamp indexes',
      'Create Zod-validated POST /api/telemetry ingestion endpoint plus a mock ESP32 simulator script',
      'Build React dashboard visualizing live sensor trends and threshold breach alerts',
      'Add CSV export and integration tests verifying malformed telemetry rejection',
    ],
    estimatedHours: 24,
  },
  {
    slug: 'aids-dataset-labeling-studio',
    careerSlug: 'full-stack-developer',
    title: 'Collaborative ML Dataset Labeling & QA Web Studio',
    description:
      'Build a full-stack annotation workspace where student ML teams upload text/image samples, assign class labels, review inter-annotator agreement, and export clean JSONL/CSV training splits.',
    difficulty: 'advanced',
    skillsPracticed: ['TypeScript', 'React', 'Next.js', 'SQL', 'REST APIs', 'Deployment'],
    departments: ['AI & Data Science', 'CSE', 'IT'],
    prerequisites: ['React', 'TypeScript', 'SQL'],
    expectedOutcome:
      'A multi-user labeling tool with keyboard hotkeys, consensus review queue, and reproducible dataset export endpoints.',
    developmentStages: [
      'Model projects, samples, annotations, and label_schemas in PostgreSQL',
      'Build keyboard-driven React annotation canvas supporting rapid single/multi-label tagging',
      'Implement reviewer conflict resolution and agreement-rate SQL aggregations',
      'Deploy with role-based permissions and deterministic JSONL dataset export',
    ],
    estimatedHours: 28,
  },
  {
    slug: 'hackathon-team-matcher-fullstack',
    careerSlug: 'full-stack-developer',
    title: 'Full-Stack Hackathon Team Formation Platform',
    description:
      'Architect an authenticated Next.js / full-stack web platform matching students across engineering majors by skill complementarity, project track, and availability.',
    difficulty: 'advanced',
    skillsPracticed: ['TypeScript', 'React', 'Next.js', 'SQL', 'REST APIs', 'Deployment'],
    departments: ['CSE', 'IT', 'ECE', 'AI & Data Science'],
    prerequisites: ['React', 'TypeScript', 'Backend Development'],
    expectedOutcome:
      'A production-deployed multi-user full-stack web app with authentication, role-scoped mutations, and CI checks.',
    developmentStages: [
      'Implement user authentication and protected profile routes',
      'Design skill-matching scoring query and team invitation workflow',
      'Build responsive dashboard with live invitation status tracking',
      'Configure CI build/test checks and deploy with managed PostgreSQL',
    ],
    estimatedHours: 30,
  },

  // AI/ML projects (7 — aligned across AI & DS, CSE, IT, ECE, EEE, Mechanical)
  {
    slug: 'campus-energy-eda-notebook',
    careerSlug: 'ai-ml-engineer',
    title: 'Campus Energy & Weather Exploratory Data Analysis',
    description:
      'Ingest multi-month raw building energy CSV logs, clean missing timestamps, compute statistical summaries, and visualize peak consumption drivers.',
    difficulty: 'beginner',
    skillsPracticed: ['Python', 'NumPy', 'Pandas', 'Statistics', 'Data Analysis'],
    departments: ['AI & Data Science', 'EEE', 'CSE', 'IT', 'Mechanical & Mechatronics'],
    prerequisites: ['Python', 'Mathematics Fundamentals'],
    expectedOutcome:
      'A reproducible analysis pipeline turning noisy raw CSV files into clean feature tables and actionable visual insights.',
    developmentStages: [
      'Write Python data-cleaning pipeline handling missing timestamps and sensor spikes',
      'Use Pandas GroupBy and NumPy vector operations to compute daily load profiles',
      'Perform statistical correlation and hypothesis testing against temperature logs',
      'Document methodology, limitations, and key charts in a structured report',
    ],
    estimatedHours: 14,
  },
  {
    slug: 'student-retention-ml-pipeline',
    careerSlug: 'ai-ml-engineer',
    title: 'Leak-Free Student Performance Risk Classifier',
    description:
      'Train and rigorously evaluate multiple supervised ML models (Logistic Regression, Random Forest, Gradient Boosting) using scikit-learn Pipelines and stratified cross-validation.',
    difficulty: 'intermediate',
    skillsPracticed: ['Python', 'Pandas', 'Machine Learning Fundamentals', 'Model Evaluation', 'Statistics'],
    departments: ['AI & Data Science', 'CSE', 'IT'],
    prerequisites: ['Data Analysis', 'NumPy', 'Statistics'],
    expectedOutcome:
      'A leakage-free scikit-learn pipeline with precision/recall tradeoff curves, confusion matrices, and error-slice analysis.',
    developmentStages: [
      'Split train/validation/test sets with stratification and baseline dummy classifier',
      'Encapsulate imputation, scaling, and encoding inside a scikit-learn Pipeline',
      'Compare models via 5-fold cross-validation using F1 and PR-AUC metrics',
      'Perform threshold calibration and document model limitations',
    ],
    estimatedHours: 20,
  },
  {
    slug: 'eee-smart-grid-load-forecaster',
    careerSlug: 'ai-ml-engineer',
    title: 'Smart Grid & Solar Microgrid Load Forecaster',
    description:
      'Build a time-series regression pipeline forecasting 24-hour campus electricity demand and solar inverter output using lagged Pandas features, weather variables, and walk-forward validation.',
    difficulty: 'intermediate',
    skillsPracticed: ['Python', 'NumPy', 'Pandas', 'Machine Learning Fundamentals', 'Model Evaluation'],
    departments: ['EEE', 'ECE', 'AI & Data Science'],
    prerequisites: ['Python', 'Pandas', 'Statistics'],
    expectedOutcome:
      'A walk-forward validated load-forecasting model reporting MAE/RMSE across peak vs off-peak tariff windows.',
    developmentStages: [
      'Engineer cyclical hour/day features and rolling power-consumption lags without future leakage',
      'Implement chronological walk-forward cross-validation splits (never random shuffle)',
      'Benchmark Linear Regression, Ridge, and Gradient Boosted Trees on MAE and MAPE',
      'Plot predicted vs actual peak load curves and document grid-sizing implications',
    ],
    estimatedHours: 22,
  },
  {
    slug: 'mech-predictive-maintenance-vibration',
    careerSlug: 'ai-ml-engineer',
    title: 'Rotating Machinery Vibration Fault & Predictive Maintenance Classifier',
    description:
      'Extract FFT frequency-domain and statistical RMS/kurtosis features from motor bearing accelerometer logs to detect early mechanical wear before catastrophic failure.',
    difficulty: 'intermediate',
    skillsPracticed: ['Python', 'NumPy', 'Statistics', 'Machine Learning Fundamentals', 'Model Evaluation'],
    departments: ['Mechanical & Mechatronics', 'EEE', 'ECE', 'AI & Data Science'],
    prerequisites: ['Python', 'NumPy', 'Mathematics Fundamentals'],
    expectedOutcome:
      'An end-to-end signal-processing + ML fault detector with high recall on early bearing defects and clear feature importance analysis.',
    developmentStages: [
      'Load time-series vibration windows and compute RMS, crest factor, kurtosis, and NumPy FFT peaks',
      'Build a stratified scikit-learn Pipeline comparing Random Forest and SVM fault classifiers',
      'Optimize decision threshold to minimize costly missed failures (false negatives)',
      'Package feature extraction and inference into a clean CLI diagnostic script',
    ],
    estimatedHours: 22,
  },
  {
    slug: 'pytorch-study-notes-classifier',
    careerSlug: 'ai-ml-engineer',
    title: 'PyTorch Academic Topic & Diagram Classifier',
    description:
      'Build a deep learning classifier in PyTorch to categorize lecture slides or lab notes by engineering subject, tracking validation loss and generalization.',
    difficulty: 'intermediate',
    skillsPracticed: ['Python', 'Mathematics Fundamentals', 'Deep Learning Fundamentals', 'Model Evaluation'],
    departments: ['AI & Data Science', 'CSE', 'IT'],
    prerequisites: ['Machine Learning Fundamentals', 'NumPy'],
    expectedOutcome:
      'A modular PyTorch training script with reproducible seeding, validation metrics, and saved model weights.',
    developmentStages: [
      'Create custom PyTorch Dataset and DataLoader with reproducible splits',
      'Implement neural architecture with dropout, AdamW, and learning-rate scheduling',
      'Track training vs validation curves and apply early stopping',
      'Inspect misclassified examples and export evaluation confusion matrix',
    ],
    estimatedHours: 24,
  },
  {
    slug: 'ece-tinyml-edge-audio-classifier',
    careerSlug: 'ai-ml-engineer',
    title: 'Edge Acoustic & Keyword Spotting Model Pipeline (TinyML)',
    description:
      'Convert short audio clips into log-Mel spectrograms, train a compact 2D CNN in PyTorch, quantize model weights (INT8), and benchmark accuracy vs model footprint for microcontroller deployment.',
    difficulty: 'advanced',
    skillsPracticed: ['Python', 'NumPy', 'Deep Learning Fundamentals', 'Model Evaluation', 'Model Deployment'],
    departments: ['ECE', 'AI & Data Science', 'CSE', 'Mechanical & Mechatronics'],
    prerequisites: ['Deep Learning Fundamentals', 'NumPy'],
    expectedOutcome:
      'A quantized sub-250KB neural classifier with latency/accuracy tradeoff benchmarks ready for edge inference.',
    developmentStages: [
      'Build deterministic audio framing and Mel-spectrogram preprocessing pipeline',
      'Train a depthwise-separable CNN in PyTorch with data augmentation (noise & time shift)',
      'Apply post-training quantization and compare FP32 vs INT8 size, latency, and F1 score',
      'Export ONNX/TFLite artifact and expose a FastAPI audio-clip verification endpoint',
    ],
    estimatedHours: 26,
  },
  {
    slug: 'grounded-syllabus-rag-service',
    careerSlug: 'ai-ml-engineer',
    title: 'Grounded University Syllabus RAG Assistant API',
    description:
      'Build an end-to-end Retrieval-Augmented Generation microservice using document chunking, dense embeddings, pgvector similarity search, and cited JSON responses.',
    difficulty: 'advanced',
    skillsPracticed: ['Python', 'LLM Concepts', 'Model Evaluation', 'Model Deployment'],
    departments: ['AI & Data Science', 'CSE', 'IT'],
    prerequisites: ['Deep Learning Fundamentals', 'Model Evaluation'],
    expectedOutcome:
      'A deployed inference API that retrieves verified syllabus chunks, returns strictly cited answers, and gracefully falls back when context is missing.',
    developmentStages: [
      'Build recursive text chunker preserving course metadata and section headings',
      'Generate embeddings and index chunks in PostgreSQL pgvector with keyword fallback',
      'Create structured JSON generation endpoint validating citations against retrieved IDs',
      'Add retrieval precision evaluation test suite and rate-limited deployment',
    ],
    estimatedHours: 28,
  },

  // Embedded Systems projects (7 — aligned across ECE, EEE, Mechanical, CSE, IT, AI & DS)
  {
    slug: 'cs-edge-telemetry-cli-gateway',
    careerSlug: 'embedded-systems-engineer',
    title: 'Serial-to-JSON Edge Telemetry Logger & Firmware Simulator',
    description:
      'Write a deterministic C packet framer with CRC-8 checksums (runnable on Arduino or a Linux/Windows host simulator) paired with a serial logger storing timestamped JSON telemetry.',
    difficulty: 'beginner',
    skillsPracticed: ['C Programming', 'Communication Protocols', 'Debugging'],
    departments: ['CSE', 'IT', 'ECE', 'AI & Data Science'],
    prerequisites: ['C Programming'],
    expectedOutcome:
      'A portable C framing library with zero dynamic allocation, automated unit tests for corrupted packets, and live UART log output.',
    developmentStages: [
      'Define fixed-size binary/ASCII telemetry packet structure with start byte and CRC-8 checksum',
      'Implement parser state machine in pure C that recovers cleanly from dropped bytes',
      'Write host-side unit tests simulating noise, truncated frames, and buffer wraparound',
      'Stream live frames over USB-UART from an MCU or virtual serial port to a CSV/JSON logger',
    ],
    estimatedHours: 12,
  },
  {
    slug: 'nonblocking-smart-desk-controller',
    careerSlug: 'embedded-systems-engineer',
    title: 'Non-Blocking Smart Desk Climate & Lighting Controller',
    description:
      'Prototype an Arduino-based desk controller reading ambient light and temperature sensors to drive PWM LED dimming and threshold fan control without blocking delay() calls.',
    difficulty: 'beginner',
    skillsPracticed: ['Basic Electrical Concepts', 'C Programming', 'Arduino Fundamentals', 'Sensors and Actuators'],
    departments: ['ECE', 'EEE', 'CSE', 'Mechanical & Mechatronics'],
    prerequisites: ['Basic Electrical Concepts', 'C Programming'],
    expectedOutcome:
      'A safe breadboard prototype running a deterministic millis() state machine with serial telemetry output.',
    developmentStages: [
      'Calculate LED resistors, sensor voltage divider, and MOSFET fan driver schematic',
      'Implement software button debouncing and moving-average ADC sensor filtering',
      'Write non-blocking finite state machine with manual and auto modes',
      'Verify rails with a multimeter and log telemetry via Serial Monitor',
    ],
    estimatedHours: 14,
  },
  {
    slug: 'baremetal-uart-ringbuffer-driver',
    careerSlug: 'embedded-systems-engineer',
    title: 'Bare-Metal Register Timer & UART Ring-Buffer Firmware',
    description:
      'Write hardware-level Embedded C firmware using direct peripheral registers, hardware timer interrupts, and an interrupt-safe circular ring buffer for serial commands.',
    difficulty: 'intermediate',
    skillsPracticed: ['C Programming', 'Digital Electronics', 'Microcontrollers', 'Embedded C'],
    departments: ['ECE', 'CSE', 'EEE'],
    prerequisites: ['C Programming', 'Digital Electronics'],
    expectedOutcome:
      'Zero-heap-allocation bare-metal firmware demonstrating clean volatile register control and deterministic ISR timing.',
    developmentStages: [
      'Map GPIO, Timer, and UART register offsets from the target MCU datasheet',
      'Implement lock-free circular ring buffer in modular C with host unit tests',
      'Configure hardware timer ISR and UART RX interrupt handlers',
      'Stress-test command parsing at 115200 baud with zero dropped bytes',
    ],
    estimatedHours: 22,
  },
  {
    slug: 'eee-digital-overcurrent-relay',
    careerSlug: 'embedded-systems-engineer',
    title: 'Microcontroller Digital Overcurrent & Power-Quality Monitor',
    description:
      'Sample low-voltage DC/AC shunt current and bus voltage via MCU ADC channels, compute RMS current/power in fixed-point Embedded C, and trip an opto-isolated protection relay within milliseconds on overload.',
    difficulty: 'intermediate',
    skillsPracticed: ['Basic Electrical Concepts', 'Microcontrollers', 'Sensors and Actuators', 'Embedded C', 'Debugging'],
    departments: ['EEE', 'ECE'],
    prerequisites: ['Basic Electrical Concepts', 'Microcontrollers'],
    expectedOutcome:
      'A safe low-voltage lab bench protection relay with calibrated RMS metering, trip-curve timing logs, and manual reset interlock.',
    developmentStages: [
      'Design safe low-voltage shunt amplifier / Hall-sensor conditioning and opto-isolated relay stage',
      'Configure timer-triggered ADC sampling in Embedded C to compute RMS current without floats',
      'Implement inverse-time overcurrent trip logic and fault-latch state machine',
      'Verify trip response time on an oscilloscope or logic analyzer and log fault events via UART',
    ],
    estimatedHours: 24,
  },
  {
    slug: 'i2c-spi-telemetry-station',
    careerSlug: 'embedded-systems-engineer',
    title: 'Multi-Bus I2C/SPI Environmental Telemetry Node',
    description:
      'Interface an I2C temperature/humidity sensor, SPI flash/SD logger, and OLED display behind a clean Hardware Abstraction Layer with logic-analyzer bus verification.',
    difficulty: 'intermediate',
    skillsPracticed: ['Embedded C', 'Communication Protocols', 'Interfacing', 'Debugging'],
    departments: ['ECE', 'EEE', 'CSE', 'IT'],
    prerequisites: ['Microcontrollers', 'Sensors and Actuators'],
    expectedOutcome:
      'A modular HAL-driven sensor node logging checksummed packets with captured I2C/SPI timing diagnostics.',
    developmentStages: [
      'Size I2C pull-up resistors and verify 3.3V logic-level compatibility across modules',
      'Implement sensor and display HAL drivers with timeout and NACK recovery',
      'Capture and decode live I2C/SPI transactions using a logic analyzer',
      'Add CRC-8 packet framing and structured serial fault codes',
    ],
    estimatedHours: 24,
  },
  {
    slug: 'mech-pid-robotic-arm-controller',
    careerSlug: 'embedded-systems-engineer',
    title: 'Closed-Loop PID Motor & Robotic Joint Controller',
    description:
      'Design a deterministic fixed-rate PID feedback controller reading quadrature encoder pulses via hardware timer interrupts to hold target angular position or RPM under varying mechanical loads.',
    difficulty: 'advanced',
    skillsPracticed: ['Microcontrollers', 'Sensors and Actuators', 'Embedded C', 'Interfacing', 'Debugging'],
    departments: ['Mechanical & Mechatronics', 'ECE', 'EEE'],
    prerequisites: ['Microcontrollers', 'Sensors and Actuators', 'Embedded C'],
    expectedOutcome:
      'A tuned closed-loop motor controller streaming live setpoint, error, and PWM duty cycle telemetry with overshoot/settling-time analysis.',
    developmentStages: [
      'Wire quadrature encoder inputs and H-bridge MOSFET motor driver with separate logic/motor rails',
      'Implement deterministic 100Hz control-loop timer ISR with anti-windup PID math',
      'Stream CSV step-response telemetry over UART to plot overshoot and settling time',
      'Add limit-switch safety interrupts and hardware stall-timeout shutdown',
    ],
    estimatedHours: 28,
  },
  {
    slug: 'autonomous-rover-safety-controller',
    careerSlug: 'embedded-systems-engineer',
    title: 'Autonomous Obstacle-Avoiding Rover & Safety Firmware',
    description:
      'Deliver an integrated embedded capstone combining ultrasonic sensing, H-bridge motor PWM control, watchdog recovery, and full hardware/firmware verification documentation.',
    difficulty: 'advanced',
    skillsPracticed: [
      'Microcontrollers',
      'Sensors and Actuators',
      'Embedded C',
      'Communication Protocols',
      'Debugging',
      'Embedded Project Development',
    ],
    departments: ['Mechanical & Mechatronics', 'ECE', 'EEE', 'CSE'],
    prerequisites: ['Interfacing', 'Debugging'],
    expectedOutcome:
      'A documented end-to-end embedded product with block diagram, power budget, modular firmware, and verification test report.',
    developmentStages: [
      'Draft system block diagram, pin budget, and separate motor vs logic power rails',
      'Build layered BSP/HAL firmware and obstacle-avoidance state machine',
      'Integrate watchdog timer, emergency-stop interrupt, and UART debug telemetry',
      'Execute hardware-in-the-loop verification checklist and publish release docs',
    ],
    estimatedHours: 32,
  },
];
